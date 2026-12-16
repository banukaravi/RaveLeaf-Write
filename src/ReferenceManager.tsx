import type {Editor} from '@tiptap/core'
import {useRef,useState} from 'react'
import {bibliography,blankSource,fingerprint,fromCSL,library,styles,type Source} from './references'
import {fields,chaptersEnabled} from './academic'

const inputs={title:'Title',authors:'Authors',year:'Year',publication:'Journal, publisher or institution',
  volume:'Volume',issue:'Issue',pages:'Pages',doi:'DOI',url:'URL'}

export function ReferenceManager({editor,cite}:{editor:Editor;cite:(source:Source)=>boolean}){
  const dialog=useRef<HTMLDialogElement>(null)
  const [query,setQuery]=useState('')
  const [source,setSource]=useState<Source|null>(null)
  const [message,setMessage]=useState('')
  const [results,setResults]=useState<Source[]>([])
  const [busy,setBusy]=useState(false)
  const {doc}=editor.state
  const style=doc.attrs.citationStyle
  const records=library(doc.attrs.sources)
  const cited=fields(doc).filter(item=>item.field.kind==='citation')
  const usedIds=new Set(cited.map(c=>c.field.uid))
  const byId=new Map(records.map(s=>[s.id,s]))
  for(const {field} of cited){
    if(!byId.has(field.uid))byId.set(field.uid,{...blankSource,id:field.uid,type:'Manual',title:field.value})
  }
  const all=[...byId.values()]
  const visible=all.filter(s=>[s.title,s.authors,s.year,s.doi].join(' ').toLowerCase().includes(query.trim().toLowerCase()))
  function update(items:Source[],changed?:Source){
    if(!editor.isEditable)return
    const tr=editor.state.tr.setDocAttribute('sources',items)
    if(changed)for(const {pos,field} of cited){
      if(field.uid===changed.id)tr.setNodeAttribute(pos,'value',changed.title)
    }
    editor.view.dispatch(tr)
  }
  function add(items:Source[]){
    if(editor.isDestroyed||!dialog.current?.open)return
    const current=library(editor.state.doc.attrs.sources)
    const known=new Set(current.map(fingerprint))
    const fresh=items.filter(s=>{
      const key=fingerprint(s)
      if(known.has(key))return false
      known.add(key)
      return true
    })
    if(fresh.length)update([...current,...fresh])
    setMessage(fresh.length+' added. '+(items.length-fresh.length)+' duplicates skipped.')
    setResults([])
    setQuery('')
  }
  async function load(file?:File){
    setResults([])
    setBusy(true)
    setMessage('')
    try{
      if(file && file.size>10_000_000)throw Error('Choose a CSL JSON file under 10 MB.')
      const data=file?JSON.parse((await file.text()).replace(/^\uFEFF/,'')):await window.electron!.zotero(query)
      const items=fromCSL(data)
      if(!items.length)setMessage('No matching sources with titles.')
      else if(file)add(items)
      else setResults(items)
    }catch(err){
      setMessage(file?'Cannot read CSL JSON. '+String(err):'Open Zotero and enable local access in Settings → Advanced, or import CSL JSON.')
    }finally{setBusy(false)}
  }
  function save(){
    if(!source?.title.trim())return
    const item={...source,title:source.title.trim(),id:source.id||crypto.randomUUID()}
    if(records.some(s=>s.id!==item.id&&fingerprint(s)===fingerprint(item))){
      setMessage('This source already exists.');return
    }
    update([...records.filter(s=>s.id!==item.id),item],item)
    setSource(null);setQuery('');setMessage('Source saved.')
  }
  function open(edit=false){
    const id=editor.getAttributes('academicField').uid
    setSource(edit?byId.get(id)??null:null)
    setQuery('');setMessage('');setResults([])
    dialog.current?.showModal()
  }
  const numbered=chaptersEnabled(doc)
  return <>
    <button onClick={()=>open()}>References &amp; Cite</button>
    {editor.getAttributes('academicField').kind==='citation'&&<button onClick={()=>open(true)}>Edit source</button>}
    <select aria-label="Citation style" value={style} onChange={e=>editor.view.dispatch(editor.state.tr.setDocAttribute('citationStyle',e.target.value))}>
      {styles.map(s=><option key={s}>{s}</option>)}
    </select>
    <button aria-pressed={numbered} onClick={()=>editor.view.dispatch(editor.state.tr.setDocAttribute('chapters',!numbered))}>Chapter numbers</button>
    {numbered&&editor.isActive('heading')&&<button aria-pressed={!!editor.getAttributes('heading').unnumbered}
      onClick={()=>editor.chain().focus().updateAttributes('heading',{unnumbered:!editor.getAttributes('heading').unnumbered}).run()}>Unnumbered heading</button>}
    <dialog ref={dialog} className="academic-dialog reference-manager">
      <header><strong>{source?'Source details':'Document references'} · {style}</strong>
        <button onClick={()=>dialog.current?.close()}>Close</button></header>
      {source?<form onSubmit={e=>{e.preventDefault();save()}}>
        <p>Separate authors with a semicolon. Use “Silva, Nimal” for a person or enter an organization as written.</p>
        <div className="source-fields">
          <label>Source type<select value={source.type} onChange={e=>setSource({...source,type:e.target.value})}>
            {['Journal article','Book','Thesis','Website','Manual'].map(t=><option key={t}>{t}</option>)}
          </select></label>
          {(Object.keys(inputs) as (keyof typeof inputs)[]).map(k=>source.type==='Manual'&&k!=='title'?null:
            <label key={k}>{source.type==='Manual'?'Full reference (keeps numeric citations)':inputs[k]}
              <input required={k==='title'} value={source[k]} maxLength={2000} onChange={e=>setSource({...source,[k]:e.target.value})}/>
            </label>)}
        </div>
        {source.title&&<output>{bibliography(style,[{...source,id:'preview'}],new Map([['preview',source.title]]))[0].text}</output>}
        <footer><button type="button" onClick={()=>{setSource(null);setMessage('')}}>Back</button>
          <button className="save-btn" disabled={!source.title.trim()}>Save source</button></footer>
      </form>:<>
        <div className="source-actions">
          <input type="search" value={query} aria-label="Find references" placeholder="Author, title, year or DOI" onChange={e=>{setQuery(e.target.value);setResults([])}}/>
          <button onClick={()=>{setSource({...blankSource});setMessage('')}}>New source</button>
          {window.electron?.zotero&&<button disabled={busy} onClick={()=>void load()}>Search Zotero</button>}
          <label>Import CSL JSON<input hidden type="file" accept=".json,application/json" disabled={busy}
            onChange={e=>{const file=e.target.files?.[0];if(file)void load(file);e.target.value=''}}/></label>
        </div>
        <p>{busy?'Reading sources…':results.length?'Zotero matches (up to 50)':visible.length+' sources in this document'}</p>
        {results.length>0&&<button onClick={()=>setResults([])}>Back to document</button>}
        <div className="source-list">
          {(results.length?results:visible).map(s=>{
            const used=usedIds.has(s.id)
            return <div key={s.id}>
              <div><strong>{s.title}</strong><small>{[s.authors,s.year,s.publication].filter(Boolean).join(' · ')}</small></div>
              {results.length?<button onClick={()=>add([s])}>Add</button>:<>
                <button onClick={()=>{if(cite(s))dialog.current?.close();else setMessage('Place the cursor in a paragraph first.')}}>Cite</button>
                <button onClick={()=>{setSource(s);setMessage('')}}>Edit</button>
                <button disabled={used} title={used?'Remove citations first':'Remove from this document'} onClick={()=>update(records.filter(item=>item.id!==s.id))}>Remove</button>
              </>}
            </div>
          })}
        </div>
      </>}
      <p role="status">{message}</p>
    </dialog>
  </>
}

const groups={
  Greek:'αβγδεζηθικλμνξοπρστυφχψωΓΔΘΛΞΠΣΦΨΩ',
  Mathematics:'±∓×÷∙√∞≈≠≡≤≥∝∑∏∫∂∇∆∈∉⊂∩∪∀∃',
  Chemistry:'→←⇌⇄↑↓·°℃℉Åµ‰Δλν',
  Subscripts:'₀₁₂₃₄₅₆₇₈₉₊₋₍₎',
  Superscripts:'⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻⁽⁾'
}
export function Symbols({editor}:{editor:Editor}){
  const dialog=useRef<HTMLDialogElement>(null)
  return <>
    <button onClick={()=>dialog.current?.showModal()}>Symbols</button>
    <dialog ref={dialog} className="academic-dialog symbols">
      <header>Scientific symbols<button onClick={()=>dialog.current?.close()}>Close</button></header>
      {Object.entries(groups).map(([group,chars])=><section key={group}><p>{group}</p>
        {Array.from(chars).map(c=><button key={c} onClick={()=>{
          dialog.current?.close()
          editor.chain().focus().insertContent({type:'text',text:c}).run()
        }}>{c}</button>)}
      </section>)}
    </dialog>
  </>
}
