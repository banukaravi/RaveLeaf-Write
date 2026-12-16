import { sheetLabel, type Layout } from './document'
import { Extension, type Editor } from '@tiptap/core'
import { Plugin, PluginKey, type Transaction } from '@tiptap/pm/state'
import { Decoration, DecorationSet, type EditorView } from '@tiptap/pm/view'
import { useLayoutEffect, useState } from 'react'
import { mergedRows, pageFlow, PAGE_GAP } from './pageFlow'

const key = new PluginKey<DecorationSet>('pagination')

export const Pagination = Extension.create({
  name: 'pagination',
  addProseMirrorPlugins() {
    return [new Plugin({
      key,
      state: {
        init: () => DecorationSet.empty,
        apply(tr, old) {
          return tr.getMeta(key) ?? (tr.docChanged ? old.map(tr.mapping, tr.doc) : old)
        },
      },
      props: { decorations: state => key.getState(state) },
    })]
  },
})

type Gap = { pos: number; height: number; kind: 'block' | 'line' | 'row' | 'manual' }

function decoration(gap: Gap) {
  const { kind, height, pos } = gap
  const size = 'calc('+(height-PAGE_GAP)+'px + var(--sheet-gap))'
  if (kind === 'manual') {
    return Decoration.node(pos, pos + 1, { style: 'height:' + size })
  }
  return Decoration.widget(pos, () => {
    const el = document.createElement(kind === 'row' ? 'tr' : 'span')
    el.className = 'flow-gap'
    el.style.height = size
    el.setAttribute('aria-hidden', 'true')
    return el
  }, { side: -1, key: kind + ':' + height, ignoreSelection: true })
}

// Locate the first character of a wrapped line using the browser's actual
// text layout. Only paragraphs crossing a page boundary need this work.
function wrappedLines(view: EditorView, block: HTMLElement, origin: number, scale: number) {
  const lines: { pos: number; top: number; bottom: number }[] = []
  const walker = document.createTreeWalker(block, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT)
  const range = document.createRange()
  const lineHeight = parseFloat(getComputedStyle(block).lineHeight)
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const atom=node instanceof HTMLElement && node.hasAttribute('data-academic')
    if(!atom && node.parentElement?.closest('[data-academic]')) continue
    const br = node instanceof HTMLBRElement || atom
    if (!br && !(node instanceof Text)) continue
    const length = br ? 1 : node.textContent?.length || 0
    if (!length) continue
    const leading = node.parentElement ? parseFloat(getComputedStyle(node.parentElement).lineHeight) : lineHeight
    function rect(i: number) {
      if (br) return (node as HTMLBRElement).getBoundingClientRect()
      range.setStart(node!, i)
      range.setEnd(node!, i + 1)
      return range.getBoundingClientRect()
    }
    for (let i = 0; i < length;) {
      const box = rect(i)
      if (!box.height) { i++; continue }
      const center = (box.top + box.bottom - 2 * origin) / (2 * scale)
      const half = Math.max(leading, lineHeight) / 2
      const last = lines.at(-1)
      if (!last || center >= last.bottom - 0.5) {
        const pos = br ? view.posAtDOM(node.parentNode!, Array.prototype.indexOf.call(node.parentNode!.childNodes, node)) : view.posAtDOM(node, i)
        lines.push({ pos, top: center - half, bottom: center + half })
      } else {
        last.top = Math.min(last.top, center - half)
        last.bottom = Math.max(last.bottom, center + half)
      }
      let low = i + 1, high = length
      while (low < high) {
        const mid = (low + high) >>> 1
        if (rect(mid).top > box.top + 1) high = mid
        else low = mid + 1
      }
      i = low
    }
  }
  if (lines.length) {
    const bounds = block.getBoundingClientRect()
    lines[0].top = (bounds.top - origin) / scale
    lines[lines.length - 1].bottom = (bounds.bottom - origin) / scale
    for (let i = 1; i < lines.length; i++) {
      const boundary = (lines[i - 1].bottom + lines[i].top) / 2
      lines[i - 1].bottom = lines[i].top = boundary
    }
  }
  return lines
}

