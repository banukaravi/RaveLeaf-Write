// Run against the production renderer with a simulated desktop bridge.
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {JSDOM} from 'jsdom'
import {setTimeout as delay} from 'node:timers/promises'
import {defaults,serialize} from '../src/document.ts'

const dom=new JSDOM('<div id="root"></div>',{url:'https://example.invalid/',runScripts:'outside-only',pretendToBeVisual:true})
const w=dom.window
const d=w.document
const el=selector=>d.querySelector(selector)
const all=selector=>[...d.querySelectorAll(selector)]
const body=()=>el('.ProseMirror')
const alerts=[], choices=[], removed=[], saved=[]
let closeApp
const make=(words,count=1)=>{
  const content=[]
  for(let i=1;i<=count;i++){
    if(i>1)content.push({type:'pageBreak'})
    content.push({type:'paragraph',content:[{type:'text',text:words+' '+i}]})
  }
  return serialize({type:'doc',content},defaults,[],words)
}
const drafts={broken:'{',invalid:make('bad').replace('paragraph','unknownNode'),good:make('Thesis',125),other:make('Letter')}
async function until(check){
  for(let i=0;i<160;i++){if(check())return;await delay(25)}
  throw Error('Timed out waiting for '+check+' / '+alerts.join(', '))
}
w.HTMLElement.prototype.scrollIntoView=w.HTMLElement.prototype.scrollTo=()=>{}
w.Range.prototype.getClientRects=()=>[]
w.Range.prototype.getBoundingClientRect=()=>new w.DOMRect()
w.ResizeObserver=class{observe(){} disconnect(){} unobserve(){}}
w.matchMedia=()=>({matches:false})
d.fonts={ready:Promise.resolve()}
w.alert=msg=>alerts.push(String(msg))
w.confirm=msg=>msg.includes('.bak')
w.electron={
  draftIds:async()=>Object.keys(drafts),readDraft:async id=>drafts[id],
  openFile:async()=>({opened:true,filePath:'broken.myeditor',content:'{',token:'broken'}),
  backupCopy:async()=>make('Backup'),
  recentFiles:async()=>[],writeAutosave:async(id,data)=>{drafts[id]=data},
  clearAutosave:async id=>{removed.push(id);delete drafts[id]},
  onCloseRequest:fn=>{closeApp=fn;return ()=>{}},
  askSave:async()=>choices.shift()||'cancel',releaseFile:async()=>{},
  saveFile:async data=>{saved.push(data);return {saved:true,filePath:'saved.myeditor',token:'ok'}},
}
const script=fs.readFileSync('dist/index.html','utf8').match(/src="\.\/(assets\/[^"]+\.js)"/)[1]
try{
  w.eval(fs.readFileSync('dist/'+script,'utf8'))
  await until(()=>all('.doc-tab').length===2 && body())
  assert.equal(alerts.length,1)
  assert.match(alerts[0],/broken, invalid/)
  assert.ok(body().textContent.includes('Thesis 125'))
  assert.equal(all('.ProseMirror').length,1)
  for(let i=0;i<6;i++){
    const which=i%2?0:1
    all('.doc-tab button:first-child')[which].click()
    await until(()=>body()?.textContent.includes(which?'Letter 1':'Thesis 125'))
  }
  w.dispatchEvent(new w.KeyboardEvent('keydown',{key:'o',ctrlKey:true}))
  await until(()=>body()?.textContent.includes('Backup 1'))
  assert.equal(all('.doc-tab').length,3)
  choices.push('discard')
  el('.doc-tab.current button:last-child').click()
  await until(()=>all('.doc-tab').length===2)
  all('.doc-tab button:first-child')[0].click()
  await until(()=>body()?.textContent.includes('Thesis 125'))
  assert.equal(removed.length,1)
  removed.length=0
  choices.push('discard','cancel')
  assert.equal(await closeApp(),false)
  assert.deepEqual(removed,[])
  choices.push('cancel')
  el('.doc-tab button:last-child').click()
  await until(()=>!choices.length && !el('#root').inert)
  assert.equal(all('.doc-tab').length,2)
  choices.push('save')
  el('.doc-tab button:last-child').click()
  await until(()=>all('.doc-tab').length===1)
  assert.equal(JSON.parse(saved[0]).content.content.at(-1).content[0].text,'Thesis 125')
  assert.ok(drafts.invalid && drafts.broken)
  // Exercise document editing in the built UI with native dialog stubs.
  w.HTMLDialogElement.prototype.showModal=function(){this.open=true}
  w.HTMLDialogElement.prototype.close=function(){this.open=false}
  const button=label=>all('button').find(b=>b.textContent.trim()===label)
  const click=async label=>{await until(()=>button(label));button(label).click();await delay(35)}
  await click('File')
  await click('About RaveLeaf Write')
  await until(()=>el('.preferences[open] .about-write'))
  assert.match(el('.about-write').textContent,/Darkwolf/)
  assert.match(el('.about-write').textContent,/Lucide Icons and Contributors/)
  el('.preferences [aria-label="Close settings"]').click()
  await until(()=>!el('.preferences'))
  await click('Format')
  await click('Widow/orphan control')
  await click('Manage styles')
  const field=el('[aria-label="Style name"]')
  Object.getOwnPropertyDescriptor(w.HTMLInputElement.prototype,'value').set.call(field,'Research')
  field.dispatchEvent(new w.Event('input',{bubbles:true}))
  await click('Save from selection')
  await click('Apply')
  await click('Copy format')
  await click('Apply format')
  await click('Layout')
  const columns=el('select[title*="Balance"]')
  columns.value='2'
  columns.dispatchEvent(new w.Event('change',{bubbles:true}))
  await until(()=>el('[data-columns="2"] p'))
  columns.value='1'
  columns.dispatchEvent(new w.Event('change',{bubbles:true}))
  await until(()=>!el('[data-columns]'))
  // Supply a body width so manual page breaks run in jsdom. No line metrics are simulated.
  Object.defineProperty(body(),'offsetWidth',{value:600})
  body().getBoundingClientRect=()=>new w.DOMRect(0,0,600,100)
  await click('Section break')
  await until(()=>all('.page-header input').length===2)
  const headers=all('.page-header input')
  Object.getOwnPropertyDescriptor(w.HTMLInputElement.prototype,'value').set.call(headers[1],'Methods')
  headers[1].dispatchEvent(new w.Event('input',{bubbles:true}))
  await delay(50)
  assert.equal(headers[0].value,'')
  assert.equal(headers[1].value,'Methods')
  await click('Academic')
  await click('References & Cite')
  await click('New source')
  const fill=(label,value)=>{
    const input=all('.source-fields label').find(l=>l.textContent===label).querySelector('input')
    Object.getOwnPropertyDescriptor(w.HTMLInputElement.prototype,'value').set.call(input,value)
    input.dispatchEvent(new w.Event('input',{bubbles:true}))
  }
  fill('Title','Root study')
  fill('Authors','Silva, A')
  fill('Year','2026')
  await click('Save source')
  await click('Cite')
  await until(()=>el('[data-academic="citation"]')?.textContent==='[1]')
  const style=el('[aria-label="Citation style"]')
  style.value='APA'
  style.dispatchEvent(new w.Event('change',{bubbles:true}))
  await until(()=>el('[data-academic="citation"]')?.textContent==='(Silva, 2026)')
  assert.match(el('[data-entry="sources"]').textContent,/Root study/)
  await click('Symbols')
  el('.symbols section button').click()
  await until(()=>body().textContent.includes('α'))
  w.electron.saveFile=async data=>{saved.push(data);return {saved:false}}
  await until(()=>el('[data-section]'))
  w.dispatchEvent(new w.KeyboardEvent('keydown',{key:'s',ctrlKey:true}))
  await until(()=>saved.length===2)
  const edited=JSON.parse(saved[1]).content
  assert.equal(edited.attrs.sources[0].title,'Root study')
  assert.equal(edited.attrs.citationStyle,'APA')
  assert.equal(edited.attrs.styles[0].name,'Research')
  assert.equal(edited.attrs.styles[0].block.widow,true)
  assert.ok(edited.content.some(n=>n.attrs?.section?.header==='Methods'))
  await delay(50)
  // The user presses Save twice, then closes while the system file dialog
  // is still open. Canceling the dialog must cancel the close, too.
  let finishSave
  let writes=0
  w.electron.saveFile=()=>{writes++;return new Promise(done=>{finishSave=done})}
  const save=()=>w.dispatchEvent(new w.KeyboardEvent('keydown',{key:'s',ctrlKey:true}))
  save()
  save()
  await until(()=>finishSave)
  const quitting=closeApp()
  assert.equal(writes,1)
  finishSave({saved:false})
  assert.equal(await quitting,false)
  assert.equal(all('.doc-tab').length,1)
  assert.ok(drafts.other)
  choices.push('discard')
  assert.equal(await closeApp(),true)
  assert.deepEqual(removed,['good','good','other'])
  console.log('PASS: reference manager, citation styles, symbols, styles, painter, widow control, columns, section break, 125-page draft, damaged neighbors, six tab switches, damaged file fallback, save/close race, window cancel, tab cancel/save and discard.')
}finally{dom.window.close()}
