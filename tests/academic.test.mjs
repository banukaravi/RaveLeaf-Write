import {test} from 'node:test'
import assert from 'node:assert/strict'
import {getSchema} from '@tiptap/core'
import StarterKit from '@tiptap/starter-kit'
import {EditorState} from '@tiptap/pm/state'
import {AcademicEntry,AcademicList,AcademicField,refreshAcademic,fieldContent,fields,portableDocument} from '../src/academic.ts'
import {defaults,readDocument,serialize,sheetLabel} from '../src/document.ts'
import {chemical,equation} from '../src/formulas.ts'
import {pageFlow} from '../src/pageFlow.ts'
import {newDocument} from '../src/templates.ts'
import {wordBuffer} from '../electron/word.cjs'
import mammoth from 'mammoth'

const schema=getSchema([StarterKit,AcademicField,AcademicEntry,AcademicList])
const para=(...content)=>({type:'paragraph',content})
const text=value=>({type:'text',text:value})
const heading=(value,level=1)=>({type:'heading',attrs:{level},content:[text(value)]})
const index=kind=>({type:'academicList',attrs:{kind},content:[{type:'academicEntry'}]})
const field=fieldContent
function build(...content){
  const doc=schema.nodeFromJSON({type:'doc',content})
  const result=refreshAcademic(EditorState.create({doc}).tr).doc
  result.check()
  assert.equal(refreshAcademic(EditorState.create({doc:result}).tr).docChanged,false)
  return result
}
const labels=doc=>fields(doc).map(item=>item.field.label)

test('references follow captions through inserts, moves and deletions',()=>{
  const first=para(field('figure','Root','root'))
  const second=para(field('figure','Leaf','leaf'))
  const table=para(field('table','Chromium','cr'))
  const ref=para(field('reference','','root'))
  const doc=build(index('figures'),ref,second,table,first)
  assert.equal(doc.firstChild.child(1).attrs.text,'Figure 2. Root')
  assert.deepEqual(labels(doc),['Figure 2','Figure 1. Leaf','Table 1. Chromium','Figure 2. Root'])
  assert.equal(labels(build(ref,first,second))[0],'Figure 1')
  assert.equal(labels(build(ref,second))[0],'[Missing caption]')
  const copied=fields(build(first,first))
  assert.notEqual(copied[0].field.uid,copied[1].field.uid)
})

test('contents, citations, endnotes and source IDs survive native save',()=>{
  const doc=build(index('contents'),heading('Research'),heading('Methods',2),
    para(field('citation','Author A','a'),field('citation','Author B','b'),field('citation','Author A','a')),
    para(field('endnote','Observation'),field('footnote','Definition')),index('notes'),index('sources'))
  assert.equal(doc.firstChild.child(1).attrs.level,2)
  assert.equal(doc.firstChild.child(1).attrs.text,'Methods')
  assert.deepEqual(labels(doc),['[1]','[2]','[1]','1','1'])
  assert.equal(doc.lastChild.childCount,2)
  assert.equal(doc.lastChild.child(1).attrs.text,'[2] Author B')
  const saved=serialize(doc.toJSON(),defaults,[],'Test')
  assert.ok(schema.nodeFromJSON(readDocument(saved).content).eq(doc))
})

test('formula notation handles charges, subscripts and nested math',()=>{
  assert.equal(chemical('2H2O + SO4^2- + Cr^3+'),'2H₂O + SO₄²⁻ + Cr³⁺')
  assert.equal(chemical('Ca(OH)2'),'Ca(OH)₂')
  const math=JSON.stringify(equation('q_e = \\frac{(C_0-C_e)V}{m} + \\sqrt{x^2}'))
  for(const op of ['mfrac','msub','msqrt','msup'])assert.ok(math.includes(op))
  assert.throws(()=>equation('\\frac{x}'))
  assert.throws(()=>equation('x^'))
  assert.throws(()=>equation('\\unknown{a}'))
})
test('thesis numbering switches from front matter to chapter one',()=>{
  const thesis=newDocument(5)
  assert.match(thesis.content,/data-academic-index="contents"/)
  assert.deepEqual([0,1,2,3,4].map(i=>sheetLabel(i,thesis.layout)),['i','ii','iii','1','2'])
  assert.equal(sheetLabel(1,{...thesis.layout,numbering:'None'}),'')
})
test('footnote space moves the next line and resets on the new page',()=>{
  const flow=pageFlow(1000,100)
  assert.equal(flow.place(0,750,40),0)
  assert.equal(flow.fits(770),false)
  assert.equal(flow.place(750,770),274)
  assert.equal(flow.fits(1550),true)
})
test('Word receives static labels, source text and notes',async()=>{
  const doc=build(heading('Study'),para(field('figure','Trial','x')),
    para(text('See '),field('reference','','x'),field('citation','Source A','a'),field('footnote','Short note')),
    index('sources'))
  const flat=portableDocument(doc.toJSON())
  assert.ok(!JSON.stringify(flat).includes('academicField'))
  const buffer=await wordBuffer(flat)
  const {value}=await mammoth.extractRawText({buffer})
  for(const part of ['Figure 1. Trial','See Figure 1','Source A','Short note']) assert.ok(value.includes(part))
})