function measure(view: EditorView, height: number, topMargin: number, bottomMargin: number) {
  const root = view.dom
  const bounds = root.getBoundingClientRect()
  const scale = bounds.width / root.offsetWidth
  const flow = pageFlow(height, topMargin, bottomMargin)
  const gaps: Gap[] = []
  const sections:Record<number,number>={}
  let section:number|undefined
  const linear:{from:number;to:number}[]=[]
  const footnotes:Record<number,string[]>={}
  const boxes=new Map<number,{text:string;size:number}>()
  if(root.querySelector('[data-academic="footnote"]')){
    const probe=document.createElement('div')
    probe.className='footnote-text'
    probe.style.cssText='position:fixed;visibility:hidden;left:0;top:0;width:'+root.offsetWidth+'px'
    document.body.append(probe)
    try{
      view.state.doc.descendants((node,pos)=>{
        if(node.type.name==='academicField' && node.attrs.kind==='footnote'){
          const text=node.attrs.label+'. '+node.attrs.value
          probe.textContent=text
          boxes.set(pos,{text,size:probe.offsetHeight+10})
        }
      })
    }finally{probe.remove()}
  }
  let through=0
  view.state.doc.descendants((node, pos) => {
    if(pos<through)return false
    const columns=node.type.name==='columns'
    const row = node.type.name === 'tableRow'
    if (!(node.isTextblock || node.isLeaf || row || columns)) return true
    const el = view.nodeDOM(pos)
    if (!(el instanceof HTMLElement)) return false
    const box = el.getBoundingClientRect()
    const top = (box.top - bounds.top) / scale
    let bottom = (box.bottom - bounds.top) / scale
    let blockEnd=pos+node.nodeSize
    const capacity=height-topMargin-bottomMargin
    // Keep balanced groups together. Oversized groups need normal line pagination.
    if(columns && bottom-top+[...boxes].reduce((sum,[p,n])=>sum+(p>=pos&&p<blockEnd?n.size:0),0)>capacity){
      linear.push({from:pos,to:blockEnd})
      el.classList.add('measure-linear')
      return true
    }
    if(row){
      const here=view.state.doc.resolve(pos)
      const table=here.parent
      const first=here.index()
      const end=mergedRows(first,table.childCount,i=>{
        let span=1
        table.child(i).forEach(cell=>{span=Math.max(span,Number(cell.attrs.rowspan)||1)})
        return span
      })
      if(end>first+1){
        let last=pos
        for(let i=first;i<end-1;i++)last+=table.child(i).nodeSize
        const tail=view.nodeDOM(last)
        if(tail instanceof HTMLElement){
          const edge=(tail.getBoundingClientRect().bottom-bounds.top)/scale
          if(edge-top<=capacity){
            bottom=edge
            through=blockEnd=last+table.child(end-1).nodeSize
          }
        }
      }
    }
    if(node.type.name==='heading'){
      const next=view.nodeDOM(blockEnd)
      if(next instanceof HTMLParagraphElement){
        const rect=next.getBoundingClientRect()
        const line=parseFloat(getComputedStyle(next).lineHeight)||24
        const edge=(rect.top-bounds.top)/scale+Math.min(rect.height/scale,line)
        if(edge-top<=capacity)bottom=Math.max(bottom,edge)
      }
    }
    if (node.type.name === 'pageBreak') {
      gaps.push({ pos, height: flow.advance(top), kind: 'manual' })
      if(node.attrs.section)section=pos
      if(section!==undefined)sections[flow.count-1]=section
    } else {
      const notes=[...boxes].filter(([p])=>p>=pos && p<blockEnd)
      const needed=notes.reduce((sum,[,n])=>sum+n.size,0)
      if(!flow.fits(bottom,needed)||notes.length){
        const lines = node.isTextblock && !node.type.spec.code && (node.type.name!=='heading'||bottom-top>capacity) && !flow.fits(bottom,needed)
          ? wrappedLines(view,el,bounds.top,scale):[]
        const runs=lines.length>1?lines:[{pos,top,bottom}]
        runs.forEach((line,i)=>{
          const start=i?line.pos:pos
          const end=runs[i+1]?.pos??blockEnd
          const local=notes.filter(([p])=>p>=start&&p<end)
          // Reserve the first and last pair together. Three lines stay intact.
          if(node.attrs.widow && runs.length>1 && (i===0 || i===runs.length-2)){
            const last=runs.length===3?2:i+1
            const limit=runs[last+1]?.pos??blockEnd
            const reserve=notes.reduce((sum,[p,n])=>sum+(p>=start&&p<limit?n.size:0),0)
            if(runs[last].bottom-line.top+reserve<=capacity){
              const space=flow.keep(line.top,runs[last].bottom,reserve)
              if(space>0)gaps.push({pos:start,height:space,kind:i?'line':'block'})
            }
          }
          const gap=flow.place(line.top,line.bottom,local.reduce((sum,[,n])=>sum+n.size,0))
          if(gap>0) gaps.push({pos:start,height:gap,kind:i?'line':row?'row':'block'})
          for(const [,n] of local){
            const page=flow.count-1
            footnotes[page]??=[]
            footnotes[page].push(n.text)
          }
        })
      }
    }
    return false
  })
  for(let i=1;i<flow.count;i++){
    if(sections[i]==null && sections[i-1]!=null)sections[i]=sections[i-1]
  }
  return { gaps, count: flow.count, footnotes, sections, linear }
}

