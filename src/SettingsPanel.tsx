import {useEffect, useRef, useState} from 'react'
import { ArrowDown, ArrowUp, Clock3, Info, Keyboard, LayoutPanelTop, Palette, Save, X } from 'lucide-react'
import { assign,choices,hotkeys,initial,intervals,labels,limits,type Action,type Preferences } from './preferences'

import {author, version} from '../package.json'
import license from '../LICENSE?raw'
import notices from '../THIRD_PARTY_NOTICES.md?raw'
import privacy from '../PRIVACY.md?raw'

const panels={appearance:Palette,shortcuts:Keyboard,ribbon:LayoutPanelTop,saving:Save,history:Clock3,about:Info}
export type Panel=keyof typeof panels
type Entry={id:string;date:number;bytes:number;name?:string}
type Props={
  page:Panel; prefs:Preferences; change:(p:Preferences)=>void; dark:boolean;toggle:()=>void
  close:()=>void; token?:string; name:string;restore:(content:string,title:string)=>void
}

const noticeGroups = notices.split(/^## /m).slice(1).map(section => {
  const [packages, terms] = section.split('~~~~text')
  const names = packages.trim().replace(/^\d+\. /, '').replace(/^- /gm, '')
  return {names, terms: terms?.replace(/~~~~\s*$/, '').trim() || section}
})

function About(){
  const [query, setQuery] = useState('')
  const matches = noticeGroups.filter(({names, terms}) =>
    (names + ' ' + terms).toLowerCase().includes(query.trim().toLowerCase())
  )
  return <section className="about-write">
    <div className="about-brand">
      <img src="./favicon.svg" width="52" height="52" alt=""/>
      <div><strong>RaveLeaf Write</strong><p>Version {version} · Development preview</p></div>
    </div>
    <p>A desktop word processor for writing, reviewing and organizing research documents.</p>
    <p>Developed by {author}</p>
    <h3>Open-source credits</h3>
    <p>Built with Electron, React, Tiptap and ProseMirror. Lucide provides interface icons.
      Mammoth and Docen support Word documents. Optional Zotero integration uses its local API.</p>
    <details>
      <summary>MIT license</summary>
      <pre>{license.trim()}</pre>
    </details>
    <details>
      <summary>Third-party licenses and acknowledgments</summary>
      <p>Additional Electron and Chromium notices are in LICENSE.electron.txt and LICENSES.chromium.html beside the Windows executable.</p>
      <input type="search" placeholder="Search by package or copyright holder" aria-label="Search licenses"
        value={query} onChange={event=>setQuery(event.target.value)}/>
      {matches.length===0&&<p role="status">No matching licenses.</p>}
      {matches.map(({names,terms})=><details key={names}>
        <summary>{names.split('\n')[0]}{names.includes('\n')?' and '+(names.split('\n').length-1)+' more':''}</summary>
        <pre>{names}{'\n\n'}{terms}</pre>
      </details>)}
    </details>
    <details>
      <summary>Privacy and local data</summary>
      {privacy.trim().split(/\r?\n/).map(line=>{
        if(!line || line.startsWith('# '))return null
        if(line.startsWith('## '))return <h3 key={line}>{line.slice(3)}</h3>
        return <p key={line}>{line.replace(/^- /,'')}</p>
      })}
    </details>
  </section>
}

function Copies({token,name,restore}:Pick<Props,'token'|'name'|'restore'>){
  const [items,setItems]=useState<{history:Entry[];drafts:Entry[]}>()
  const [message,setMessage]=useState('')
  useEffect(()=>{
    let current=true
    async function load(){
      const api=window.electron
      if(!api)throw Error('Open the desktop app to see local copies.')
      const [history,drafts]=await Promise.all([token?api.history(token):[],api.drafts()])
      if(current)setItems({history,drafts})
    }
    void load().catch(err=>{if(current)setMessage(String(err))})
    return ()=>{current=false}
  },[token])
  async function recover(entry:Entry,draft:boolean){
    try {
      const api=window.electron!
      const data=await (draft?api.readDraft(entry.id):api.version(token!,entry.id))
      restore(data,'Copy of '+(entry.name||name))
    } catch(err){setMessage('Could not open this copy. '+err)}
  }
  function rows(list:Entry[],draft=false){
    return list.map(entry=><div className="copy-row" key={entry.id}>
      <div><strong>{entry.name||name}</strong>
        <small>{new Date(entry.date).toLocaleString()} · {Math.max(1,Math.round(entry.bytes/1024))} KB</small></div>
      <button onClick={()=>void recover(entry,draft)}>Open copy</button>
    </div>)
  }
  return <>
    <p>Open a separate tab to compare or save a copy. Your current document stays open.</p>
    {message&&<p role="alert">{message}</p>}
    {!items&&!message&&<p>Loading local copies…</p>}
    {items&&<>
      <h3>Previous saves</h3>
      {items.history.length?rows(items.history):<p>{token?'No earlier versions at this path.':'Save or open a native document to see previous versions.'}</p>}
      <h3>Recovery drafts</h3>
      {items.drafts.length?rows(items.drafts,true):<p>No pending recovery drafts.</p>}
    </>}
  </>
}

