import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import {spawnSync} from 'node:child_process'
import {documents} from '../electron/storage.cjs'
import {prepareClose,singleSave} from '../src/closing.ts'
import {defaults,readDocument,serialize} from '../src/document.ts'
import {pageFlow} from '../src/pageFlow.ts'

function workspace(t){
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'raveleaf-stability-'))
  t.after(()=>fs.rmSync(dir,{recursive:true,force:true}))
  return {dir,store:documents(dir)}
}
function tab(){
  const lock=singleSave()
  return {name:'Research',changed:true,edits:0,revision(){return this.edits},
    dirty(){return this.changed},pending:lock.pending,run:lock.run,
    async save(){this.changed=false;return true}}
}

test('concurrent Save and close share one pending write',async()=>{
  const t=tab()
  let resolve
  const pending=t.run(()=>new Promise(done=>{resolve=done}))
  assert.equal(t.run(()=>assert.fail('duplicate save')),pending)
  const close=prepareClose([t],()=>assert.fail('already saved'))
  t.changed=false
  resolve(true)
  assert.equal(await close,true)
  assert.equal(t.pending(),null)
})

test('failed or canceled save keeps the document open',async()=>{
  const t=tab()
  t.run(async()=>false)
  assert.equal(await prepareClose([t],()=>assert.fail()),false)
  t.save=async()=>false
  assert.equal(await prepareClose([t],async()=>'save'),false)
  await assert.rejects(t.run(async()=>{throw Error('Disk full')}),/Disk full/)
  assert.equal(await t.run(async()=>true),true)
})

test('late edits and cancel in a second document revoke discard approval',async()=>{
  const a=tab(),b=tab()
  const choices=['discard','cancel']
  assert.equal(await prepareClose([a,b],async()=>choices.shift()),false)
  assert.equal(await prepareClose([a,b],async()=>{a.edits++;return 'discard'}),false)
  assert.ok(a.changed && b.changed)
})

test('unreadable draft cannot suppress its neighbors or clear originals',t=>{
  const {dir,store}=workspace(t)
  fs.mkdirSync(path.join(dir,'drafts','locked.json'))
  fs.writeFileSync(path.join(dir,'drafts','invalid id.json'),'bad')
  store.write('healthy','valid')
  assert.equal(store.recover().find(d=>d.id==='healthy').content,'valid')
  assert.equal(store.recover().find(d=>d.id==='locked').error,'Unreadable draft')
  assert.equal(store.draftInfo().find(d=>d.id==='locked').name,'Unreadable draft')
  assert.equal(store.draftIds().length,2)
  assert.throws(()=>readDocument('{"content":'),/damaged/)
  assert.throws(()=>readDocument(JSON.stringify({type:'doc',content:[],layout:{top:'bad'}})),/Invalid setting/)
})

test('a process exiting abruptly leaves the last completed draft readable',t=>{
  const {dir}=workspace(t)
  const child=spawnSync(process.execPath,['-e',`
    const store=require('./electron/storage.cjs').documents(process.argv[1])
    store.write('work','first')
    store.write('work','latest')
    process.exit(91)
  `,dir])
  assert.equal(child.status,91)
  assert.equal(documents(dir).readDraft('work'),'latest')
})

test('125-page research manuscript survives saving, history and crash recovery',t=>{
  const {dir,store}=workspace(t)
  const content=[]
  const flow=pageFlow(1123,96,96)
  let top=0
  for(let page=1;page<=125;page++){
    if(page>1){flow.advance(top);content.push({type:'pageBreak'})}
    content.push({type:'heading',attrs:{level:2},content:[{type:'text',text:'Observations '+page}]})
    for(let i=0;i<15;i++){
      flow.place(top,top+40)
      top+=40
      content.push({type:'paragraph',content:[{type:'text',text:'Cr(III) adsorption on roots. '.repeat(7)+page+' / '+i}]})
    }
  }
  assert.equal(flow.count,125)
  const data=serialize({type:'doc',content},defaults,[],'Research')
  const file=path.join(dir,'research.myeditor')
  const first=store.save(data,null,file)
  const edited=data.replace('Observations 125','Conclusion')
  const last=store.save(edited,first.token)
  store.write('research',edited)
  assert.equal(store.version(last.token,store.history(last.token)[0].id),data)
  const reopened=documents(dir)
  assert.deepEqual(readDocument(reopened.open(file).content),readDocument(reopened.readDraft('research')))
  assert.equal(readDocument(edited).content.content.filter(n=>n.type==='pageBreak').length,124)
})

test('backup lookup requires an open file and leaves a broken original untouched',t=>{
  const {store,dir}=workspace(t)
  const file=path.join(dir,'broken.myeditor')
  fs.writeFileSync(file,'{')
  const {token}=store.open(file)
  assert.equal(store.backupCopy(token),null)
  const data=serialize({type:'doc',content:[{type:'paragraph'}]},defaults,[],'Before')
  fs.writeFileSync(file+'.bak',data)
  assert.equal(store.backupCopy(token),data)
  assert.equal(fs.readFileSync(file,'utf8'),'{')
  store.releaseAll()
  assert.throws(()=>store.backupCopy(token))
})