function pageNumbers(view:EditorView,gaps:Gap[],layout:Pick<Layout,'frontPages'|'numbering'|'startNumber'>){
  const targets:Record<string,number[]>={contents:[],figures:[],tables:[]}
  const entries:{pos:number;kind:string;target:number}[]=[]
  view.state.doc.descendants((node,pos)=>{
    const name=node.type.name
    if(name==='heading' && node.attrs.level<=3 && node.textBetween(0,node.content.size,'',leaf=>leaf.attrs.label||'').trim()) targets.contents.push(pos)
    if(name==='academicField'){
      if(node.attrs.kind==='figure')targets.figures.push(pos)
      if(node.attrs.kind==='table')targets.tables.push(pos)
    }
    if(name==='academicEntry' && Object.hasOwn(targets,node.attrs.kind))entries.push({pos,kind:node.attrs.kind,target:node.attrs.target})
  })
  return entries.flatMap(({pos,kind,target})=>{
    const location=targets[kind][target]
    if(location===undefined)return []
    const index=gaps.filter(gap=>gap.pos<=location).length
    return [{pos,label:sheetLabel(index,layout)}]
  })
}

export function usePagination(editor: Editor | null, width: number, height: number, topMargin: number, bottomMargin: number, zoom: number, layoutSettings:Layout) {
  const [sheets,setSheets]=useState<{count:number;footnotes:Record<number,string[]>;sections:Record<number,number>}>({count:1,footnotes:{},sections:{}})
  const {frontPages,numbering,startNumber}=layoutSettings
  useLayoutEffect(() => {
    if (!editor || editor.isDestroyed) return
    const view = editor.view
    const host = view.dom.parentElement!
    let frame = 0
    let disposed = false
    let signature = ''
    function layout() {
      frame = 0
      if (window.matchMedia('print').matches || disposed || view.isDestroyed || view.composing || !view.dom.offsetWidth) return
      // Measure without previous gaps so deletions can pull text back up.
      host.classList.add('measuring')
      let result
      try { result = measure(view, height, topMargin, bottomMargin) }
      finally {
        host.querySelectorAll('.measure-linear').forEach(el=>el.classList.remove('measure-linear'))
        host.classList.remove('measuring')
      }
      const numbers=pageNumbers(view,result.gaps,{frontPages,numbering,startNumber})
      const next=JSON.stringify([result,numbers])
      if (next === signature) return
      signature = next
      setSheets({count:result.count,footnotes:result.footnotes,sections:result.sections})
      const decorations = DecorationSet.create(view.state.doc, [
        ...result.gaps.map(decoration),
        ...result.linear.map(({from,to})=>Decoration.node(from,to,{class:'linear-columns',title:'Columns exceed one page. Displaying in one column.'})),
        ...numbers.map(({pos,label})=>Decoration.node(pos,pos+1,{'data-sheet':label})),
      ])
      if(!result.linear.length && !result.gaps.length && !numbers.length && !key.getState(view.state)?.find().length)return
      const tr = view.state.tr.setMeta(key, decorations).setMeta('addToHistory', false)
      if (view.hasFocus()) tr.scrollIntoView()
      view.dispatch(tr)
    }
    function schedule() {
      if (!disposed && !frame) frame = requestAnimationFrame(layout)
    }
    function changed({ transaction }: { transaction: Transaction }) {
      if (!transaction.docChanged) return
      signature = ''
      schedule()
    }
    editor.on('transaction', changed)
    view.dom.addEventListener('load', schedule, true)
    view.dom.addEventListener('compositionend', schedule)
    document.fonts.ready.then(schedule)
    const resize = new ResizeObserver(schedule)
    resize.observe(view.dom)
    layout()
    return () => {
      disposed = true
      cancelAnimationFrame(frame)
      resize.disconnect()
      editor.off('transaction', changed)
      view.dom.removeEventListener('load', schedule, true)
      view.dom.removeEventListener('compositionend', schedule)
    }
  }, [editor, width, height, topMargin, bottomMargin, zoom,frontPages,numbering,startNumber])
  return sheets
}
