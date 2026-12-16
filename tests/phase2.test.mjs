import test from 'node:test'
import assert from 'node:assert/strict'
import { newDocument, templates } from '../src/templates.ts'
import { pageFlow } from '../src/pageFlow.ts'
import { pageMargins, dragMargin, defaults, readDocument, serialize } from '../src/document.ts'

test('templates create independent, clean tabs and valid page settings',()=>{
  for (const [i,template] of templates.entries()){
    const first=newDocument(i)
    const second=newDocument(i)
    assert.notEqual(first.id,second.id)
    assert.equal(first.dirty,false)
    assert.equal(first.content,template.content)
    const doc={type:'doc',content:[{type:'paragraph'}]}
    assert.deepEqual(readDocument(serialize(doc,first.layout,[],first.title)).layout,first.layout)
    first.layout.header='test'
    assert.equal(second.layout.header,'')
    assert.equal(defaults.header,'')
  }
})

test('blank and academic starters have different content',()=>{
  assert.equal(newDocument().content,'<p></p>')
  assert.match(newDocument(1).content,/<h2>Abstract/)
  assert.match(newDocument(2).content,/<table>/)
  assert.equal(newDocument(4).layout.numbering,'None')
})

test('independent margins survive saving, zoom and a change of preset',()=>{
  const layout={...defaults,margin:'Custom',left:52,right:105,top:80,bottom:160}
  const doc={type:'doc',content:[{type:'paragraph'}]}
  const loaded=readDocument(serialize(doc,layout,[],'Margins')).layout
  assert.deepEqual(pageMargins(loaded),{left:52,right:105,top:80,bottom:160})
  assert.deepEqual(pageMargins({...loaded,margin:'Wide'}),{left:144,right:144,top:144,bottom:144})
  for(const zoom of [0.5,1,1.25,2])assert.equal(dragMargin(105*zoom,zoom),105)
  assert.equal(dragMargin(-10,1),24)
  assert.equal(dragMargin(500,1),180)
  const flow=pageFlow(1123,loaded.top,loaded.bottom)
  assert.equal(flow.place(0,883),0)
  assert.equal(flow.place(883,907),264)
})
test('old custom-margin documents keep their original four edges',()=>{
  const legacy={content:{type:'doc',content:[{type:'paragraph'}]},layout:{margin:'Custom',customMargin:77}}
  const data=readDocument(JSON.stringify(legacy))
  assert.deepEqual(pageMargins(data.layout),{left:77,right:77,top:77,bottom:77})
  assert.throws(()=>readDocument(JSON.stringify({...legacy,layout:{...legacy.layout,left:-20}})),/margin/)
})
