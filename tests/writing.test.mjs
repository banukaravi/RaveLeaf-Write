import {test} from 'node:test'
import assert from 'node:assert/strict'
import {getSchema} from '@tiptap/core'
import StarterKit from '@tiptap/starter-kit'
import {EditorState} from '@tiptap/pm/state'
import {AcademicField,AcademicEntry,AcademicList,fieldContent,fields,refreshAcademic,portableDocument} from '../src/academic.ts'
import {bibliography,blankSource,fromCSL,fingerprint} from '../src/references.ts'
import {defaults,readDocument,serialize} from '../src/document.ts'
import {search} from '../electron/zotero.cjs'

const schema=getSchema([StarterKit,AcademicField,AcademicEntry,AcademicList])
const index=kind=>({type:'academicList',attrs:{kind},content:[{type:'academicEntry'}]})
const h=(text,level=1,unnumbered=false)=>({type:'heading',attrs:{level,unnumbered},content:[{type:'text',text}]})
const p=(...content)=>({type:'paragraph',content})
function refresh(doc){
  const result=refreshAcademic(EditorState.create({doc}).tr).doc
  result.check()
  assert.equal(refreshAcademic(EditorState.create({doc:result}).tr).docChanged,false)
  return result
}
const make=(attrs,...content)=>refresh(schema.nodeFromJSON({type:'doc',attrs,content}))
const a={...blankSource,id:'a',authors:'Silva, Anita; Lee, Bo',year:'2024',title:'Sorption',publication:'Journal',volume:'12',issue:'2',pages:'1-8',doi:'10.123/a'}
const b={...a,id:'b',authors:'Adams, Mary',title:'Water',doi:''}
const cite=s=>fieldContent('citation',s.title,s.id)

test('author-date sorting keeps citation destinations and style changes reorder the bibliography',()=>{
  const doc=make({sources:[a,b,{...a,id:'unused'}],citationStyle:'APA'},p(cite(a),cite(b),cite(a)),index('sources'))
  assert.deepEqual(fields(doc).map(x=>x.field.label),['(Silva & Lee, 2024)','(Adams, 2024)','(Silva & Lee, 2024)'])
  assert.equal(doc.lastChild.childCount,2)
  assert.equal(doc.lastChild.firstChild.attrs.target,1)
  assert.match(doc.lastChild.lastChild.attrs.text,/Silva, A\., & Lee, B\. \(2024\).*12\(2\).*doi.org/)
  for(const [style,label] of [['IEEE','[1]'],['Vancouver','(1)'],['Harvard','(Silva and Lee, 2024)']]){
    const updated=refresh(EditorState.create({doc}).tr.setDocAttribute('citationStyle',style).doc)
    assert.equal(fields(updated)[0].field.label,label)
    assert.equal(fields(updated)[2].field.label,label)
    assert.equal(updated.lastChild.firstChild.attrs.target,style==='Harvard'?1:0)
  }
  assert.ok(schema.nodeFromJSON(readDocument(serialize(doc.toJSON(),defaults,[],'Test')).content).eq(doc))
})
test('same author and year disambiguate in title order',()=>{
  const entries=bibliography('APA',[a,{...a,id:'c',title:'Adsorption'}],new Map([['a',''],['c','']]))
  assert.deepEqual(entries.map(e=>[e.id,e.label]),[['c','(Silva & Lee, 2024a)'],['a','(Silva & Lee, 2024b)']])
})
test('chapter numbers propagate to the contents and static export and reset per parent',()=>{
  const doc=make({chapters:true},index('contents'),h('Abstract',1,true),h('Intro'),h('Literature',2),h('Water',3),h('Methods'),h('Samples',2))
  const titles=doc.firstChild.content.content.map(n=>n.attrs.text)
  assert.deepEqual(titles,['Abstract','1 Intro','1.1 Literature','1.1.1 Water','2 Methods','2.1 Samples'])
  const copy=portableDocument(doc.toJSON())
  assert.equal(copy.content.at(-1).content[0].text,'2.1 ')
  const updated=refresh(EditorState.create({doc}).tr.delete(doc.firstChild.nodeSize+doc.child(1).nodeSize,doc.firstChild.nodeSize+doc.child(1).nodeSize+doc.child(2).nodeSize).doc)
  assert.equal(updated.lastChild.attrs.chapterLabel,'1.1 ')
})
test('only numbered equations participate in references and exports',()=>{
  const eq=id=>{const n=fieldContent('equation','x^2',id);n.attrs.numbered=true;return n}
  const ref=fieldContent('reference','','x')
  const doc=make({},p(ref,eq('y'),fieldContent('equation','a'),eq('x')))
  assert.equal(fields(doc)[0].field.label,'Equation (2)')
  assert.equal(portableDocument(doc.toJSON()).content[0].content.at(-1).text,'x^2 (2)')
  assert.equal(fields(make({},p(ref,eq('x'))))[0].field.label,'Equation (1)')
  assert.equal(fields(make({},p(ref)))[0].field.label,'[Missing caption]')
})
test('Zotero lookup stays local, encodes terms and imports CSL authors and dates',async()=>{
  const response=await search('a&b',async(url,options)=>{
    assert.equal(url.origin,'http://127.0.0.1:23119')
    assert.equal(url.searchParams.get('q'),'a&b')
    assert.equal(options.redirect,'error')
    assert.equal(url.searchParams.get('format'),'csljson')
    return {ok:true,json:()=>[{type:'article-journal',title:'Sorption',author:[{family:'Silva',given:'Anita'},{literal:'Water Lab'}],issued:{'date-parts':[[2024,5]]},DOI:'https://doi.org/10.123/A'}]}
  })
  const [source]=fromCSL(response)
  assert.equal(source.authors,'Silva, Anita; Water Lab')
  assert.equal(source.year,'2024')
  assert.equal(fingerprint(source),fingerprint(a))
  assert.throws(()=>fromCSL({}),/CSL JSON/)
  await assert.rejects(search('',async()=>({ok:false})),/unavailable/)
})
