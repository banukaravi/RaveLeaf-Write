import {useEffect,useRef,useState} from 'react'
import {createRoot} from 'react-dom/client'
import {EditorContent,useEditor} from '@tiptap/react'
import {Undo2,Redo2,Save,FolderOpen,FilePlus2,ImagePlus,Table2,AlignLeft,AlignCenter,AlignRight,Moon,Sun} from 'lucide-react'
import {editorExtensions,validateRecovery} from '../src/editorSchema'
import {readDraftDocument,serialize,type DocumentData} from '../src/document'
import {newDocument,templates} from '../src/templates'
import {AcademicBar} from '../src/AcademicBar'
import {saveDocument} from './save-document'
import '../src/App.css'
import '../src/Academic.css'
import {author,version} from '../package.json'
import license from '../LICENSE?raw'
import notices from '../THIRD_PARTY_NOTICES.md?raw'
import './mobile.css'

type Draft=DocumentData & {id:string;title:string}
const prefix='raveleaf.draft.'
function read(raw:string,id:string):Draft{
  const {data,name}=readDraftDocument(raw)
  validateRecovery(data)
  return {...data,id,title:name||'Untitled document'}
}
function savedDrafts(){
  return Object.keys(localStorage).filter(key=>key.startsWith(prefix)).map(key=>{
    try{return read(localStorage.getItem(key)!,key.slice(prefix.length))}
    catch{return null}
  }).filter((item):item is Draft=>!!item)
}
function Workspace(){
  const [draft,setDraft]=useState<Draft|null>(null)
  const [dark,setDark]=useState(()=>localStorage.getItem('raveleaf.dark')==='true')
  const about=useRef<HTMLDialogElement>(null)
  const file=useRef<HTMLInputElement>(null)
  const drafts=draft?[]:savedDrafts()
  return <div className={'app phone'+(dark?' dark':'')}>
    {draft?<Writing key={draft.id} draft={draft} close={()=>setDraft(null)}/>:<>
      <div className="mobile-head">
        <img src="./favicon.svg" width="32" alt=""/><strong>RaveLeaf Write</strong>
        <button aria-label="Toggle theme" onClick={()=>{
          localStorage.setItem('raveleaf.dark',String(!dark))
          setDark(!dark)
        }}>{dark?<Sun/>:<Moon/>}</button>
      </div>
      <main className="library">
        <dialog className="academic-dialog" ref={about}>
          <header>RaveLeaf Write {version}<button onClick={()=>about.current?.close()}>Close</button></header>
          <p>Android preview by {author}. Portions of the code were generated with DeepSeek, ChatGPT and Codex.</p>
          <p>Drafts live on this device. Use the save icon to export a copy before clearing app data or uninstalling.</p>
          <details><summary>MIT license</summary><pre>{license}</pre></details>
          <details><summary>Third-party notices</summary><pre>{notices}</pre></details>
        </dialog>
        <h1>Documents</h1>
        <div className="actions">
          <button className="primary" onClick={()=>setDraft(newDocument())}><FilePlus2/>New document</button>
          <button onClick={()=>file.current?.click()}><FolderOpen/>Open copy</button>
        </div>
        <input hidden type="file" ref={file} onChange={async e=>{
          const selected=e.target.files?.[0]
          e.target.value=''
          if(!selected)return
          try{setDraft(read(await selected.text(),crypto.randomUUID()))}
          catch{alert('Choose a valid RaveLeaf Write document.')}
        }}/>
        <h2>Templates</h2>
        <div className="templates-mobile">{templates.slice(1).map((t,i)=>
          <button key={t.title} style={{borderTopColor:t.accent}} onClick={()=>setDraft(newDocument(i+1))}>{t.title}</button>
        )}</div>
        <h2>On this device</h2>
        {!drafts.length&&<p>Drafts appear here as you write.</p>}
        {drafts.map(d=><div className="draft" key={d.id}>
          <button onClick={()=>setDraft(d)}>{d.title}</button>
          <button onClick={()=>{
            if(confirm('Delete the local draft “'+d.title+'”?')){
              localStorage.removeItem(prefix+d.id)
              window.location.reload()
            }
          }}>Delete</button>
        </div>)}
        <button onClick={()=>about.current?.showModal()}>About RaveLeaf Write</button>
      </main>
    </>}
  </div>
}

