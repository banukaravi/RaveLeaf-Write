import { Node as TiptapNode, type JSONContent } from '@tiptap/core'
import { Plugin, type Transaction } from '@tiptap/pm/state'
import type { Node as PMNode, DOMOutputSpec } from '@tiptap/pm/model'
import {bibliography} from './references.ts'
import { chemical, equation } from './formulas.ts'

export const listNames={contents:'Table of contents',figures:'List of figures',tables:'List of tables',sources:'References',notes:'Endnotes'}
export type ListKind=keyof typeof listNames
export type FieldKind='figure'|'table'|'reference'|'citation'|'endnote'|'footnote'|'equation'|'chemical'
export type Field={kind:FieldKind;uid:string;value:string;label:string;numbered?:boolean;number?:string}
type Row={text:string;level:number;target:number}
function row(text:string,target=-1,level=1):Row{return {text,target,level}}

export function chaptersEnabled(doc:PMNode){
  if(doc.attrs.chapters!=null)return !!doc.attrs.chapters
  let enabled=false
  doc.forEach(node=>{if(node.attrs.chapterStart)enabled=true})
  return enabled
}

export function fields(doc:PMNode){
  const items:{pos:number;field:Field}[]=[]
  doc.descendants((node,pos)=>{
    if(node.type.name==='academicField')items.push({pos,field:node.attrs as Field})
    return node.type.name!=='academicList'
  })
  return items
}

// Keep generated fields in document order. Repeated citations share the
// same source ID, while cross-references follow a caption through renumbering.
export function refreshAcademic(tr:Transaction){
  const {doc}=tr
  if(!doc.type.schema.nodes.academicList)return tr
  const rows:Record<ListKind,Row[]>={contents:[],figures:[],tables:[],sources:[],notes:[]}
  const captions=new Map<string,string>(), sources=new Map<string,string>()
  const indexes:{pos:number;node:PMNode}[]=[]
  let foot=0,equations=0
  const items=fields(doc)
  for(const {pos,field} of items){
    if(field.kind==='citation'&&!sources.has(field.uid))sources.set(field.uid,field.value)
    if(field.kind!=='figure'&&field.kind!=='table'&&field.kind!=='equation')continue
    if(field.kind==='equation'&&!field.numbered){
      if(field.number)tr.setNodeAttribute(pos,'number','')
      continue
    }
    const figure=field.kind==='figure'
    const list=figure?rows.figures:rows.tables
    let id=field.uid
    if(!id||captions.has(id)){
      id=crypto.randomUUID()
      tr.setNodeAttribute(pos,'uid',id)
    }
    if(field.kind==='equation'){
      const number='('+ ++equations +')'
      if(number!==field.number)tr.setNodeAttribute(pos,'number',number)
      captions.set(id,'Equation '+number)
      continue
    }
    const name=(figure?'Figure ':'Table ')+(list.length+1)
    captions.set(id,name)
    list.push(row(name+'. '+field.value,pos))
  }
  const entries=bibliography(doc.attrs.citationStyle||'IEEE',doc.attrs.sources,sources)
  const labels=new Map(entries.map(item=>[item.id,item.label]))
  rows.sources=entries.map(item=>row(item.text,item.target))
  for(const {pos,field} of items){
    const {kind,value,uid}=field
    let label=value
    if(kind==='figure'||kind==='table')label=captions.get(tr.doc.nodeAt(pos)!.attrs.uid)+'. '+value
    if(kind==='reference')label=captions.get(uid)||'[Missing caption]'
    if(kind==='footnote')label=String(++foot)
    if(kind==='endnote'){
      label=String(rows.notes.length+1)
      rows.notes.push(row(label+'. '+value,pos))
    }
    if(kind==='citation')label=labels.get(uid)!
    if(kind==='chemical')label=chemical(value)
    if(label!==field.label)tr.setNodeAttribute(pos,'label',label)
  }
  const chapters=chaptersEnabled(doc)
  if(chapters && doc.attrs.chapters==null)tr.setDocAttribute('chapters',true)
  const counts=[0,0,0]
  tr.doc.descendants((node,pos)=>{
    if(node.type.name==='academicList'){indexes.push({node,pos});return false}
    if(node.type.name==='heading' && node.attrs.level<=3){
      const text=node.textBetween(0,node.content.size,'',leaf=>leaf.attrs.label||'')
      const depth=node.attrs.level-1
      let prefix=''
      if(chapters && text.trim() && !node.attrs.unnumbered && (depth===0||counts[depth-1])){
        counts[depth]++
        counts.fill(0,depth+1)
        prefix=counts.slice(0,depth+1).join('.')+' '
      }
      if(prefix!==(node.attrs.chapterLabel||''))tr.setNodeAttribute(pos,'chapterLabel',prefix)
      if(text.trim())rows.contents.push(row(prefix+text,pos,node.attrs.level))
    }
    return !node.isTextblock
  })
  // Updating from the end keeps earlier positions valid. Targets are ordinal
  // indexes so changes to generated list lengths never invalidate navigation.
  for(const {pos,node} of indexes.reverse()){
    const kind=node.attrs.kind as ListKind
    if(!Object.hasOwn(rows,kind))continue
    const entries=rows[kind].length?rows[kind]:[row('No entries yet')]
    const content=entries.map((r,i)=>doc.type.schema.nodes.academicEntry.create({
      text:r.text,level:r.level,target:r.target<0?-1:kind==='sources'?r.target:i,kind,
    }))
    const replacement=node.type.create(node.attrs,content)
    if(!replacement.eq(node))tr.replaceWith(pos+1,pos+node.nodeSize-1,content)
  }
  return tr
}

