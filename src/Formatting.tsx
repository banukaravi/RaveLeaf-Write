import {applyFormat,capture,stylesOf,type Format} from './styles'
import type { Editor } from '@tiptap/core'
import { BubbleMenu } from '@tiptap/react'
import { useRef, useState } from 'react'
import { dragMargin, type Edge, type Margins, type Layout } from './document'

export function NumberField({label,value,min,max,change}:{label:string;value:number;min:number;max:number;change:(v:number)=>void}){
  return <label className="inline-label">{label}
    <input type="number" min={min} max={max} key={value} defaultValue={value}
      onKeyDown={e=>{if(e.key==='Enter')e.currentTarget.blur()}}
      onBlur={e=>{
        const n=Math.round(e.currentTarget.valueAsNumber)
        if(Number.isFinite(n)&&n>=min&&n<=max) change(n)
        else e.currentTarget.value=String(value)
      }}/>
  </label>
}
export function Spacing({editor,compact=false}:{editor:Editor;compact?:boolean}){
  const type=editor.isActive('heading')?'heading':'paragraph'
  const attrs=editor.getAttributes(type)
  const apply=(patch:Record<string,string|null>)=>editor.chain().focus()
    .updateAttributes('paragraph',patch).updateAttributes('heading',patch).run()
  return <>
    <label className="inline-label spacing-control">{compact?'Spacing':'Line spacing'}
      <select title="Line spacing" aria-label="Line spacing" value={attrs.lineHeight||''} onChange={e=>apply({lineHeight:e.target.value||null})}>
        <option value="">1.6</option>
        {[1,1.15,1.25,1.5,2,2.5,3].map(n=><option key={n}>{n}</option>)}
      </select>
    </label>
    {!compact && <>
      <NumberField label="Before (pt)" min={0} max={144} value={parseFloat(attrs.before)||0} change={n=>apply({before:n+'pt'})}/>
      <NumberField label="After (pt)" min={0} max={144} value={attrs.after?parseFloat(attrs.after):8} change={n=>apply({after:n+'pt'})}/>
    </>}
  </>
}
export function ParagraphTools({editor,layout,change}:{editor:Editor;layout:Layout;change:(v:Partial<Layout>)=>void}){
  const type=editor.isActive('heading')?'heading':'paragraph'
  const attrs=editor.getAttributes(type)
  const apply=(patch:Record<string,string|null>)=>editor.chain().focus()
    .updateAttributes('paragraph',patch).updateAttributes('heading',patch).run()
  return <>
    <Spacing editor={editor}/>
    <button aria-pressed={!!attrs.widow} onClick={()=>editor.chain().focus().updateAttributes('paragraph',{widow:!attrs.widow}).updateAttributes('heading',{widow:!attrs.widow}).run()}>Widow/orphan control</button>
    {(['indent','first'] as const).map((field,i)=>
      <NumberField key={field} label={['Left (pt)','First line (pt)'][i]}
        min={field==='first'?-144:0} max={144} value={parseFloat(attrs[field])||0}
        change={n=>apply({[field]:n+'pt'})}/>)}
    <button onClick={()=>apply({indent:'36pt',first:'-36pt'})}>Hanging indent</button>
    <button onClick={()=>apply({indent:null,first:null,before:null,after:null,lineHeight:null})}>Reset spacing</button>
    <button onClick={()=>editor.chain().focus().sinkListItem('listItem').run()}>Nest list</button>
    <button onClick={()=>editor.chain().focus().liftListItem('listItem').run()}>Outdent list</button>
    <NumberField label="Heading 1 (pt)" min={10} max={60} value={layout.headingSize} change={headingSize=>change({headingSize})}/>
    <label className="inline-label">Heading color<input type="color" value={layout.headingColor}
      onChange={e=>change({headingColor:e.target.value})}/></label>
  </>
}
export function Painter({editor}:{editor:Editor}){
  const [copied,setCopied]=useState<Format|null>(null)
  const [repeat,setRepeat]=useState(false)
  const [paragraph,setParagraph]=useState(true)
  if(!copied)return <button onClick={()=>setCopied(capture(editor))}>Copy format</button>
  return <>
    <button aria-pressed onClick={()=>{
      applyFormat(editor,copied,'paint',undefined,paragraph)
      if(!repeat)setCopied(null)
    }}>Apply format</button>
    <label><input type="checkbox" checked={paragraph} onChange={e=>setParagraph(e.target.checked)}/> Include paragraph</label>
    <label><input type="checkbox" checked={repeat} onChange={e=>setRepeat(e.target.checked)}/> Repeat</label>
    <button onClick={()=>setCopied(null)}>Cancel painter</button>
  </>
}

