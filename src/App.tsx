import { singleSave } from './closing'
import { SettingsPanel, type Panel } from './SettingsPanel'
import { shortcut, type Action } from './preferences'
import { AcademicBar } from './AcademicBar'
import { portableDocument } from './academic'
import { QuickAccess } from './QuickAccess'
import { StartScreen } from './StartScreen'
import { newDocument } from './templates'
import { PageNavigator } from './PageNavigator'
import { ObjectTools, TablePicker } from './Objects'
import { findRanges } from './search'
import { Spacing, ParagraphTools, NumberField, Styles, Painter, SelectionTools, Ruler } from './Formatting'
import { generateHTML, type Editor, type JSONContent } from '@tiptap/core'
import type { TabProps } from './DocumentTabs'
import { edges, pageMargins, type Edge, defaults, readDocument, serialize, sheetLabel, type DocumentData, type Layout } from './document'
import { usePagination } from './Pagination'
import { PAGE_GAP } from './pageFlow'
import { Undo2, Redo2, Eraser, Bold, Italic, UnderlineIcon, Strikethrough, SubscriptIcon, SuperscriptIcon, Code, AlignLeft, AlignCenter, AlignRight, List, ListOrdered, TextQuote, SquareCode, PanelLeft, MessageSquare, ChevronUp, ChevronDown, X, FolderOpen, Printer, Save, ImageIcon, Link2, FileDown, AlignJustify, Plus, Minus, Highlighter, Baseline } from 'lucide-react'
import { useEditor, EditorContent } from '@tiptap/react'
import { editorExtensions } from './editorSchema'
import { useEffect, useState, useRef, useMemo, useLayoutEffect, useEffectEvent, type CSSProperties, type ReactNode } from 'react'
import { CommentsSidebar, type Comment } from './CommentsSidebar'
import { TrackChangesPanel } from './TrackChangesPanel'
import { TitleBar } from './TitleBar'
import { RibbonTabs, RibbonGroup, type RibbonTab } from './Ribbon'
import './App.css'
import './Workspace.css'
import './Phase2.css'
import './Academic.css'
import './Refinement.css'

const FONT_FAMILIES = ['Segoe UI', 'Nirmala UI', 'Iskoola Pota', 'Latha', 'Arial', 'Times New Roman', 'Calibri', 'Georgia', 'Courier New', 'Verdana']
function points(value?:string){
  return value ? String(parseFloat(value)*(value.endsWith('px')?0.75:1)) : ''
}
const FONT_SIZES = [8,9,10,11,12,13, 14, 16, 18, 20, 24, 28, 32, 40, 48, 72]
const SIZES: Record<string, { w: number; h: number }> = {
  A4: { w: 794, h: 1123 },
  Letter: { w: 816, h: 1056 },
  Legal: { w: 816, h: 1344 },
}

declare module '@tiptap/core' {
  interface Commands<ReturnType> {
    trackChanges: { setTrackChangesMode: (mode: TrackMode) => ReturnType }
  }
}

type TrackMode = 'edit' | 'suggest' | 'view'

function ToolbarButton({ onClick, active, children, title }: {
  onClick: () => void
  active?: boolean
  children: ReactNode
  title: string
}) {
  return (
    <button
      type="button"
      title={title}
      aria-label={title}
      aria-pressed={active}
      onClick={onClick}
      className={active ? 'toolbar-btn active' : 'toolbar-btn'}
    >
      {children}
    </button>
  )
}

function FindReplaceBar({ editor, showReplace, onClose }: {
  editor: Editor
  showReplace: boolean
  onClose: () => void
}) {
  const [findText, setFindText] = useState('')
  const [replaceText, setReplaceText] = useState('')
  const [sensitive,setSensitive]=useState(false)
  const [whole,setWhole]=useState(false)
  const [cursor,setCursor]=useState({index:0,query:'',doc:editor.state.doc,whole,sensitive})
  const currentIndex=cursor.query===findText && cursor.doc===editor.state.doc && cursor.whole===whole && cursor.sensitive===sensitive?cursor.index:0
  const doc=editor.state.doc
  const matches=useMemo(()=>findRanges(doc,findText,sensitive,whole),[doc,findText,sensitive,whole])
  useEffect(()=>{
    if(matches.length) editor.chain().setTextSelection(matches[0]).scrollIntoView().run()
  },[matches,editor])
  function move(step:number){
    if(!matches.length)return
    const next=(currentIndex+step+matches.length)%matches.length
    setCursor({index:next,query:findText,doc,whole,sensitive})
    editor.chain().setTextSelection(matches[next]).scrollIntoView().run()
  }
  function replace(all:boolean){
    if(!matches.length || !editor.isEditable)return
    const tr=editor.state.tr
    for(const match of all?[...matches].reverse():[matches[currentIndex]??matches[0]]){
      tr.insertText(replaceText,match.from,match.to)
    }
    editor.view.dispatch(tr)
  }
  return (
    <div className="find-bar">
      <input
        autoFocus
        type="text"
        placeholder="Find"
        value={findText}
        onChange={(e) => setFindText(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') { e.preventDefault(); move(e.shiftKey?-1:1) }
          if (e.key === 'Escape') onClose()
        }}
      />
      {showReplace && (
        <input
          type="text"
          placeholder="Replace with"
          value={replaceText}
          onChange={(e) => setReplaceText(e.target.value)}
        />
      )}
      <button aria-pressed={sensitive} onClick={()=>setSensitive(!sensitive)}>Match case</button>
      <button aria-pressed={whole} onClick={()=>setWhole(!whole)}>Whole word</button>
      <span className="find-count">
        {findText ? (matches.length === 0 ? 'No matches' : (currentIndex + 1) + ' / ' + matches.length) : ''}
      </span>
      <button onClick={()=>move(-1)} title="Previous match"><ChevronUp size={15}/></button>
      <button onClick={()=>move(1)} title="Next match"><ChevronDown size={15}/></button>
      {showReplace && <button onClick={()=>replace(false)}>Replace</button>}
      {showReplace && <button onClick={()=>replace(true)}>Replace all</button>}
      <button onClick={onClose} title="Close"><X size={15}/></button>
    </div>
  )
}

