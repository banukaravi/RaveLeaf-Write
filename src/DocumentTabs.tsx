import {prepareClose,type CloseTarget} from './closing'
import {parsePreferences,type Preferences} from './preferences'
import { useEffect, useEffectEvent, useRef, useState, type ReactNode } from 'react'
import { defaults, readDraftDocument, type DocumentData } from './document'
import { newDocument as blank } from './templates'
import { DocumentEditor } from './App'
import {validateRecovery} from './editorSchema'

export type DocTab = DocumentData & {
  id:string; title:string; dirty:boolean; recovered?:boolean; token?:string; path?:string
}

export type TabProps = {
  register:(id:string,target:CloseTarget)=>()=>void
  closing:{current:boolean}
  prefs:Preferences; changePrefs:(preferences:Preferences)=>void
  start:'initial'|'return'|null; setStart:(mode:'initial'|'return'|null)=>void
  rulers:boolean; setRulers:(v:boolean)=>void
  collapsed:boolean; fold:(v:boolean)=>void; quick:string[]; setQuick:(v:string[])=>void
  tab:DocTab; active:boolean; strip:ReactNode; add:(tab?:DocTab)=>void
  update:(data:Partial<DocTab>)=>void; close:()=>void
  dark:boolean; setDark:(value:boolean)=>void
}
export default function Workspace() {
  const [prefs,setPrefs]=useState(()=>parsePreferences(localStorage.getItem('preferences')))
  function changePrefs(preferences:Preferences){
    try{localStorage.setItem('preferences',JSON.stringify(preferences));setPrefs(preferences)}
    catch{alert('Could not store preferences. Check available disk space.')}
  }
  const [start,setStart]=useState<TabProps['start']>(null)
  const [rulers,saveRulers]=useState(localStorage.getItem('show-rulers')!=='0')
  function setRulers(value:boolean){saveRulers(value);localStorage.setItem('show-rulers',value?'1':'0')}
  const [collapsed,setCollapsed]=useState(localStorage.getItem('ribbon-folded')==='1')
  const [quick,saveQuick]=useState<string[]>(()=>localStorage.getItem('quick-tools')?.split(',').filter(Boolean)??['open','print'])
  function fold(value:boolean){setCollapsed(value);localStorage.setItem('ribbon-folded',value?'1':'0')}
  function setQuick(ids:string[]){saveQuick(ids);localStorage.setItem('quick-tools',ids.join(','))}
  const [tabs,setTabs]=useState<DocTab[]>([])
  const [active,setActive]=useState('')
  const [dark,setDark]=useState(localStorage.getItem('my-editor-dark')==='1')
  const started=useRef(false)
  const controllers=useRef(new Map<string,CloseTarget>())
  const closing=useRef(false)
  const register:TabProps['register']=(id,target)=>{
    controllers.current.set(id,target)
    return ()=>{controllers.current.delete(id)}
  }
  const stripRef=useRef<HTMLDivElement>(null)
  useEffect(()=>{
    if(start || !active)return
    stripRef.current?.querySelector('.current')?.scrollIntoView({block:'nearest',inline:'nearest'})
    function navigate(e:KeyboardEvent){
      if(closing.current || !(e.ctrlKey||e.metaKey) || e.altKey || document.querySelector('dialog[open]'))return
      const next=e.key==='Tab'?(e.shiftKey?-1:1):e.key==='PageUp'?-1:e.key==='PageDown'?1:0
      if(!next)return
      e.preventDefault()
      if(tabs.length<2)return
      const index=tabs.findIndex(t=>t.id===active)
      setActive(tabs[(index+next+tabs.length)%tabs.length].id)
    }
    window.addEventListener('keydown',navigate,true)
    return ()=>window.removeEventListener('keydown',navigate,true)
  },[active,start,tabs])
  useEffect(()=>{
    if(import.meta.env.DEV && active) {
      console.info('[tabs] active='+(tabs.findIndex(t=>t.id===active)+1)+' total='+tabs.length)
    }
  },[active,tabs])
  useEffect(()=>{
    if(started.current) return
    started.current=true
    async function boot(){
      const restored:DocTab[]=[]
      try {
        const ids = await window.electron?.draftIds() ?? []
        const failed:string[]=[]
        for (const id of ids) {
          try {
            const content=await window.electron!.readDraft(id)
            const {data,name}=readDraftDocument(content)
            validateRecovery(data)
            restored.push({...blank(), ...data, id, recovered:true, title:'Recovered · '+(typeof name==='string'?name.replace(/^Recovered · /,''):'Document'), dirty:true})
          } catch { failed.push(id) }
        }
        if(failed.length)alert('Could not open '+failed.length+' recovery draft(s). The originals were left untouched. Check History & recovery. Draft IDs: '+failed.join(', '))
        const html=localStorage.getItem('my-editor-content')
        if(html && !restored.some(t=>t.id==='previous-session') && !localStorage.getItem('legacy-copy-migrated') && window.electron) {
          const layout={...defaults,header:localStorage.getItem('my-editor-header')||'',footer:localStorage.getItem('my-editor-footer')||''}
          restored.push({...blank(),id:'previous-session',title:'Previous session',dirty:true,content:html,layout})
        }
      } catch(error){ alert('Recovery check failed. '+error) }
      if(!restored.length){ restored.push(blank()); setStart('initial') }
      setTabs(restored)
      setActive(restored[0].id)
    }
    void boot()
  },[])
  function add(tab:DocTab=blank()) {
    setStart(null)
    if(import.meta.env.DEV) console.info('[tabs] '+(tab.path?'open':'new')+' requested, total='+tabs.length)
    const existing=tabs.find(t=>t.path && t.path===tab.path)
    if(existing) {
      if(tab.token) void window.electron?.releaseFile(tab.token)
      setActive(existing.id)
      return
    }
    if(!tab.path && !start && tabs.some(t=>t.title===tab.title)){
      const base=tab.title
      let n=2
      while(tabs.some(t=>t.title===base+' '+n))n++
      tab={...tab,title:base+' '+n}
    }
    setTabs(prev=>start==='initial' && prev.length===1 && !prev[0].dirty ? [tab] : [...prev,tab])
    setActive(tab.id)
  }
  async function close(tab?:DocTab):Promise<boolean>{
    const api=window.electron
    if(closing.current || !tabs.length)return false
    const scope=tab?[tab]:[...tabs].sort((a,b)=>Number(b.id===active)-Number(a.id===active))
    const targets=scope.map(t=>controllers.current.get(t.id))
    if(!targets.every((t):t is CloseTarget=>!!t))return false
    closing.current=true
    const root=document.getElementById('root')!
    root.inert=true
    let quitting=false
    try{
      const ok=await prepareClose(targets,async title=>{
        if(api)return api.askSave(title)
        return confirm('Discard unsaved changes to '+title+'?')?'discard':'cancel'
      })
      if(!ok)return false
      for(const target of targets)await target.finish()
      for(const target of targets)target.release()
      if(!tab){quitting=true;return true}
      const remaining=tabs.filter(t=>t.id!==tab.id)
      if(!remaining.length){remaining.push(blank());setStart('initial')}
      setTabs(remaining)
      if(active===tab.id)setActive(remaining[Math.min(remaining.length-1,tabs.indexOf(tab))].id)
      return true
    }catch(error){
      alert('Could not close safely. Your documents are still open. '+error)
      return false
    }finally{
      if(!quitting){closing.current=false;root.inert=false}
    }
  }
  const requestQuit=useEffectEvent(()=>close())
  useEffect(()=>window.electron?.onCloseRequest(()=>requestQuit()),[])
  const strip=<div ref={stripRef} className="doc-tabs" role="group" aria-label="Open documents">
    {tabs.map(t=><div key={t.id} className={'doc-tab'+(active===t.id?' current':'')}>
      <button title={t.path||t.title} aria-current={active===t.id?true:undefined} onClick={()=>setActive(t.id)}>{t.dirty?'● ':''}{t.title}</button>
      <button aria-label={'Close '+t.title} title={'Close '+t.title+' ('+prefs.shortcuts.close+')'} onClick={()=>void close(t)}>×</button>
    </div>)}
    <button className="doc-tab-new" title={'New document ('+prefs.shortcuts.new+')'} onClick={()=>add()}>+</button>
  </div>
  return tabs.length ? tabs.map(tab=><section className={[prefs.large&&'large-ui',prefs.contrast&&'high-contrast',prefs.paperLight&&'light-sheet'].filter(Boolean).join(' ')} key={tab.id} hidden={tab.id!==active}>
    <DocumentEditor register={register} closing={closing} prefs={prefs} changePrefs={changePrefs} rulers={rulers} setRulers={setRulers} collapsed={collapsed} fold={fold} quick={quick} setQuick={setQuick}
      start={tab.id===active?start:null} setStart={setStart} tab={tab} active={tab.id===active} strip={tab.id===active?strip:null} add={add}
      close={()=>void close(tab)} dark={dark} setDark={setDark}
      update={patch=>setTabs(prev=>prev.map(t=>t.id===tab.id?{...t,...patch}:t))}/>
  </section>) : <div className="splash" role="status"><img src="./favicon.svg" alt=""/><strong>RaveLeaf Write</strong>Checking for recovered documents…</div>
}