export function fieldContent(kind:FieldKind,value:string,uid=crypto.randomUUID() as string):JSONContent{
  return {type:'academicField',attrs:{kind,value,uid,label:kind==='chemical'?chemical(value):value}}
}

export const AcademicField=TiptapNode.create({
  name:'academicField',group:'inline',inline:true,atom:true,selectable:true,
  addGlobalAttributes(){
    return [{types:['doc'],attributes:{
      sources:{default:[],rendered:false},citationStyle:{default:'IEEE',rendered:false},chapters:{default:null,rendered:false}
    }},{types:['heading'],attributes:{
      chapterStart:{default:false,parseHTML:el=>el.hasAttribute('data-chapter-start'),rendered:false},
      unnumbered:{default:false,parseHTML:el=>el.hasAttribute('data-unnumbered'),rendered:false},
      chapterLabel:{default:'',parseHTML:()=>'',renderHTML:a=>a.chapterLabel?{'data-chapter-label':a.chapterLabel}:{}}
    }}]
  },
  addAttributes(){return {numbered:{default:false,parseHTML:el=>el.hasAttribute('data-numbered')},number:{default:''},kind:{default:''},uid:{default:''},value:{default:''},label:{default:''}}},
  parseHTML(){return [{tag:'span[data-academic]',getAttrs:el=>({
    kind:el.dataset.academic,uid:el.dataset.uid,value:el.dataset.value,label:el.textContent,
  })}]},
  renderHTML({node}){
    const {kind,uid,value,label}=node.attrs
    let body:DOMOutputSpec|string=String(label)
    if(kind==='equation'){
      try {body=equation(value)} catch {body=String(value)}
    }
    if(kind==='equation'&&node.attrs.numbered){
      return ['span',{'data-academic':kind,'data-uid':uid,'data-value':value,'data-numbered':'',title:value},body,' '+node.attrs.number]
    }
    return ['span',{'data-academic':kind,'data-uid':uid,'data-value':value,
      title:kind==='reference'?label+' · Ctrl+click to follow':value},body]
  },
  renderText({node}){return node.attrs.label+(node.attrs.number?' '+node.attrs.number:'')},
  addProseMirrorPlugins(){
    return [new Plugin({
      props:{
        handleClickOn(view,_pos,node,_nodePos,event){
          if(node.type.name==='academicField'&&node.attrs.kind==='reference'&&(event.ctrlKey||event.metaKey)){
            const match=fields(view.state.doc).find(({field})=>field.uid===node.attrs.uid&&
              (field.kind==='figure'||field.kind==='table'||(field.kind==='equation'&&field.numbered)))
            if(!match)return false
            const target=view.nodeDOM(match.pos)
            if(target instanceof HTMLElement)target.scrollIntoView({block:'center'})
            event.preventDefault()
            return true
          }
          if(node.type.name!=='academicEntry' || node.attrs.target<0)return false
          const {kind,target}=node.attrs
          const matches:number[]=[]
          const seen=new Set<string>()
          view.state.doc.descendants((item,pos)=>{
            const name=item.type.name
            if(kind==='contents' && name==='heading' && item.attrs.level<=3 && item.textBetween(0,item.content.size,'',leaf=>leaf.attrs.label||'').trim()) matches.push(pos)
            if(name==='academicField'){
              const type=item.attrs.kind
              if((kind==='figures' && type==='figure')||(kind==='tables' && type==='table')||(kind==='notes' && type==='endnote')) matches.push(pos)
              if(kind==='sources' && type==='citation' && !seen.has(item.attrs.uid)){
                seen.add(item.attrs.uid)
                matches.push(pos)
              }
            }
            return name!=='academicList'
          })
          const destination=matches[target]
          if(destination===undefined)return false
          event.preventDefault()
          const el=view.nodeDOM(destination)
          if(el instanceof HTMLElement)el.scrollIntoView({block:'center'})
          return true
        },
      },
      appendTransaction(transactions,_old,state){
        if(!transactions.some(t=>t.docChanged) || !state.schema.nodes.academicList)return null
        const tr=refreshAcademic(state.tr)
        return tr.docChanged?tr:null
      },
    })]
  },
  onCreate(){
    const tr=refreshAcademic(this.editor.state.tr)
    if(tr.docChanged)this.editor.view.dispatch(tr.setMeta('addToHistory',false).setMeta('preventUpdate',true))
  },
})