export function Styles({editor}:{editor:Editor}){
  const dialog=useRef<HTMLDialogElement>(null)
  const [name,setName]=useState('')
  const list=stylesOf(editor)
  const selected=list.find(s=>s.name===name.trim())
  return <>
    <button onClick={()=>{setName('');dialog.current?.showModal()}}>Manage styles</button>
    <dialog ref={dialog} className="academic-dialog style-manager">
      <form onSubmit={e=>{e.preventDefault();if(name.trim())applyFormat(editor,capture(editor),'save',name.trim())}}>
        <header>Paragraph styles<button type="button" onClick={()=>dialog.current?.close()}>Close</button></header>
        <p>Format a sample paragraph, then save its appearance. Updating a style reformats all paragraphs using it.</p>
        <div><input aria-label="Style name" placeholder="Style name" maxLength={60} value={name} onChange={e=>setName(e.target.value)}/>
          <button disabled={!name.trim()}>{selected?'Update from selection':'Save from selection'}</button></div>
        {list.map(s=><div key={s.name}>
          <button type="button" aria-pressed={s===selected} style={{flex:1,fontWeight:s.marks.bold?700:400,fontStyle:s.marks.italic?'italic':'normal',color:String(s.marks.textStyle?.color||'inherit')}} onClick={()=>setName(s.name)}>{s.name}</button>
          <button type="button" onClick={()=>{dialog.current?.close();applyFormat(editor,s,'apply',s.name)}}>Apply</button>
          <button type="button" onClick={()=>applyFormat(editor,s,'delete',s.name)}>Delete</button>
        </div>)}
      </form>
    </dialog>
  </>
}
export function SelectionTools({editor}:{editor:Editor}){
  // Tiptap detaches the menu element. React must remove its own wrapper
  // instead of trying to remove that detached element on a tab change.
  return <div hidden><BubbleMenu editor={editor} className="bubble" tippyOptions={{duration:100}}>
    <button title="Bold" onClick={()=>editor.chain().focus().toggleBold().run()}><b>B</b></button>
    <button title="Italic" onClick={()=>editor.chain().focus().toggleItalic().run()}><i>I</i></button>
    <button title="Underline" onClick={()=>editor.chain().focus().toggleUnderline().run()}><u>U</u></button>
    <button onClick={()=>editor.chain().focus().toggleHighlight().run()}>Highlight</button>
  </BubbleMenu></div>
}

export function Ruler({vertical=false,margins,length,change}:{
  vertical?:boolean; margins:Margins; length:number; change:(side:Edge,n:number)=>void
}){
  const ref=useRef<HTMLDivElement>(null)
  const sides:Edge[]=vertical?['top','bottom']:['left','right']
  return <div ref={ref} className={vertical?'ruler vertical':'ruler'}>
    {Array.from({length:Math.floor((length-15)/96)},(_,i)=>
      <small aria-hidden="true" key={i} style={{[vertical?'top':'left']:(i+1)*96+2}}>{i+1}</small>)}
    {sides.map((side,end)=>{
      const value=margins[side]
      const label=side+' margin'
      const inches=(value/96).toFixed(2)+' in'
      return <button key={side} title={label+' · '+inches} aria-label={label}
        role="slider" aria-valuenow={value} aria-valuetext={inches} aria-valuemin={24} aria-valuemax={180}
        aria-orientation={vertical?'vertical':'horizontal'} data-value={inches}
        style={{[side]:value-5}}
        onKeyDown={e=>{
          if(['ArrowLeft','ArrowDown','ArrowRight','ArrowUp'].includes(e.key)){
            e.preventDefault()
            const delta=['ArrowUp','ArrowRight'].includes(e.key)?1:-1
            change(side,dragMargin(value+delta*(e.shiftKey?12:1),1))
          }
        }}
        onPointerDown={e=>e.currentTarget.setPointerCapture(e.pointerId)}
        onPointerMove={e=>{
          if(!e.currentTarget.hasPointerCapture(e.pointerId))return
          const rect=ref.current!.getBoundingClientRect()
          const distance=vertical?(end?rect.bottom-e.clientY:e.clientY-rect.top)
            :(end?rect.right-e.clientX:e.clientX-rect.left)
          const n=dragMargin(distance,(vertical?rect.height:rect.width)/length)
          if(n!==value)change(side,n)
        }}/>
    })}
  </div>
}