export function SettingsPanel({page,prefs,change,dark,toggle,close,token,name,restore}:Props){
  const [tab,setTab]=useState(page)
  const ref=useRef<HTMLDialogElement>(null)
  useEffect(()=>{
    const dialog=ref.current!
    dialog.showModal()
    return ()=>dialog.close()
  },[])
  function check(label:string,key:'contrast'|'large'|'paperLight'|'autoSave'|'backup'){
    return <label>{label}<input type="checkbox" checked={prefs[key]} onChange={()=>change({...prefs,[key]:!prefs[key]})}/></label>
  }
  return <dialog className={'preferences app'+(dark?' dark':'')} ref={ref} aria-label="Settings" onCancel={close}>
    <nav><h2>Settings</h2>
      {(Object.keys(panels) as Panel[]).map(id=>{
        const Icon=panels[id]
        return <button key={id} aria-pressed={tab===id} onClick={()=>setTab(id)}><Icon size={17}/>{id}</button>
      })}
    </nav>
    <main>
      <header><h2>{tab==='history'?'History & recovery':tab}</h2><button aria-label="Close settings" title="Close settings (Esc)" onClick={close}><X size={18}/></button></header>
      <div className="preference-body" key={tab}>
        {tab==='appearance'&&<>
          <h3>Workspace</h3>
          <label>Dark mode<input type="checkbox" checked={dark} onChange={toggle}/></label>
          {check('Keep paper white in dark mode','paperLight')}
          {check('Stronger contrast','contrast')}
          {check('Larger controls','large')}
          <h3>Reading and writing</h3>
          <p>Use {prefs.shortcuts.focus} for fullscreen writing and Esc to return. Interface settings do not change the printed document.</p>
          <div className="script-sample"><span lang="si">සිංහල ලේඛනය</span><span lang="ta">தமிழ் ஆவணம்</span><span>English</span></div>
        </>}
        {tab==='saving'&&<>
          <h3>Automatic saving</h3>
          <label>Recovery interval<select value={prefs.interval} onChange={e=>change({...prefs,interval:Number(e.target.value)})}>
            {intervals.map(ms=><option value={ms} key={ms}>{ms/1000} seconds</option>)}
          </select></label>
          {check('Also save changes to the original .myeditor file','autoSave')}
          <p>Recovery copies stay on this device. Automatic writes to the original apply only to previously saved .myeditor files. A file changed outside the app requires Save As.</p>
          <h3>Backups</h3>
          {check('Keep a .bak file beside overwritten files','backup')}
          <label>Previous native saves per file<select value={prefs.versions} onChange={e=>change({...prefs,versions:Number(e.target.value)})}>
            {limits.map(n=><option key={n} value={n}>{n||'Off'}</option>)}
          </select></label>
          <p>History is stored locally by path. Lowering the limit trims older versions on the next overwrite. Off stops collecting versions and keeps existing copies.</p>
          <button className="preference-link" onClick={()=>setTab('history')}>Open history &amp; recovery</button>
        </>}
        {tab==='shortcuts'&&<>
          <p>Choosing a shortcut already in use swaps the two assignments.</p>
          {(Object.keys(labels) as Action[]).map(id=><label key={id}>{labels[id]}
            <select value={prefs.shortcuts[id]} onChange={e=>change(assign(prefs,id,e.target.value))}>
              {choices.map(key=><option key={key}>{key}</option>)}
            </select>
          </label>)}
          <button className="preference-link" onClick={()=>change({...prefs,shortcuts:hotkeys})}>Reset shortcuts</button>
        </>}
        {tab==='ribbon'&&<>
          <p>Choose which tabs appear and their order. File and Home stay available.</p>
          {prefs.order.map((id,i)=><div key={id} className="order-row">
            <label><input type="checkbox" checked={!prefs.hidden.includes(id)} onChange={e=>change({...prefs,
              hidden:e.target.checked?prefs.hidden.filter(v=>v!==id):[...prefs.hidden,id]})}/>{id}</label>
            {[-1,1].map(delta=><button key={delta} title={'Move '+id+(delta<0?' up':' down')}
              disabled={!prefs.order[i+delta]} onClick={()=>{
                const order=[...prefs.order]
                order.splice(i+delta,0,...order.splice(i,1))
                change({...prefs,order})
              }}>{delta<0?<ArrowUp size={15}/>:<ArrowDown size={15}/>}</button>)}
          </div>)}
          <button className="preference-link" onClick={()=>change({...prefs,hidden:[],order:initial.order})}>Reset ribbon</button>
        </>}
        {tab==='about'&&<About/>}
        {tab==='history'&&<Copies token={token} name={name} restore={restore}/>}
      </div>
      <footer><span>{tab==='about'?'© 2026 '+author:'Saved locally'}</span><button className="save-btn" onClick={close}>Done</button></footer>
    </main>
  </dialog>
}