export const AcademicEntry=TiptapNode.create({
  name:'academicEntry',atom:true,selectable:false,
  addAttributes(){return {text:{default:''},level:{default:1},target:{default:-1},kind:{default:''}}},
  renderHTML({node}){
    const {kind,text,target,level}=node.attrs
    return ['div',{'data-entry':kind,'data-target':target,'data-level':level},['span',{},String(text)]]
  },
  renderText({node}){return node.attrs.text+'\n'},
})
export const AcademicList=TiptapNode.create({
  name:'academicList',group:'block',content:'academicEntry+',isolating:true,selectable:true,
  addAttributes(){return {kind:{default:'contents'}}},
  parseHTML(){return [{tag:'div[data-academic-index]',getAttrs:el=>({kind:el.dataset.academicIndex})}]},
  renderHTML({node}){
    const title=Object.hasOwn(listNames,node.attrs.kind)?listNames[node.attrs.kind as ListKind]:''
    return ['section',{'data-index':node.attrs.kind,contenteditable:'false'},
      ['strong',{},title],['div',{},0]]
  },
})

// External formats get readable, static text. Native documents keep live links.
export function portableDocument(doc:JSONContent):JSONContent{
  const notes:JSONContent[]=[]
  const text=(value:string)=>({type:'text',text:value})
  const paragraph=(value:string)=>({type:'paragraph',content:[text(value)]})
  function flatten(node:JSONContent):JSONContent[]{
    if(node.type==='heading' && node.attrs?.chapterLabel){
      return [{...node,attrs:{...node.attrs,chapterLabel:''},content:[text(node.attrs.chapterLabel),...(node.content||[]).flatMap(flatten)]}]
    }
    if(node.type==='doc'){
      // External copies must not carry the uncited reference library.
      return [{type:'doc',content:(node.content||[]).flatMap(flatten)}]
    }
    if(node.type==='academicField'){
      if(node.attrs?.number)return [text(node.attrs.label+' '+node.attrs.number)]
      const {label,kind,value}=node.attrs!
      if(kind==='footnote') notes.push(paragraph(label+'. '+value))
      return [text(kind==='footnote'||kind==='endnote'?'['+label+']':label)]
    }
    if(node.type==='academicList')return [
      paragraph(listNames[node.attrs!.kind as ListKind]),
      ...(node.content||[]).map(child=>paragraph(child.attrs!.text)),
    ]
    return [node.content?{...node,content:node.content.flatMap(flatten)}:node]
  }
  const result=flatten(doc)[0]
  if(notes.length)result.content?.push(paragraph('Footnotes'),...notes)
  return result
}
