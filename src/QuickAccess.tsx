import { useState } from 'react'
import { FolderOpen, Printer, FileDown, Scan, Redo2, Undo2, SlidersHorizontal, FilePlus2, type LucideIcon } from 'lucide-react'

const commands:Record<string,[string,LucideIcon]>={
  new:['New document',FilePlus2], open:['Open file',FolderOpen],
  undo:['Undo',Undo2], redo:['Redo',Redo2],
  print:['Print',Printer], pdf:['Export PDF',FileDown], focus:['Focus mode',Scan],
}
type Props={
  actions:Record<string,()=>void>
  keys:Record<string,string>
  selected:string[]
  change:(ids:string[])=>void
}
export function QuickAccess({keys,actions,selected,change}:Props){
  const [open,setOpen]=useState(false)
  return <div className="quick-access" onBlur={e=>{
      if(!e.currentTarget.contains(e.relatedTarget))setOpen(false)
    }} onKeyDown={e=>{if(e.key==='Escape')setOpen(false)}}>
    {selected.filter(id=>Object.hasOwn(commands,id)).map(id=>{
      const [title,Icon]=commands[id]
      return <button key={id} title={title+' ('+keys[id]+')'} onClick={actions[id]}><Icon size={15}/></button>
    })}
    <button title="Customize quick access" aria-expanded={open} onClick={()=>setOpen(!open)}><SlidersHorizontal size={15}/></button>
    {open&&<div className="quick-picker">
      <strong>Quick access</strong>
      {Object.entries(commands).map(([id,[label,Icon]])=><label key={id}>
        <input type="checkbox" checked={selected.includes(id)}
          onChange={e=>change(e.target.checked?[...selected,id]:selected.filter(item=>item!==id))}/>
        <Icon size={15}/>{label}
      </label>)}
      <button onClick={()=>change(['open','print'])}>Restore defaults</button>
    </div>}
  </div>
}