function countCharacters(text:string){
  let count=0
  for(let i=0;i<text.length;i++,count++)if((text.codePointAt(i)??0)>0xffff)i++
  return count
}
export function DocumentEditor({register,closing,prefs,changePrefs,rulers,setRulers,collapsed,fold,quick,setQuick,start,setStart,tab,active,strip,add,update,close,dark,setDark}:TabProps) {
  const [findMode, setFindMode] = useState<null | 'find' | 'replace'>(null)

  const [panel,setPanel]=useState<Panel|null>(null)
  const [focus,setFocus]=useState(false)
  const keys=prefs.shortcuts
  const showSettings=()=>setPanel('appearance')
  useEffect(()=>{
    if(!focus || !active || start)return
    const api=window.electron
    if(!api)return
    void api.fullscreen(true).catch(()=>setFocus(false))
    return ()=>{void api.fullscreen(false)}
  },[focus,active,start])
  const [preview,setPreview]=useState(false)
  const [spell,setSpell]=useState(true)
  const [fonts,setFonts]=useState(FONT_FAMILIES)
  const scroll=useRef<HTMLDivElement>(null)
  async function loadFonts(){
    try {
      const list=await (window as Window & {queryLocalFonts?:()=>Promise<{family:string}[]>}).queryLocalFonts?.()
      if(!list?.length)throw Error()
      setFonts([...new Set([...FONT_FAMILIES,...list.map(f=>f.family)])].sort())
    }catch {alert('Local fonts unavailable. The standard font list is still available.')}
  }
  const [zoom, setZoom] = useState(100)
  const dialog = useRef<HTMLDialogElement>(null)
  const [entry, setEntry] = useState<{ label: string; submit: (value: string) => void } | null>(null)
  const {title:name,dirty}=tab
  const [reviewOpen, setReviewOpen] = useState(false)
  const [thumbnails,setThumbnails]=useState(false)
  const [tocOpen, setTocOpen] = useState(false)
  const [layout,setLayout]=useState(tab.layout)
  const {header,footer,pageSize,orientation,margin}=layout
  const changeLayout=(patch:Partial<Layout>)=>setLayout(old=>({...old,...patch}))
  const [recent, setRecent] = useState<string[]>([])
  const [exportMenuOpen, setExportMenuOpen] = useState(false)
  const [statusMessage, setStatusMessage] = useState('')

  const [comments, setComments] = useState<Comment[]>(tab.comments)
  const [activeCommentId, setActiveCommentId] = useState<string | null>(null)
  const [trackMode, setTrackMode] = useState<TrackMode>('edit')

  const [requestedTab, setRibbonTab] = useState<RibbonTab>('home')
  const ribbonTab=prefs.hidden.some(id=>id===requestedTab)?'home':requestedTab

  const extensions=useMemo(()=>editorExtensions(setActiveCommentId),[])
  const editor = useEditor({
    extensions,
    content:tab.content,
    autofocus: false,
    editorProps:{attributes:{spellcheck:String(spell),role:'textbox','aria-label':'Document body','aria-multiline':'true'}}
  })

  const dirtyRef=useRef(tab.dirty)
  const revision=useRef(0)
  const timer=useRef<ReturnType<typeof setTimeout> | null>(null)
  const [saves]=useState(singleSave)
  const [retry,setRetry]=useState(0)
  const token=useRef(tab.token)
  const disposed=useRef(false)
  const [recoveryError,setRecoveryError]=useState('')
  const latest=useRef({layout,comments,name})
  useLayoutEffect(()=>{latest.current={layout,comments,name}},[layout,comments,name])
  function snapshot(){
    const data=latest.current
    return serialize(editor!.getJSON(),data.layout,data.comments,data.name)
  }
  const [savedAt,setSavedAt]=useState('')
  const backup=useEffectEvent((automatic=false)=>{
    if(timer.current) clearTimeout(timer.current)
    timer.current=null
    if(disposed.current || (tab.recovered && !revision.current) || !dirtyRef.current || !window.electron || !editor || editor.isDestroyed) return
    void window.electron.writeAutosave(tab.id,snapshot()).then(()=>{
      setRecoveryError('')
      setSavedAt(new Date().toLocaleTimeString())
      if(automatic && prefs.autoSave && token.current && tab.path?.toLowerCase().endsWith('.myeditor') && !closing.current && !saves.pending() && dirtyRef.current && !editor.isDestroyed) void handleSave(false,true)
      if(tab.id==='previous-session') localStorage.setItem('legacy-copy-migrated','1')
    }).catch(()=>setRecoveryError('Recovery failed. Save a copy now.'))
  })
  const changed=useEffectEvent(()=>{
    revision.current++
    if(!dirtyRef.current) update({dirty:true})
    dirtyRef.current=true
    if(!timer.current) timer.current=setTimeout(()=>backup(true),prefs.interval)
  })
  useEffect(()=>{
    if(!editor || !dirtyRef.current)return
    if(timer.current)clearTimeout(timer.current)
    timer.current=setTimeout(()=>backup(true),prefs.interval)
    return ()=>{if(timer.current)clearTimeout(timer.current);timer.current=null}
  },[editor,prefs.interval,prefs.autoSave,retry])
  const previous=useRef({layout,comments})
  useLayoutEffect(()=>{
    if(previous.current.layout!==layout || previous.current.comments!==comments) changed()
    previous.current={layout,comments}
  },[layout,comments])
  useEffect(()=>{
    if(!editor) return
    editor.on('update',changed)
    if(dirtyRef.current && !tab.recovered) backup()
    const before=(e:BeforeUnloadEvent)=>{
      if(dirtyRef.current){backup();e.preventDefault();e.returnValue=''}
    }
    window.addEventListener('beforeunload',before)
    return ()=>{
      editor.off('update',changed)
      if(timer.current) clearTimeout(timer.current)
      timer.current=null
      window.removeEventListener('beforeunload',before)
    }
  },[editor,tab.id,tab.recovered])
  useEffect(()=>{
    if(active && (start || ribbonTab==='file')) window.electron?.recentFiles().then(setRecent).catch(()=>alert('Cannot load recent documents.'))
  },[active,ribbonTab,start])
  useEffect(()=>{
    if(!active || !editor || start) return
    const handler=(e:KeyboardEvent)=>{
      if(closing.current || e.isComposing)return
      if(e.key==='Escape'&&!document.querySelector('dialog[open]')){setFocus(false);setPreview(false);setFindMode(null)}
      if(document.querySelector('dialog[open]')) return
      const id=shortcut(e,prefs)
      if(!id)return
      e.preventDefault()
      e.stopPropagation()
      if(e.repeat)return
      const actions:Record<Action,()=>void>={
        new:()=>add(),close,save:()=>void handleSave(),saveAs:()=>void handleSave(true),open:()=>void handleOpen(),
        find:()=>setFindMode('find'),replace:()=>setFindMode('replace'),print:()=>void printDocument(),
        focus:()=>{setPreview(false);setFocus(v=>!v)},fold:()=>fold(!collapsed),settings:showSettings,
        history:()=>setPanel('history'),pdf:()=>void handleExportPdf()
      }
      actions[id]()
    }
    window.addEventListener('keydown',handler,true)
    return ()=>window.removeEventListener('keydown',handler,true)
  })
  useEffect(()=>{
    if(editor){
      editor.setEditable(!preview && trackMode!=='view',false)
    }
  },[preview,trackMode,editor,spell])
  const dims = SIZES[pageSize] || {w:Math.round(layout.customWidth*96/25.4),h:Math.round(layout.customHeight*96/25.4)}
  const pageW = orientation === 'landscape' ? dims.h : dims.w
  const pageH = orientation === 'landscape' ? dims.w : dims.h
  const margins=pageMargins(layout)
  const {left,right,top,bottom}=margins
  const bodyHeight=pageH-top-bottom
  const changeMargin=(side:Edge,n:number)=>changeLayout({...margins,margin:'Custom',[side]:n})
  const {count:pages,footnotes,sections}=usePagination(active?editor:null,pageW-left-right,pageH,top,bottom,zoom,layout)

  const currentDoc=active?editor?.state.doc:undefined
  const {wordCount,charCount,headings}=useMemo(()=>{
    const headings: {level:number;text:string;pos:number}[]=[]
    const text=currentDoc?.textBetween(0,currentDoc.content.size,'\n',node=>node.attrs.label||node.attrs.text||'\n')||''
    currentDoc?.descendants((node,pos)=>{
      if(node.type.name==='heading') headings.push({level:node.attrs.level,text:(node.attrs.chapterLabel||'')+node.textContent,pos})
      return !node.isTextblock
    })
    return {headings,wordCount:text.trim()?text.trim().split(/\s+/).length:0,charCount:countCharacters(text)}
  },[currentDoc])
  const position=useRef([0,0])
  useLayoutEffect(()=>{
    const el=scroll.current
    if(!active||!el)return
    el.scrollTo(position.current[0],position.current[1])
    return ()=>{position.current=[el.scrollLeft,el.scrollTop]}
  },[active,editor])
  useLayoutEffect(()=>{
    if(!editor)return
    return register(tab.id,{
      name,dirty:()=>dirtyRef.current,revision:()=>revision.current,
      pending:saves.pending,save:()=>handleSave(false,false,true),
      finish:async()=>{
        disposed.current=true
        if(timer.current)clearTimeout(timer.current)
        timer.current=null
        try{
          await window.electron?.clearAutosave(tab.id)
          if(tab.id==='previous-session')localStorage.setItem('legacy-copy-migrated','1')
        }finally{disposed.current=false}
      },
      release:()=>{
        disposed.current=true
        if(token.current)void window.electron?.releaseFile(token.current).catch(()=>{})
      },
    })
  })
  if(!active)return null
  if (!editor) return <div className="loading">Loading editor...</div>

  const chain = () => editor.chain().focus()

  function flash(msg: string) {
    setStatusMessage(msg)
    setTimeout(() => setStatusMessage(''), 2500)
  }

  const handleTrackMode = (mode: TrackMode) => {
    setTrackMode(mode)
    editor.commands.setTrackChangesMode(mode)
    setReviewOpen(true)
  }

  const handleAddComment = () => {
    const { from, to } = editor.state.selection
    if (from === to) {
      alert('Select some text first.')
      return
    }
    setEntry({ label: 'Add comment', submit: addComment })
    dialog.current?.showModal()
  }

  const addComment = (commentText: string) => {
    if (!commentText) return
    const id = 'c-' + Date.now()
    editor.chain().focus().setComment(id).run()
    const newComment: Comment = {
      id,
      text: commentText,
      author: 'You',
      createdAt: new Date().toISOString(),
    }
    setComments(prev => [...prev, newComment])
    setReviewOpen(true)
    setActiveCommentId(id)
  }

  function handleSave(as=false,automatic=false,fromClose=false) {
    if((closing.current && !fromClose)||disposed.current)return Promise.resolve(false)
    return saves.run(()=>performSave(as,automatic))
  }
  async function performSave(as:boolean,automatic:boolean) {
    const api=window.electron
    if(!api){alert('Save requires the desktop app.');return false}
    const start=revision.current
    try {
      const result=await api.saveFile(snapshot(),as?undefined:token.current,{versions:prefs.versions,backup:prefs.backup})
      if(!result.saved || !result.filePath || !result.token) return false
      const oldToken=token.current
      token.current=result.token
      const clean=start===revision.current
      update({title:result.filePath.split(/[\\/]/).pop()!,path:result.filePath,token:result.token,dirty:!clean})
      if(as && oldToken) void api.releaseFile(oldToken).catch(()=>setRecoveryError('Could not release the previous file.'))
      if(clean){
        dirtyRef.current=false
        if(timer.current) clearTimeout(timer.current)
        timer.current=null
        await api.clearAutosave(tab.id)
        setRecoveryError('')
      }
      if(!automatic) setRecent(await api.recentFiles().catch(()=>[]))
      flash(clean?(automatic?'Autosaved':'Saved'):'Saved earlier edits. New changes pending.')
      if(!clean && !timer.current)setRetry(n=>n+1)
      return clean && !dirtyRef.current
    } catch(error) {
      if(automatic)setRecoveryError('Automatic save failed. Use Save As to keep your edits. '+String(error))
      else alert('Save or recovery cleanup failed. '+error)
      return false
    }
  }

  function restore(content:string,title:string){
    if(!editor || closing.current)return
    const data=readDocument(content)
    editor.schema.nodeFromJSON(data.content as JSONContent).check()
    setPanel(null)
    add({...data,title,id:crypto.randomUUID(),dirty:true})
  }
  async function handleOpen(recentPath?:string){
    if(!editor) return
    const api=window.electron
    if(!api){alert('Open requires the desktop app.');return}
    let unusedToken:string|undefined
    try{
      const file=await api.openFile(recentPath)
      if(!file.opened) return
      if(closing.current){if(file.token)await api.releaseFile(file.token);return}
      unusedToken=file.token
      let data:DocumentData
      if(file.kind==='text'){
        const content=file.content.split(/\r?\n/).map(text=>text?{type:'paragraph',content:[{type:'text',text}]}:{type:'paragraph'})
        data={content:{type:'doc',content},layout:defaults,comments:[]}
      }else if(file.kind==='html'){
        const template=document.createElement('template')
        template.innerHTML=file.content
        template.content.querySelectorAll('script,iframe,style,object,embed,link,base').forEach(el=>el.remove())
        template.content.querySelectorAll('img').forEach(img=>{
          if(!/^data:image\/(png|jpeg|gif|webp);base64,/i.test(img.src)) img.remove()
        })
        template.content.querySelectorAll('a').forEach(a=>{
          if(!/^(https?:|mailto:|#)/i.test(a.getAttribute('href')||'')) a.removeAttribute('href')
        })
        data={content:template.innerHTML,layout:{...defaults,...file.layout},comments:[]}
      }else{
        try{
          data=readDocument(file.content)
          editor.schema.nodeFromJSON(data.content as JSONContent).check()
        }catch(error){
          if(!file.token)throw error
          const copy=await api.backupCopy(file.token)
          if(!copy)throw error
          if(confirm('The original could not be opened. Open its .bak backup as a separate copy?')){
            restore(copy,'Backup of '+file.filePath.split(/[\\/]/).pop())
          }
          await api.releaseFile(file.token)
          return
        }
      }
      if(file.warning) alert(file.warning)
      add({...data,id:crypto.randomUUID(),title:file.filePath.split(/[\\/]/).pop()!,path:file.filePath,token:file.token,dirty:!file.token})
    }catch(error){if(unusedToken)void api.releaseFile(unusedToken);alert('Could not open that document. '+error)}
  }

  const handleExportDocx=async ()=>{
    try{
      if(!window.electron) throw Error('Use the desktop app.')
      const result=await window.electron.exportDocx(portableDocument(editor.getJSON()),layout,prefs.backup)
      if(result.saved) flash('Word copy saved. Check formatting and images before sharing.')
    }catch(error){alert('DOCX export failed. '+error)}
  }
  async function readyForPrint(){
    await document.fonts.ready
    const pictures=scroll.current?.querySelectorAll('img')??[]
    await Promise.all(Array.from(pictures,img=>img.decode()))
    await new Promise<void>(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done())))
    return !!scroll.current?.offsetWidth
  }
  async function printDocument(){
    try{if(await readyForPrint())window.print()}
    catch{alert('An image could not be loaded. Check the document before printing.')}
  }
  async function handleExportPdf() {
    if (!window.electron?.exportPdf) { alert('PDF export works only in the desktop app'); return }
    try{if(!await readyForPrint())return}
    catch{alert('Check missing images before exporting.');return}
    const result = await window.electron.exportPdf(prefs.backup).catch(error=>{alert('PDF export failed. '+error);return null})
    if(!result)return
    if (result.saved) flash('Exported PDF' + (result.filePath ? ' to ' + result.filePath : ''))
  }

  const handleExportText = async (ext: 'html' | 'md' | 'txt') => {
    if (!window.electron?.exportText) { alert('Export works only in the desktop app'); return }
    let content = ''
    const portable=portableDocument(editor.getJSON())
    if (ext === 'html') content = generateHTML(portable,editor.extensionManager.extensions)
    else if (ext === 'md') {
      try {
        content = await window.electron.markdown(portable)
      } catch { alert('Markdown export failed'); return }
    } else {
      const copy=editor.schema.nodeFromJSON(portable)
      content=copy.textBetween(0,copy.content.size,'\n')
    }
    const result = await window.electron.exportText(content, ext,prefs.backup).catch(error=>{alert('Export failed. '+error);return null})
    if(!result)return
    if (result.saved) flash('Exported ' + ext.toUpperCase() + (result.filePath ? ' to ' + result.filePath : ''))
  }

  const handleInsertImage = async () => {
    if (!window.electron?.pickImage) { alert('Images work only in the desktop app'); return }
    const result = await window.electron.pickImage().catch(error=>{alert('Cannot open image. '+error);return null})
    if(!result)return
    if (result.picked && result.dataUrl) {
      chain().setImage({ src: result.dataUrl }).run()
    }
  }

  const handleLink = () => {
    setEntry({ label: 'URL or #bookmark (leave blank to remove link)', submit: applyLink })
    dialog.current?.showModal()
  }

  const applyLink = (url: string) => {
    if (url === '') { chain().unsetLink().run(); return }
    if (url.startsWith('#')) {
      const name = url.slice(1)
      let found = -1
      editor.state.doc.descendants((node, pos) => {
        if (found >= 0) return false
        if (node.type.name === 'bookmark' && node.attrs.name === name) {
          found = pos
          return false
        }
        return true
      })
      if (found >= 0) {
        editor.chain().focus().setTextSelection(found).scrollIntoView().run()
      } else {
        alert('Bookmark not found: ' + name)
      }
      return
    }
    chain().setLink({ href: url }).run()
  }

  const handleBookmark = () => {
    setEntry({ label: 'Bookmark name', submit: value => {
      if (value) chain().setBookmark(value).run()
    } })
    dialog.current?.showModal()
  }


  function pageText(index:number,field:'header'|'footer'){
    const pos=sections[index]
    const doc=editor!.state.doc
    const section=pos==null||pos>=doc.content.size?null:doc.nodeAt(pos)?.attrs.section
    return section?.[field]??layout[field]
  }
  function editPage(index:number,field:'header'|'footer',value:string){
    if(!editor?.isEditable)return
    const pos=sections[index]
    if(pos==null){changeLayout({[field]:value});return}
    const {doc,tr}=editor.state
    if(pos>=doc.content.size)return
    const section=doc.nodeAt(pos)?.attrs.section
    if(section)editor.view.dispatch(tr.setNodeAttribute(pos,'section',{...section,[field]:value}))
  }
  function insertSection(){
    const {doc,selection}=editor!.state
    let section={header,footer}
    doc.forEach((node,pos)=>{if(pos<selection.from&&node.attrs.section)section=node.attrs.section})
    chain().setPageBreak({...section}).run()
  }
  const handleClearFormatting = () => {
    chain().clearNodes().resetAttributes('paragraph',['lineHeight','before','after','indent','first','textAlign','namedStyle','widow']).run()
    for(const mark of ['bold','italic','underline','strike','textStyle','highlight','code','subscript','superscript']) chain().unsetMark(mark).run()
  }

  const handleToggleDark = () => {
    const next = !dark
    setDark(next)
    localStorage.setItem('my-editor-dark', next ? '1' : '0')
  }



  return (
    <>
    {active && panel && <SettingsPanel page={panel} prefs={prefs} change={changePrefs} dark={dark}
      toggle={handleToggleDark} close={()=>setPanel(null)} name={name} token={tab.token} restore={restore}/>}
    {start && <StartScreen prefs={prefs} settings={showSettings} dark={dark} toggleTheme={handleToggleDark} recent={recent}
      back={start==='return'?()=>setStart(null):undefined}
      open={handleOpen} create={index=>add(newDocument(index))}/>}
    <div className={'app'+(start?' behind-start':'')+(collapsed?' folded':'')+(dark?' dark':'')+(focus?' focus-mode':'')+(preview?' preview':'')}>
      {active && <style>{'@page { size: '+pageW+'px '+pageH+'px; margin:0 }'}</style>}
      {(preview||focus) && <div className="mode-strip">{preview?'Print preview':'Focus mode'}
        {preview && <button onClick={()=>void printDocument()}>Print</button>}
        <button onClick={()=>{setPreview(false);setFocus(false)}}>Exit (Esc)</button>
      </div>}
      <dialog ref={dialog} className="entry-dialog" onClose={() => setEntry(null)}>
        <form onSubmit={event => {
          event.preventDefault()
          const value = String(new FormData(event.currentTarget).get('value') || '').trim()
          dialog.current?.close()
          entry?.submit(value)
        }}>
          <label>{entry?.label}<input key={entry?.label} autoFocus name="value" autoComplete="off" /></label>
          <button type="button" onClick={() => dialog.current?.close()}>Cancel</button>
          <button className="save-btn" type="submit">Apply</button>
        </form>
      </dialog>
      <TitleBar onSettings={showSettings} settingsKey={keys.settings} saveKey={keys.save} findKey={keys.find} onStart={()=>setStart('return')} name={name} dark={dark} onToggleDark={handleToggleDark} onSave={()=>handleSave()} onOpenSearch={() => setFindMode('find')} />
      <div className="tab-row">
        {strip}
        {active && !start && <QuickAccess keys={{...keys,undo:'Ctrl+Z',redo:'Ctrl+Y'}} selected={quick} change={setQuick} actions={{
          new:()=>add(),open:()=>void handleOpen(),undo:()=>chain().undo().run(),
          redo:()=>chain().redo().run(),print:()=>void printDocument(),pdf:()=>void handleExportPdf(),focus:()=>{setPreview(false);setFocus(true)},
        }}/>}
      </div>
      {active && !start && !preview && !focus && trackMode!=='view' && <SelectionTools editor={editor}/>}
      {recoveryError && <div role="alert">{recoveryError}</div>}
      <RibbonTabs prefs={prefs} active={ribbonTab} onChange={tab => {
        if(collapsed) fold(false)
        setRibbonTab(tab)
        setExportMenuOpen(false)
      }}>
        <button className="panel-toggle" aria-pressed={tocOpen} onClick={() => {setThumbnails(false);setTocOpen(v => !v)}}><PanelLeft size={15}/> Outline</button>
        <button className="panel-toggle" aria-pressed={reviewOpen} onClick={() => setReviewOpen(v => !v)}><MessageSquare size={15}/> Comments {comments.length || ''}</button>
        <button className="panel-toggle" title="Pages" aria-pressed={thumbnails} onClick={()=>{setThumbnails(!thumbnails);setTocOpen(false)}}>Pages</button>
        <button className="fold-button" title={(collapsed?'Expand':'Collapse')+' ribbon ('+keys.fold+')'} aria-expanded={!collapsed}
          onClick={()=>fold(!collapsed)}>{collapsed?<ChevronDown size={16}/>:<ChevronUp size={16}/>}</button>
      </RibbonTabs>

      {ribbonTab === 'file' && (
        <div className="toolbar">
          <button onClick={()=>setStart('return')}>Templates</button>
          <button title={'History & recovery ('+keys.history+')'} onClick={()=>setPanel('history')}>History &amp; recovery</button>
          <ToolbarButton title={'New ('+keys.new+')'} onClick={()=>add()}>New</ToolbarButton>
          <ToolbarButton title={'Save As ('+keys.saveAs+')'} onClick={()=>handleSave(true)}>Save as</ToolbarButton>
          <ToolbarButton title={'Save ('+keys.save+')'} onClick={()=>handleSave()}><Save size={16}/> Save</ToolbarButton>
          <ToolbarButton title={'Open ('+keys.open+')'} onClick={()=>handleOpen()}><FolderOpen size={16}/> Open</ToolbarButton>
          <button onClick={()=>setPreview(true)}>Print preview</button>
          <button onClick={()=>setPanel('about')}>About RaveLeaf Write</button>
          <ToolbarButton title={'Print ('+keys.print+')'} onClick={()=>void printDocument()}><Printer size={16}/> Print</ToolbarButton>
          <span className="divider" />
          <RibbonGroup label="Export">
            <ToolbarButton title="Export DOCX" onClick={handleExportDocx}><FileDown size={16}/> DOCX</ToolbarButton>
            <ToolbarButton title={'Export PDF ('+keys.pdf+')'} onClick={handleExportPdf}><FileDown size={16}/> PDF</ToolbarButton>
            <div className="dropdown">
              <ToolbarButton title="Export as HTML, Markdown, or plain text" onClick={() => setExportMenuOpen(v => !v)}>More <ChevronDown size={14}/></ToolbarButton>
              {exportMenuOpen && (
                <div className="dropdown-menu">
                  <button onClick={() => { setExportMenuOpen(false); handleExportText('html') }}>HTML</button>
                  <button onClick={() => { setExportMenuOpen(false); handleExportText('md') }}>Markdown</button>
                  <button onClick={() => { setExportMenuOpen(false); handleExportText('txt') }}>Plain text</button>
                </div>
              )}
            </div>
          </RibbonGroup>
      <div className="settings-bar">
        <label>
          Recent
          <select value="" onChange={e=>void handleOpen(e.target.value)}>
            <option value="">— pick a file —</option>
            {recent.map(p => <option key={p} value={p}>{p.split('\\').pop()}</option>)}
          </select>
        </label>
      </div>
        </div>
      )}

      {ribbonTab === 'home' && (
        <div className="toolbar">
          <ToolbarButton title="Undo (Ctrl+Z)" onClick={() => chain().undo().run()}><Undo2 size={17}/></ToolbarButton>
          <ToolbarButton title="Redo (Ctrl+Y)" onClick={() => chain().redo().run()}><Redo2 size={17}/></ToolbarButton>
          <span className="divider" />
          <select
            className="toolbar-select"
            title="Font family"
            value={editor.getAttributes('textStyle').fontFamily || ''}
            onChange={(e) => {
              if (e.target.value === '') chain().unsetFontFamily().run()
              else chain().setFontFamily(e.target.value).run()
            }}
          >
            <option value="">Calibri</option>
            {fonts.map(f => <option key={f} value={f}>{f}</option>)}
          </select>
          <select
            className="toolbar-select"
            title="Font size (pt)"
            value={points(editor.getAttributes('textStyle').fontSize)}
            onChange={(e) => {
              if (e.target.value === '') chain().unsetFontSize().run()
              else chain().setFontSize(e.target.value + 'pt').run()
            }}
          >
            <option value="">11 pt</option>
            {FONT_SIZES.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
          <label className="swatch"><Baseline size={16}/>
          <input
            type="color"
            title="Text color"
            className="color-input"
            value={editor.getAttributes('textStyle').color || '#111827'}
            onChange={(e) => chain().setColor(e.target.value).run()}
          />
          </label>
          <label className="swatch"><Highlighter size={16}/>
          <input
            type="color"
            title="Highlight color"
            className="color-input"
            value={editor.getAttributes('highlight').color || '#ffff00'}
            onChange={(e) => chain().setHighlight({ color: e.target.value }).run()}
          />
          </label>
          <ToolbarButton title="Clear formatting" onClick={handleClearFormatting}><Eraser size={17}/></ToolbarButton>
          <span className="divider" />
          <select title="Paragraph style" value={editor.getAttributes('heading').level || 0}
            onChange={e => {
              const level = Number(e.target.value) as 0 | 1 | 2 | 3
              if (level) chain().setHeading({ level }).run()
              else chain().setParagraph().run()
            }}>
            <option value="0">Normal text</option>
            {[1, 2, 3].map(n => <option key={n} value={n}>Heading {n}</option>)}
          </select>
          <span className="divider" />
          <ToolbarButton title="Bold (Ctrl+B)" active={editor.isActive('bold')} onClick={() => chain().toggleBold().run()}><Bold size={17}/></ToolbarButton>
          <ToolbarButton title="Italic (Ctrl+I)" active={editor.isActive('italic')} onClick={() => chain().toggleItalic().run()}><Italic size={17}/></ToolbarButton>
          <ToolbarButton title="Underline (Ctrl+U)" active={editor.isActive('underline')} onClick={() => chain().toggleUnderline().run()}><UnderlineIcon size={17}/></ToolbarButton>
          <ToolbarButton title="Strike" active={editor.isActive('strike')} onClick={() => chain().toggleStrike().run()}><Strikethrough size={17}/></ToolbarButton>
          <ToolbarButton title="Subscript" active={editor.isActive('subscript')} onClick={() => chain().toggleSubscript().run()}><SubscriptIcon size={17}/></ToolbarButton>
          <ToolbarButton title="Superscript" active={editor.isActive('superscript')} onClick={() => chain().toggleSuperscript().run()}><SuperscriptIcon size={17}/></ToolbarButton>
          <ToolbarButton title="Inline code" active={editor.isActive('code')} onClick={() => chain().toggleCode().run()}><Code size={17}/></ToolbarButton>
          <span className="divider" />
          <ToolbarButton title="Align left" active={editor.isActive({ textAlign: 'left' })} onClick={() => chain().setTextAlign('left').run()}><AlignLeft size={17}/></ToolbarButton>
          <ToolbarButton title="Align center" active={editor.isActive({ textAlign: 'center' })} onClick={() => chain().setTextAlign('center').run()}><AlignCenter size={17}/></ToolbarButton>
          <ToolbarButton title="Justify (Ctrl+J)" active={editor.isActive({textAlign:'justify'})} onClick={()=>chain().setTextAlign('justify').run()}><AlignJustify size={17}/></ToolbarButton>
          <ToolbarButton title="Align right" active={editor.isActive({ textAlign: 'right' })} onClick={() => chain().setTextAlign('right').run()}><AlignRight size={17}/></ToolbarButton>
          <span className="divider" />
          <Spacing editor={editor} compact/>
          <ToolbarButton title="Bullet list" active={editor.isActive('bulletList')} onClick={() => chain().toggleBulletList().run()}><List size={17}/></ToolbarButton>
          <ToolbarButton title="Numbered list" active={editor.isActive('orderedList')} onClick={() => chain().toggleOrderedList().run()}><ListOrdered size={17}/></ToolbarButton>
          <ToolbarButton title="Quote" active={editor.isActive('blockquote')} onClick={() => chain().toggleBlockquote().run()}><TextQuote size={17}/></ToolbarButton>
          <ToolbarButton title="Code block" active={editor.isActive('codeBlock')} onClick={() => chain().toggleCodeBlock().run()}><SquareCode size={17}/></ToolbarButton>

        </div>
      )}

      {ribbonTab==='format' && <div className="toolbar">
        <Styles editor={editor}/>
        <Painter editor={editor}/>
        <ParagraphTools editor={editor} layout={layout} change={changeLayout}/>
        <button onClick={loadFonts}>Load system fonts</button>
      </div>}
      {ribbonTab === 'insert' && (
        <div className="toolbar">
          <RibbonGroup label="Media">
            <ToolbarButton title="Insert image" onClick={handleInsertImage}><ImageIcon size={16}/> Image</ToolbarButton>
            <ToolbarButton title="Insert link" onClick={handleLink}><Link2 size={16}/> Link</ToolbarButton>
            <TablePicker editor={editor}/>
          </RibbonGroup>
          <RibbonGroup label="Structure">
            <ToolbarButton title="Page break (Ctrl+Enter)" onClick={() => chain().setPageBreak().run()}>Page break</ToolbarButton>
            <ToolbarButton title="Bookmark" onClick={handleBookmark}>Bookmark</ToolbarButton>
            <ToolbarButton title="Horizontal rule" onClick={() => chain().setHorizontalRule().run()}>Divider</ToolbarButton>
            <ToolbarButton title="Table of contents" active={tocOpen} onClick={() => {setThumbnails(false);setTocOpen(v => !v)}}>Outline</ToolbarButton>
          </RibbonGroup>
        </div>
      )}

      {ribbonTab === 'layout' && (
        <div className="toolbar">
          <RibbonGroup label="Sections">
            <button disabled={editor.state.selection.$from.depth!==1 || !editor.state.selection.empty} onClick={insertSection}>Section break</button>
            <label className="inline-label">Columns
              <select title="Balance selected paragraphs into columns" value={editor.getAttributes('columns').count||1} onChange={e=>{
                const count=Number(e.target.value)
                if(count===1)chain().lift('columns').run()
                else if(editor.isActive('columns'))chain().updateAttributes('columns',{count}).run()
                else if(!chain().wrapIn('columns',{count}).run())flash('Select adjacent paragraphs or headings.')
              }}>
                <option value="1">One</option><option value="2">Two</option><option value="3">Three</option>
              </select>
            </label>
          </RibbonGroup>
          <RibbonGroup label="Page setup">
            <label className="inline-label">
              Size
              <select value={pageSize} onChange={(e) => { changeLayout({pageSize:e.target.value}) }}>
                <option value="A4">A4</option>
                <option value="Letter">Letter</option>
                <option value="Custom">Custom</option>
                <option value="Legal">Legal</option>
              </select>
            </label>
            <label className="inline-label">
              Orientation
              <select value={orientation} onChange={(e) => { changeLayout({orientation:e.target.value}) }}>
                <option value="portrait">Portrait</option>
                <option value="landscape">Landscape</option>
              </select>
            </label>
            <label className="inline-label">
              Margins
              <select value={margin} onChange={(e) => { changeLayout({margin:e.target.value}) }}>
                <option value="Normal">Normal</option>
                <option value="Narrow">Narrow</option>
                <option value="Custom">Custom</option>
                <option value="Wide">Wide</option>
              </select>
            </label>
          </RibbonGroup>
          {pageSize==='Custom' && <>
            <NumberField label="Width mm" min={120} max={600} value={layout.customWidth} change={customWidth=>changeLayout({customWidth})}/>
            <NumberField label="Height mm" min={120} max={600} value={layout.customHeight} change={customHeight=>changeLayout({customHeight})}/>
          </>}
          {edges.map(edge=><NumberField key={edge} label={edge+' (px)'} min={24} max={180}
            value={margins[edge]} change={n=>changeMargin(edge,n)}/>)}
          <button aria-pressed={rulers} onClick={()=>setRulers(!rulers)}>Rulers</button>
          <label className="inline-label">Numbers<select value={layout.numbering} onChange={e=>changeLayout({numbering:e.target.value})}>
            <option>Arabic</option><option>Roman</option><option>None</option>
          </select></label>
          <NumberField label="Roman front pages" min={0} max={999} value={layout.frontPages} change={frontPages=>changeLayout({frontPages})}/>
          <NumberField label="Start at" min={1} max={9999} value={layout.startNumber} change={startNumber=>changeLayout({startNumber})}/>
          <RibbonGroup label="Zoom">
            <ToolbarButton title="Zoom out" onClick={() => setZoom(z => Math.max(50, z - 10))}>−</ToolbarButton>
            <span className="zoom-value">{zoom}%</span>
            <ToolbarButton title="Zoom in" onClick={() => setZoom(z => Math.min(200, z + 10))}>+</ToolbarButton>
            <ToolbarButton title="Reset zoom" onClick={() => setZoom(100)}>100%</ToolbarButton>
          </RibbonGroup>
        </div>
      )}

      {ribbonTab==='academic' && <AcademicBar editor={editor}/>}
      {ribbonTab === 'review' && (
        <div className="toolbar">
          <RibbonGroup label="Comments">
            <ToolbarButton title="Add comment" onClick={handleAddComment}>Add comment</ToolbarButton>
          </RibbonGroup>
          <RibbonGroup label="Find">
            <ToolbarButton title={'Find ('+keys.find+')'} onClick={() => setFindMode('find')}>Find</ToolbarButton>
            <ToolbarButton title={'Replace ('+keys.replace+')'} onClick={() => setFindMode('replace')}>Replace</ToolbarButton>
          </RibbonGroup>
          <RibbonGroup label="Track changes">
            <ToolbarButton title="Edit mode" active={trackMode === 'edit'} onClick={() => handleTrackMode('edit')}>Edit</ToolbarButton>
            <ToolbarButton title="Suggest mode" active={trackMode === 'suggest'} onClick={() => handleTrackMode('suggest')}>Suggest</ToolbarButton>
            <ToolbarButton title="View mode" active={trackMode === 'view'} onClick={() => handleTrackMode('view')}>View</ToolbarButton>
          </RibbonGroup>
        </div>
      )}

      {ribbonTab === 'view' && (
        <div className="toolbar">
          <button title={'Fullscreen focus ('+keys.focus+')'} onClick={()=>setFocus(true)}>Fullscreen focus</button>
          <button onClick={showSettings}>Settings</button>
          <button aria-pressed={spell} onClick={()=>setSpell(!spell)}>Spell check</button>
          <RibbonGroup label="Appearance">
            <ToolbarButton title="Toggle dark mode" onClick={handleToggleDark}>{dark ? 'Light mode' : 'Dark mode'}</ToolbarButton>
          </RibbonGroup>
          <RibbonGroup label="Tools">
            <ToolbarButton title="Toggle TOC" active={tocOpen} onClick={() => {setThumbnails(false);setTocOpen(v => !v)}}>Outline</ToolbarButton>
            <ToolbarButton title="Find" onClick={() => setFindMode('find')}>Find</ToolbarButton>
          </RibbonGroup>
        </div>
      )}

      {!preview && <ObjectTools editor={editor}/>}
      {findMode && (
        <div className="find-bar-wrap">
        <FindReplaceBar
          editor={editor}
          showReplace={findMode === 'replace'}
          onClose={() => setFindMode(null)}
        />
        </div>
      )}

      <div className="workspace">
      {active && thumbnails && !start && !focus && !preview &&
        <PageNavigator editor={editor} scroll={scroll} pages={pages} width={pageW} height={pageH} zoom={zoom} close={()=>setThumbnails(false)}/>}
      {tocOpen && (
        <div className="toc-panel">
          <div className="toc-title">Table of contents</div>
          {headings.length === 0 && <div className="toc-empty">No headings yet</div>}
          {headings.map((h, i) => (
            <button
              key={i}
              className="toc-item"
              style={{ paddingLeft: 8 + (h.level - 1) * 14 }}
              onClick={() => editor.chain().focus().setTextSelection(h.pos + 1).scrollIntoView().run()}
            >
              {h.text || '(empty heading)'}
            </button>
          ))}
        </div>
      )}

        <div ref={scroll} className="page-scroll">
          <div className="paper-stack" style={{
            width: pageW, minHeight: pages * (pageH + PAGE_GAP) - PAGE_GAP,
            zoom: zoom / 100, paddingTop:top,paddingBottom:bottom,paddingLeft:left,paddingRight:right,
            '--pages':pages,'--paper-height':pageH+'px','--paper-width':pageW+'px',
            '--heading-size':layout.headingSize+'pt','--heading-color':layout.headingColor,
            '--body-height': (bodyHeight) + 'px',
          } as CSSProperties}>
            {Array.from({ length: pages }, (_, index) => (
              <div key={index} className="paper" style={{ top: 'calc('+index+' * (var(--paper-height) + var(--sheet-gap)))', height: pageH }}>
                {rulers && !preview && !focus && [false,true].map(v=><Ruler key={String(v)} vertical={v} margins={margins} length={v?pageH:pageW} change={changeMargin}/>)}
                <div className="page-header" style={{ top: top / 2 - 12, marginLeft:left,marginRight:right }}>
                  <input tabIndex={index===0?0:-1} readOnly={preview||trackMode==='view'} aria-label="Header" value={pageText(index,'header')} onChange={e => editPage(index,'header',e.target.value)} placeholder="Header" />
                </div>
                {footnotes[index]?.length>0 && <div className="footnote-box" style={{left,right,bottom}}>
                  {footnotes[index].map((note,i)=><div key={i} className="footnote-text">{note}</div>)}
                </div>}
                <div className="page-footer" style={{ bottom: bottom / 2 - 12, marginLeft:left,marginRight:right }}>
                  <input tabIndex={index===0?0:-1} readOnly={preview||trackMode==='view'} aria-label="Footer" value={pageText(index,'footer')} onChange={e => editPage(index,'footer',e.target.value)} placeholder="Footer" />
                  <span className="page-number">{sheetLabel(index,layout)}</span>
                </div>
              </div>
            ))}
            <EditorContent className="page-body" editor={editor} style={{ minHeight: bodyHeight }}
              onClick={event => {
                if (event.target === event.currentTarget) editor.commands.focus('end')
              }} />
          </div>
        </div>

        {reviewOpen && <div className="right-sidebar">
          <TrackChangesPanel editor={editor} mode={trackMode} setMode={handleTrackMode} />
          <CommentsSidebar
            editor={editor}
            comments={comments}
            setComments={setComments}
            activeId={activeCommentId}
            setActiveId={setActiveCommentId}
          />
        </div>}
      </div>

      <div className="statusbar">
        <select aria-label="Go to page" value="" onChange={e=>scroll.current?.querySelectorAll('.paper')[Number(e.target.value)]?.scrollIntoView({block:'start'})}>
          <option value="" disabled>{pages} {pages===1?'page':'pages'}</option>
          {Array.from({length:pages},(_,i)=><option key={i} value={i}>Go to page {i+1}</option>)}
        </select>
        <span>{pageSize} &middot; {orientation}</span>
        <span>{wordCount} words</span>
        <span>{charCount} characters</span>
        {dirty && <span className="dirty-badge">Unsaved</span>}
        {dirty && savedAt && !statusMessage && <span className="draft-stamp">Draft {savedAt}</span>}
        {statusMessage && <span role="status" className="status-message">{statusMessage}</span>}
        <span className="zoom-control">
          <span>{trackMode === 'edit' ? 'Editing' : trackMode === 'view' ? 'Viewing' : 'Suggesting'}</span>
          <button onClick={() => setZoom(z => Math.max(50, z - 10))} title="Zoom out"><Minus size={14}/></button>
          <input type="range" aria-label="Zoom" className="zoom-slider" min="50" max="200" step="10" value={zoom} onChange={e => setZoom(Number(e.target.value))}/>
          <button onClick={() => setZoom(z => Math.min(200, z + 10))} title="Zoom in"><Plus size={14}/></button>
          <button onClick={() => setZoom(100)} title="Reset zoom">{zoom}%</button>
        </span>
      </div>
    </div>
    </>
  )
}
