import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import {documents} from '../electron/storage.cjs'
import {wordBuffer,wordLayout} from '../electron/word.cjs'
import {initial,assign,shortcut,parsePreferences} from '../src/preferences.ts'
import {mergedRows} from '../src/pageFlow.ts'
import {serialize,readDocument,defaults} from '../src/document.ts'

function setup(t){
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'raveleaf-write-'))
  t.after(()=>fs.rmSync(dir,{recursive:true,force:true}))
  return {dir,store:documents(dir),file:path.join(dir,'test.myeditor')}
}
const text='සිංහල ලේඛනය — தமிழ் ஆவணம் — English'
const doc={type:'doc',content:[{type:'paragraph',content:[{type:'text',text}]}]}
test('Sinhala and Tamil survive native save, reopening and recovery',t=>{
  const {file,store}=setup(t)
  const data=serialize(doc,defaults,[],text)
  store.write('draft',data)
  assert.equal(store.draftInfo()[0].name,text)
  store.save(store.readDraft('draft'),undefined,file)
  assert.deepEqual(readDocument(store.open(file).content).content,doc)
  assert.throws(()=>store.readDraft('../test'))
})
test('previous versions persist, stay path-specific, and respect the limit',t=>{
  const {dir,file,store}=setup(t)
  let handle=store.save('0',undefined,file)
  for(let i=1;i<=7;i++)handle=store.save(String(i),handle.token,undefined,{versions:5,backup:false})
  assert.equal(fs.existsSync(file+'.bak'),false)
  const reopened=documents(dir)
  const {token}=reopened.open(file)
  const list=reopened.history(token)
  assert.deepEqual(list.map(({id})=>reopened.version(token,id)),['6','5','4','3','2'])
  assert.equal(fs.readFileSync(file,'utf8'),'7')
  const other=reopened.save('other',undefined,path.join(dir,'second.myeditor'))
  assert.throws(()=>reopened.version(other.token,list[0].id))
  const latest=reopened.save('8',token,undefined,{versions:0})
  assert.deepEqual(reopened.history(latest.token),list)
  assert.equal(fs.readFileSync(file+'.bak','utf8'),'7')
})
test('Save As and export protect other open files and previous exports',t=>{
  const {file,store}=setup(t)
  store.save('original',undefined,file)
  assert.throws(()=>store.save('replacement',undefined,file),/already open/)
  assert.throws(()=>store.exportCopy(file,'pdf','pdf'),/extension/)
  store.exportCopy(file+'.pdf','old','pdf')
  store.exportCopy(file+'.pdf','new','pdf')
  assert.equal(fs.readFileSync(file+'.pdf.bak','utf8'),'old')
})
test('shortcut swaps persist, skip active input composition and ignore damaged settings',()=>{
  const p=parsePreferences(JSON.stringify(assign(initial,'save','Ctrl+O')))
  assert.equal(p.shortcuts.open,'Ctrl+S')
  assert.equal(shortcut({key:'o',ctrlKey:true},p),'save')
  assert.equal(shortcut({key:'o',ctrlKey:true,isComposing:true},p),undefined)
  assert.deepEqual(parsePreferences('{"versions":-1,"order":["bad"]}'),initial)
})
test('overlapping vertical merges stay together within table boundaries',()=>{
  const sizes=[1,3,1,2,1,8]
  assert.equal(mergedRows(1,sizes.length,i=>sizes[i]),5)
  assert.equal(mergedRows(5,sizes.length,i=>sizes[i]),6)
})
test('Word round trip preserves Unicode text, page geometry and plain header and footer',async()=>{
  const layout={...defaults,margin:'Custom',left:52,right:77,top:84,bottom:96,pageSize:'Letter',orientation:'landscape',header:'Research',footer:'Notes'}
  const buffer=await wordBuffer(doc,layout)
  const parsed=await wordLayout(buffer)
  for(const key of ['pageSize','orientation','left','right','top','bottom','header','footer'])assert.equal(parsed[key],layout[key],key)
  const {value}=await (await import('mammoth')).default.extractRawText({buffer})
  assert.equal(value.trim(),text)
})
