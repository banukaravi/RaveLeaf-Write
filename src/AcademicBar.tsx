import type { Editor, JSONContent } from '@tiptap/core'
import { DOMSerializer } from '@tiptap/pm/model'
import { NodeSelection } from '@tiptap/pm/state'
import { useRef, useState } from 'react'
import {ReferenceManager,Symbols} from './ReferenceManager'
import { FlaskConical, Sigma, Link2, Pencil, X } from 'lucide-react'
import { chemical, equation } from './formulas'
import { fieldContent, fields, listNames, type FieldKind, type ListKind, type Field } from './academic'

const names:Record<FieldKind,string>={
  figure:'Figure caption',table:'Table caption',citation:'Citation',reference:'Cross-reference',
  chemical:'Chemical formula',equation:'Equation',footnote:'Footnote',endnote:'Endnote',
}
const hints:Record<FieldKind,string>={
  figure:'Describe the figure without its number.',table:'Describe the table without its number.',
  citation:'Enter the full reference as you want it printed in the bibliography.',
  reference:'Select a caption or numbered equation. Its number updates when captions move.',
  chemical:'Use digits for subscripts and ^ for charges. Try Cr^3+ or SO4^2-.',
  equation:'Use ^ for powers, _ for subscripts, \\frac{a}{b} for fractions and \\sqrt{x} for roots.',
  footnote:'Short note at the bottom of the page.',endnote:'Note collected at the end of the document.',
}

function listNode(kind:ListKind):JSONContent{
  return {type:'academicList',attrs:{kind},content:[{type:'academicEntry'}]}
}
function locateList(editor:Editor,kind:ListKind){
  let found=-1
  editor.state.doc.descendants((node,pos)=>{
    if(node.type.name==='academicList'&&node.attrs.kind===kind)found=pos
    return !node.isTextblock
  })
  return found
}
function insertList(editor:Editor,kind:ListKind){
  const pos=locateList(editor,kind)
  if(pos>=0){
    editor.view.nodeDOM(pos)?.parentElement?.querySelector('[data-index="'+kind+'"]')?.scrollIntoView({block:'center'})
    return
  }
  const {from,$from}=editor.state.selection
  const at=$from.depth?$from.before(1):from
  editor.chain().focus().insertContentAt(at,listNode(kind)).run()
}

function FormulaPreview({kind,value}:{kind:FieldKind;value:string}){
  if(!value)return null
  if(kind==='chemical')return <output>{chemical(value)}</output>
  if(kind!=='equation')return null
  let spec
  try {spec=equation(value)}
  catch(error){return <small>{(error as Error).message}</small>}
  return <output ref={el=>{if(el)el.replaceChildren(DOMSerializer.renderSpec(document,spec).dom)}}/>
}

