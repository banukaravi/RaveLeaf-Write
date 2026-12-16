import {shortcut,type Preferences} from './preferences'
import { useEffect, useState, type CSSProperties } from 'react'
import { ArrowLeft, FileText, FolderOpen, Plus, Search, Star } from 'lucide-react'
import { templates } from './templates'
import { TitleBar } from './TitleBar'

type Props={
  prefs:Preferences;settings:()=>void
  dark:boolean; toggleTheme:()=>void; back?:()=>void; open:(path?:string)=>void
  create:(index:number)=>void; recent:string[]
}

function readPins():string[] {
  try {
    const paths=JSON.parse(localStorage.getItem('my-editor-pins')||'[]')
    return Array.isArray(paths)?paths.filter(p=>typeof p==='string'):[]
  } catch { return [] }
}

export function StartScreen({prefs,settings,dark,toggleTheme,back,open,create,recent}:Props){
  const [query,setQuery]=useState('')
  const [pins,setPins]=useState(readPins)
  const files=recent.filter(p=>p.toLowerCase().includes(query.trim().toLowerCase()))
    .sort((a,b)=>Number(pins.includes(b))-Number(pins.includes(a)))
  function pin(path:string) {
    const next=pins.includes(path)?pins.filter(p=>p!==path):[...pins,path]
    setPins(next)
    localStorage.setItem('my-editor-pins',JSON.stringify(next.filter(p=>recent.includes(p))))
  }
  useEffect(()=>{
    const key=(e:KeyboardEvent)=>{
      if(document.querySelector('dialog[open]'))return
      if(e.key==='Escape') back?.()
      const action=shortcut(e,prefs)
      if(action==='open'){e.preventDefault();open()}
      if(action==='new'){e.preventDefault();create(0)}
      if(action==='settings'){e.preventDefault();settings()}
    }
    window.addEventListener('keydown',key)
    return ()=>window.removeEventListener('keydown',key)
  },[back,open,create,prefs,settings])
  return <div className={'app start-screen'+(dark?' dark':'')}>
    <TitleBar onSettings={settings} settingsKey={prefs.shortcuts.settings} name="Start" dark={dark} onToggleDark={toggleTheme}/>
    <main>
      <div className="start-inner">
        {back && <button className="return-button" onClick={back}><ArrowLeft size={16}/> Back to editor</button>}
        <div className="start-heading">
          <h1>Create a document</h1>
          <button className="save-btn" onClick={()=>open()}><FolderOpen size={17}/> Open file <kbd>{prefs.shortcuts.open}</kbd></button>
        </div>
        <div className="templates">
          {templates.map((t,i)=><button key={t.title} className="template" onClick={()=>create(i)}
            style={{'--ink':t.accent} as CSSProperties}>
            <span className="template-cover" aria-hidden="true">
              <span className="mini-sheet">
                {i===0?<Plus size={30} strokeWidth={1.5}/>:<>
                  <strong>{t.short}</strong>
                  <span className="mini-rule"/>
                  <span className="mini-copy"/>
                  {i===2||i===3?<span className="mini-grid"/>:<span className="mini-copy short"/>}
                  {i!==4&&<span className="mini-copy"/>}
                </>}
              </span>
            </span>
            {t.title}
          </button>)}
        </div>
        <div className="start-heading recent-heading">
          <h2>Recent documents</h2>
          <label><Search size={15}/><input type="search" value={query} placeholder="Filter recent files"
            aria-label="Filter recent files" onChange={e=>setQuery(e.target.value)}/></label>
        </div>
        <div className="recent-list">
          {!files.length&&<p>{recent.length?'No files match your search.':'Documents you open or save will appear here.'}</p>}
          {files.map(path=>{
            const title=path.split(/[\\/]/).pop()!
            return <div key={path} className="recent-row">
              <button onClick={()=>open(path)} title={path}>
                <FileText size={20}/><span><strong>{title}</strong><small>{path}</small></span>
              </button>
              <button title={(pins.includes(path)?'Unpin ':'Pin ')+title} aria-pressed={pins.includes(path)} onClick={()=>pin(path)}>
                <Star size={16} fill={pins.includes(path)?'currentColor':'none'}/>
              </button>
            </div>
          })}
        </div>
      </div>
    </main>
  </div>
}
