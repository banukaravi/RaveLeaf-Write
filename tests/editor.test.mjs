import {test} from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import {documents} from '../electron/storage.cjs'
import {defaults, readDocument, serialize, pageLabel} from '../src/document.ts'
import {findRanges} from '../src/search.ts'
import {Schema} from '@tiptap/pm/model'
import {wordBuffer} from '../electron/word.cjs'
import mammoth from 'mammoth'

function setup(t){
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'myeditor-test-'))
  t.after(()=>fs.rmSync(dir,{recursive:true,force:true}))
  return {store:documents(dir),dir,file:path.join(dir,'notes.myeditor')}
}

test('Save writes a backup, Save As retains original, stale changes do not overwrite',t=>{
  const {store,file,dir}=setup(t)
  const first=store.save('first',null,file)
  const stale=store.open(file)
  const second=store.save('second',first.token)
  assert.equal(fs.readFileSync(file+'.bak','utf8'),'first')
  assert.throws(()=>store.save('lost',stale.token),/outside/)
  assert.equal(store.open(file).content,'second')
  store.save('copy',null,path.join(dir,'copy.myeditor'))
  fs.writeFileSync(file,'external')
  assert.throws(()=>store.save('lost',second.token),/outside/)
  assert.equal(fs.readFileSync(file,'utf8'),'external')
  assert.throws(()=>store.save('bad','unknown'))
})

test('failed backup leaves the original readable and temporary files cleaned',t=>{
  const {store,file,dir}=setup(t)
  const first=store.save('original',null,file)
  fs.mkdirSync(file+'.bak')
  assert.throws(()=>store.save('replacement',first.token))
  assert.equal(store.open(file).content,'original')
  assert.equal(fs.readdirSync(dir).some(name=>name.endsWith('.tmp')),false)
})
test('recovery after restart is independent per tab and supports legacy drafts',t=>{
  const {store,dir}=setup(t)
  fs.writeFileSync(path.join(dir,'autosave.json'),'old')
  store.write('a','one')
  store.write('b','two')
  store.write('a','new')
  store.clear('b')
  const reopened=documents(dir)
  assert.deepEqual(reopened.recover(),[{id:'a',content:'new'},{id:'legacy',content:'old'}])
  assert.throws(()=>store.write('../invalid','bad'))
})

const para=text=>({type:'paragraph',content:[{type:'text',text}]})
const doc={type:'doc',content:[para('hello')]}
test('native version 1 includes page settings, header, comments and document data',()=>{
  const layout={...defaults,header:'Header',pageSize:'Legal',startNumber:4,orientation:'landscape',margin:'Wide'}
  const comments=[{id:'x',author:'You',text:'review',createdAt:'today'}]
  assert.deepEqual(readDocument(serialize(doc,layout,comments,'Letter')),{content:doc,layout,comments})
  assert.deepEqual(readDocument(JSON.stringify(doc)).content,doc)
  assert.equal(readDocument(JSON.stringify({content:doc,header:'old'})).layout.header,'old')
  assert.throws(()=>readDocument('{"version":2}'))
  assert.throws(()=>readDocument('{"content":[]}'))
  assert.equal(pageLabel(49,'Roman'),'XLIX')
  assert.equal(pageLabel(3,'None'),'')
})
const schema=new Schema({nodes:{doc:{content:'paragraph+'},paragraph:{content:'text*'},text:{}},marks:{bold:{}}})
test('search spans marks and locates later paragraphs without crossing boundaries',()=>{
  const tree=schema.nodeFromJSON({type:'doc',content:[para('Cat catalog'),{type:'paragraph',content:[
    {type:'text',text:'ca',marks:[{type:'bold'}]},{type:'text',text:'t (cat).'}]}]})
  const matches=findRanges(tree,'cat',false,true)
  assert.deepEqual(matches.map(({from,to})=>tree.textBetween(from,to)),['Cat','cat','cat'])
  assert.equal(findRanges(tree,'cat',true,true).length,2)
  assert.equal(findRanges(tree,'(cat).',true,false).length,1)
  assert.equal(findRanges(tree,'catalogcat',false,false).length,0)
})
test('100 page-equivalent sections serialize, reopen and search',()=>{
  const content={type:'doc',content:Array.from({length:100},(_,i)=>Array.from({length:30},(_,j)=>para('Section '+i+' paragraph '+j+' '+ 'text '.repeat(18)))).flat()}
  const restored=readDocument(serialize(content,defaults,[],'Load test'))
  assert.equal(findRanges(schema.nodeFromJSON(restored.content),'Section',true,true).length,3000)
})
test('Word export round trip retains heading, bold and Unicode text',async()=>{
  const tree={type:'doc',content:[{...para('Chapter 1'),type:'heading',attrs:{level:1}},{type:'paragraph',content:[{type:'text',text:'Cr³⁺',marks:[{type:'bold'}]}]}]}
  const buffer=await wordBuffer(tree)
  const result=await mammoth.convertToHtml({buffer})
  assert.match(result.value,/<h1>Chapter 1<\/h1>/)
  assert.match(result.value,/<strong>Cr³⁺<\/strong>/)
})

test('Word exchange keeps lists, a table and quoted text',async()=>{
  const tree={type:'doc',content:[
    {type:'orderedList',content:[{type:'listItem',content:[para('One')]}]},
    {type:'bulletList',content:[{type:'listItem',content:[para('Two')]}]},
    {type:'blockquote',content:[para('Quoted')]},
    {type:'table',content:[{type:'tableRow',content:[{type:'tableCell',content:[para('Cell')]}]}]}
  ]}
  const buffer=await wordBuffer(tree,{header:'Test',footer:'Footer'})
  const {value}=await mammoth.convertToHtml({buffer})
  for(const fragment of ['<ol>','<ul>','<table>','One','Two','Quoted','Cell']) assert.ok(value.includes(fragment))
})
test('Word export detects unsupported blocks that lose text',async()=>{
  await assert.rejects(()=>wordBuffer({type:'doc',content:[{type:'unknown',content:[para('critical')]}]}),/changed document text/)
})