function Writing({draft,close}:{draft:Draft;close:()=>void}){
  const [title,setTitle]=useState(draft.title)
  const [status,setStatus]=useState('Ready')
  const [tab,setTab]=useState('Home')
  const [busy,setBusy]=useState(false)
  const image=useRef<HTMLInputElement>(null)
  const editor=useEditor({extensions:editorExtensions(()=>{}),content:draft.content,
    editorProps:{attributes:{'aria-label':'Document body',role:'textbox'}}})
  function snapshot(){
    return serialize(editor!.getJSON(),draft.layout,draft.comments,title.trim()||'Untitled document')
  }
  function persist(){
    if(!editor||editor.isDestroyed)return false
    try{
      localStorage.setItem(prefix+draft.id,snapshot())
      setStatus('Saved on device')
      return true
    }catch{
      setStatus('Storage full · export a copy')
      return false
    }
  }
  useEffect(()=>{
    if(!editor)return
    let timer:number
    function schedule(){
      setStatus('Saving…')
      clearTimeout(timer)
      timer=window.setTimeout(persist,450)
    }
    schedule()
    editor.on('update',schedule)
    document.addEventListener('visibilitychange',persist)
    window.addEventListener('pagehide',persist)
    return ()=>{
      clearTimeout(timer)
      editor.off('update',schedule)
      document.removeEventListener('visibilitychange',persist)
      window.removeEventListener('pagehide',persist)
    }
  },[editor,title])
  if(!editor)return null
  const chain=()=>editor.chain().focus()
  async function exportCopy(){
    if(busy)return
    persist()
    setBusy(true)
    try{
      const filename=(title.trim()||'Document').replace(/[^\p{L}\p{N} ._-]/gu,'_')
      await saveDocument(filename+'.myeditor',snapshot())
    }catch{alert('Export failed. Check the destination and free space.')}
    finally{setBusy(false)}
  }
  const words=editor.getText().trim().match(/\S+/g)?.length||0
  return <>
    <div className="mobile-head">
      <button aria-label="Documents" onClick={()=>{if(persist()||confirm('Leave without saving your latest edits?'))close()}}><FolderOpen/></button>
      <input aria-label="Document name" value={title} onChange={e=>setTitle(e.target.value)}/>
      <button aria-label="Undo" onClick={()=>chain().undo().run()}><Undo2/></button>
      <button aria-label="Redo" onClick={()=>chain().redo().run()}><Redo2/></button>
      <button className="primary" disabled={busy} aria-label="Export native copy" onClick={exportCopy}><Save/></button>
    </div>
    <div className="mobile-status"><span>{status}</span><span>{words} {words===1?'word':'words'}</span></div>
    <main className="writing"><EditorContent editor={editor}/></main>
    <div className="mobile-tools">
      {tab==='Home'&&<>
        <button aria-label="Bold" aria-pressed={editor.isActive('bold')} onClick={()=>chain().toggleBold().run()}><b>B</b></button>
        <button aria-label="Italic" aria-pressed={editor.isActive('italic')} onClick={()=>chain().toggleItalic().run()}><i>I</i></button>
        <button aria-label="Underline" aria-pressed={editor.isActive('underline')} onClick={()=>chain().toggleUnderline().run()}><u>U</u></button>
        <select aria-label="Paragraph style" value={editor.getAttributes('heading').level||0} onChange={e=>{
          const n=Number(e.target.value)
          if(n)chain().setHeading({level:n as 1|2|3}).run()
          else chain().setParagraph().run()
        }}><option value="0">Normal</option>{[1,2,3].map(n=><option value={n} key={n}>Heading {n}</option>)}</select>
        <button onClick={()=>chain().toggleBulletList().run()}>Bullets</button>
        <button onClick={()=>chain().toggleOrderedList().run()}>Numbers</button>
      </>}
      {tab==='Insert'&&<>
        <button onClick={()=>image.current?.click()}><ImagePlus/>Image</button>
        <input type="file" hidden ref={image} accept="image/png,image/jpeg,image/webp" onChange={e=>{
          const file=e.target.files?.[0]
          e.target.value=''
          if(!file)return
          const reader=new FileReader()
          reader.onload=()=>{if(!editor.isDestroyed)chain().setImage({src:String(reader.result),alt:file.name}).run()}
          reader.onerror=()=>alert('Could not load the image.')
          reader.readAsDataURL(file)
        }}/>
        <button onClick={()=>chain().insertTable({rows:3,cols:3,withHeaderRow:true}).run()}><Table2/>Table</button>
        {editor.isActive('table')&&<>
          <button onClick={()=>chain().addRowAfter().run()}>+ Row</button>
          <button onClick={()=>chain().addColumnAfter().run()}>+ Column</button>
        </>}
        <button onClick={()=>chain().setPageBreak().run()}>Page break</button>
      </>}
      {tab==='Layout'&&<>
        {['left','center','right'].map((align,i)=><button key={align} aria-label={align} onClick={()=>chain().setTextAlign(align).run()}>{[<AlignLeft/>,<AlignCenter/>,<AlignRight/>][i]}</button>)}
        <button onClick={()=>chain().setTextAlign('justify').run()}>Justify</button>
        <button onClick={()=>chain().toggleBlockquote().run()}>Quote</button>
      </>}
      {tab==='Academic'&&<AcademicBar editor={editor}/>}
    </div>
    <nav>{['Home','Insert','Layout','Academic'].map(label=><button key={label} aria-pressed={tab===label} onClick={()=>setTab(label)}>{label}</button>)}</nav>
  </>
}

createRoot(document.getElementById('root')!).render(<Workspace/>)