export function AcademicBar({editor}:{editor:Editor}){
  const input=useRef<HTMLTextAreaElement>(null)
  function insertMath(pattern:string){
    const el=input.current!
    const {selectionStart:start,selectionEnd:end}=el
    const selected=value.slice(start,end)
    const offset=pattern.indexOf('|')
    const fragment=pattern.replace('|',()=>selected)
    if(value.length+fragment.length-(end-start)>1500)return
    setValue(value.slice(0,start)+fragment+value.slice(end))
    setError('')
    requestAnimationFrame(()=>{
      el.focus()
      const cursor=start+(offset<0?fragment.length:offset+selected.length)
      el.setSelectionRange(cursor,cursor)
    })
  }
  const dialog=useRef<HTMLDialogElement>(null)
  const [kind,setKind]=useState<FieldKind>('equation')
  const [value,setValue]=useState('')
  const [uid,setUid]=useState('')
  const [numbered,setNumbered]=useState(false)
  const [editing,setEditing]=useState(false)
  const [error,setError]=useState('')
  const all=fields(editor.state.doc)
  const captions=all.filter(({field})=>['figure','table'].includes(field.kind)||(field.kind==='equation'&&field.numbered))
  const selection=editor.state.selection
  const selected=selection instanceof NodeSelection && selection.node.type.name==='academicField' && Object.hasOwn(names,selection.node.attrs.kind)
    ?selection.node.attrs as Field:null
  function show(type:FieldKind,field?:Field){
    setKind(type)
    setNumbered(!!field?.numbered)
    setEditing(!!field)
    setError('')
    setUid(field?.uid??(type==='reference'?captions[0]?.field.uid||'':''))
    setValue(field?.value??(['equation','chemical'].includes(type)?
      editor.state.doc.textBetween(selection.from,selection.to,' '):''))
    dialog.current?.showModal()
  }
  function submit(){
    if(!editor.isEditable)return
    const source=value.trim()
    const id=uid||crypto.randomUUID()
    if(kind==='reference' && !captions.some(c=>c.field.uid===uid)){setError('Insert a caption or numbered equation first.');return}
    if(kind!=='reference'&&!source){setError('Enter a value first.');return}
    if(kind==='equation'){
      try{equation(source)}catch(err){setError((err as Error).message);return}
    }
    const field=fieldContent(kind,source,id)
    if(kind==='equation')field.attrs!.numbered=numbered
    if(editing && selected){
      const tr=editor.state.tr
      tr.setNodeMarkup(selection.from,undefined,field.attrs)
      editor.view.dispatch(tr)
    }else if(kind==='figure'||kind==='table'){
      const {$from,to}=selection
      const block=$from.depth?editor.state.doc.child($from.index(0)):null
      const before=kind==='table' && (block?.type.name==='table'||(selection instanceof NodeSelection&&selection.node.type.name==='table'))
      const at=$from.depth?(before?$from.before(1):$from.after(1)):(before?selection.from:to)
      editor.commands.insertContentAt(at,{type:'paragraph',content:[field]})
    }else{
      const list=kind==='endnote'?'notes':null
      const chain=editor.chain().insertContent(field)
      if(list && locateList(editor,list)<0){
        chain.command(({tr})=>{
          tr.insert(tr.doc.content.size,editor.schema.nodeFromJSON(listNode(list)))
          return true
        })
      }
      if(!chain.run()){setError('Place the cursor in a normal paragraph.');return}
    }
    dialog.current?.close()
    editor.commands.focus()
  }
  return <div className="toolbar academic-bar">
    <button onClick={()=>show('equation')}><Sigma size={16}/>Equation</button>
    <button onClick={()=>show('chemical')}><FlaskConical size={16}/>Formula</button>
    <span className="divider"/>
    <button onClick={()=>show('figure')}>Figure caption</button>
    <button onClick={()=>show('table')}>Table caption</button>
    <button onClick={()=>show('reference')}><Link2 size={15}/>Cross-reference</button>
    <span className="divider"/>
    <Symbols editor={editor}/>
    <ReferenceManager editor={editor} cite={s=>{
      if(!editor.isEditable||!editor.state.selection.$from.parent.inlineContent)return false
      const chain=editor.chain().insertContent(fieldContent('citation',s.title,s.id))
      if(locateList(editor,'sources')<0)chain.command(({tr})=>{
        tr.insert(tr.doc.content.size,editor.schema.nodeFromJSON(listNode('sources')))
        return true
      })
      return chain.focus().run()
    }}/>
    <button onClick={()=>show('footnote')}>Footnote</button>
    <button onClick={()=>show('endnote')}>Endnote</button>
    <select aria-label="Insert or find a list" value="" onChange={e=>insertList(editor,e.target.value as ListKind)}>
      <option value="" disabled>Contents &amp; lists</option>
      {Object.entries(listNames).map(([key,title])=><option key={key} value={key}>{title}</option>)}
    </select>
    {selected && selected.kind!=='citation' && <button onClick={()=>show(selected.kind,selected)}><Pencil size={15}/> Edit {names[selected.kind]}</button>}
    <dialog ref={dialog} className="academic-dialog">
      <form onSubmit={e=>{e.preventDefault();submit()}}>
        <header><strong>{editing?'Edit ':''}{names[kind]}</strong>
          <button type="button" title="Close" onClick={()=>dialog.current?.close()}><X size={16}/></button>
        </header>
        <p>{hints[kind]}</p>
        {kind==='reference' ? <select aria-label="Caption" value={uid} onChange={e=>setUid(e.target.value)}>
          {!captions.length&&<option value="">No captions or numbered equations yet</option>}
          {captions.map(({field})=><option key={field.uid} value={field.uid}>{field.kind==='equation'?'Equation '+field.number+' '+field.value:field.label}</option>)}
        </select>:<>
          <textarea ref={input} aria-label={names[kind]} autoFocus rows={3} maxLength={kind==='footnote'?180:1500}
            value={value}
            onChange={e=>{setValue(e.target.value);setError('')}}/>
          {kind==='equation' && <label><input type="checkbox" checked={numbered} onChange={e=>setNumbered(e.target.checked)}/> Number this equation for cross-references</label>}
          {kind==='equation' && <div>{['q_e = \\frac{(C_0-C_e)V}{m}','\\sqrt{x^2+y^2}','\\Delta G = -RT ln K'].map(example=>
            <button type="button" key={example} onClick={()=>{setValue(example);setError('')}}>{example}</button>)}</div>}
          {kind==='equation' && <div aria-label="Insert notation">
            {Object.entries({'Fraction':'\\frac{|}{b}','Root':'\\sqrt{|}','Cube root':'\\root{|}{3}','Power':'^{|}','Subscript':'_{|}','Sum':'\\sum_{i=1}^{n} |','Integral':'\\int_{a}^{b} |'}).map(([label,pattern])=>
              <button type="button" key={label} onClick={()=>insertMath(pattern)}>{label}</button>)}
            {Array.from('αβγΔθλμπσΩ∂∇∞±×≤≥≠≈→').map(symbol=>
              <button type="button" key={symbol} onClick={()=>insertMath(symbol)}>{symbol}</button>)}
          </div>}
          <FormulaPreview kind={kind} value={value}/>
        </>}
        {error && <p role="alert">{error}</p>}
        <footer><button type="button" onClick={()=>dialog.current?.close()}>Cancel</button>
          <button className="save-btn" type="submit">{editing?'Update':'Insert'}</button></footer>
      </form>
    </dialog>
  </div>
}
