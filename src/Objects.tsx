import type { Editor } from '@tiptap/core'
import { useState } from 'react'
import { NumberField } from './Formatting'
import {positions} from './objectExtensions'

export function ObjectTools({editor}:{editor:Editor}){
  if(editor.isActive('image')){
    const attrs=editor.getAttributes('image')
    const maxWidth=editor.view.dom.clientWidth
    const current=editor.view.nodeDOM(editor.state.selection.from)
    const width=current instanceof HTMLElement?current.offsetWidth:attrs.width
    function setPicture(patch:Record<string,string|number|null>){
      editor.chain().focus().updateAttributes('image',patch).run()
    }
    return <div className="toolbar contextual">
      <label className="inline-label">Image layout
        <select value={attrs.position} onChange={e=>{
          const position=e.target.value
          const wrap=position.startsWith('wrap-')
          const size=wrap && (!width || width>maxWidth*0.7)?Math.round(maxWidth*0.42):width
          setPicture({position,width:size||null})
        }}>
          {positions.map((position,i)=><option key={position} value={position}>{[
            'Left · no wrap','Center · no wrap','Right · no wrap','Image left · text right','Image right · text left'
          ][i]}</option>)}
        </select>
      </label>
      <NumberField label="Width (px)" min={32} max={maxWidth} value={width||attrs.width||maxWidth} change={n=>setPicture({width:n})}/>
      <button onClick={()=>setPicture({width:Math.round(maxWidth/2)})}>Half width</button>
      <button onClick={()=>setPicture({position:'center',width:maxWidth})}>Fit width</button>
      <button onClick={()=>setPicture({position:'left',width:null})}>Original size</button>
      <span>Drag any corner to resize</span>
    </div>
  }
  if(!editor.isActive('table'))return null
  const chain=()=>editor.chain().focus()
  const cell=editor.getAttributes(editor.isActive('tableHeader')?'tableHeader':'tableCell')
  return <div className="toolbar contextual">
    <button onClick={()=>chain().addRowAfter().run()}>+ Row</button>
    <button onClick={()=>chain().addColumnAfter().run()}>+ Column</button>
    <button onClick={()=>chain().deleteRow().run()}>Delete row</button>
    <button onClick={()=>chain().deleteColumn().run()}>Delete column</button>
    <button onClick={()=>chain().mergeCells().run()}>Merge</button>
    <button onClick={()=>chain().splitCell().run()}>Split</button>
    <label>Fill <input type="color" defaultValue="#ececff" onChange={e=>chain().setCellAttribute('shade',e.target.value).run()}/></label>
    <label>Border <input type="color" defaultValue="#777777" onChange={e=>chain().setCellAttribute('edge',e.target.value).run()}/></label>
    <label>Vertical align <select value={cell.vertical||'top'} onChange={e=>chain().setCellAttribute('vertical',e.target.value).run()}>
      <option value="top">Top</option><option value="middle">Middle</option><option value="bottom">Bottom</option>
    </select></label>
    <NumberField label="Padding (px)" min={0} max={40} value={cell.padding??6} change={v=>chain().setCellAttribute('padding',v).run()}/>
    <NumberField label="Border (px)" min={0} max={10} value={cell.thickness??1} change={v=>chain().setCellAttribute('thickness',v).run()}/>
    <button onClick={()=>chain().toggleHeaderRow().run()}>Header row</button>
    <button onClick={()=>chain().toggleHeaderColumn().run()}>Header column</button>
    <button onClick={()=>chain().deleteTable().run()}>Delete table</button>
  </div>
}
export function TablePicker({editor}:{editor:Editor}){
  const [open,setOpen]=useState(false)
  const [size,setSize]=useState([0,0])
  return <div className="dropdown" onKeyDown={e=>{if(e.key==='Escape')setOpen(false)}} onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget))setOpen(false)}}>
    <button aria-expanded={open} onClick={()=>setOpen(!open)}>Table ▾</button>
    {open && <div className="dropdown-menu table-picker">
      <span>{size[0]?size[0]+' × '+size[1]:'Choose table size'}</span>
      {Array.from({length:80},(_,i)=>{
        const cols=i%10+1,rows=Math.floor(i/10)+1
        const select=()=>setSize([cols,rows])
        return <button key={i} title={cols+' columns, '+rows+' rows'} className={cols<=size[0]&&rows<=size[1]?'active':''}
          onFocus={select} onMouseEnter={select} onClick={()=>{
            editor.chain().focus().insertTable({rows,cols,withHeaderRow:true}).run()
            setOpen(false)
          }}/>
      })}
    </div>}
  </div>
}
