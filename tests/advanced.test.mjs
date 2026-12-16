import test from 'node:test'
import assert from 'node:assert/strict'
import {parseDOCX} from '@docen/docx'
import {wordBuffer} from '../electron/word.cjs'
import {equation} from '../src/formulas.ts'
import {pageFlow} from '../src/pageFlow.ts'
import {getSchema} from '@tiptap/core'
import StarterKit from '@tiptap/starter-kit'
import {EditorState} from '@tiptap/pm/state'
import {ParagraphStyle,Columns} from '../src/ParagraphStyle.ts'
import {PageBreak} from '../src/PageBreak.ts'
import {applyFormat} from '../src/styles.ts'
import {readDocument,defaults,serialize} from '../src/document.ts'

const para=text=>({type:'paragraph',content:[{type:'text',text}]})
const split={type:'pageBreak',attrs:{section:{header:'Methods',footer:'Part two'}}}
const cols={type:'columns',attrs:{count:3},content:[para('Left'),para('Right')]}

test('native save preserves section and column nodes plus linked styles, updates and deletion',()=>{
  const schema=getSchema([StarterKit,ParagraphStyle,Columns,PageBreak])
  const doc=schema.nodeFromJSON({type:'doc',content:[para('Title'),split,cols]})
  const editor={schema,isEditable:true,state:EditorState.create({doc}),commands:{focus(){}},
    view:{dispatch(tr){editor.state=editor.state.apply(tr)}}}
  const sample={block:{widow:true},marks:{}}
  applyFormat(editor,sample,'save','Thesis')
  applyFormat(editor,sample,'apply','Thesis')
  applyFormat(editor,{...sample,block:{widow:true,indent:'12pt'}},'save','Thesis')
  const loaded=readDocument(serialize(editor.state.doc.toJSON(),defaults,[],'Test'))
  const reopened=schema.nodeFromJSON(loaded.content)
  reopened.check()
  assert.ok(reopened.eq(editor.state.doc))
  assert.equal(reopened.firstChild.attrs.indent,'12pt')
  assert.equal(reopened.child(1).attrs.section.footer,'Part two')
  assert.equal(reopened.lastChild.attrs.count,3)
  applyFormat(editor,sample,'delete','Thesis')
  assert.equal(editor.state.doc.firstChild.attrs.namedStyle,null)
  assert.equal(editor.state.doc.firstChild.attrs.indent,'12pt')
})

test('Word export carries sections, columns, cell properties and styled text',async()=>{
  const p=para('Results')
  p.attrs={widow:true}
  p.content[0].marks=[{type:'textStyle',attrs:{fontFamily:'Georgia',fontSize:'14pt',color:'#abcdef'}}]
  const cell={type:'tableHeader',attrs:{padding:5,vertical:'middle',shade:'#eeeeee',edge:'#222222',thickness:2},content:[p]}
  const table={type:'table',content:[{type:'tableRow',content:[cell]}]}
  const input={type:'doc',content:[p,split,cols,table]}
  const doc=await parseDOCX(await wordBuffer(input,{header:'Intro'}))
  const first=doc.content[0]
  assert.equal(first.attrs.sectionHeaders.default[0].content[0].text,'Intro')
  assert.equal(first.attrs.widowControl,true)
  assert.equal(first.content[0].marks[0].attrs.size,14)
  assert.equal(first.content[0].marks[0].attrs.color,'ABCDEF')
  assert.equal(doc.content[2].attrs.sectionProperties.columns.count,3)
  assert.equal(doc.attrs.sectionHeaders.default[0].content[0].text,'Methods')
  const attrs=doc.content.at(-1).content[0].content[0].attrs
  assert.equal(attrs.verticalAlign,'center')
  assert.equal(attrs.margins.left.size,75)
  assert.equal(attrs.borders.top.size,12)
  assert.equal(attrs.shading.fill,'EEEEEE')
})

test('paired lines move together with reserved note space',()=>{
  const flow=pageFlow(120,10)
  assert.equal(flow.keep(80,100),0)
  assert.equal(flow.keep(80,100,5),64)
  assert.equal(flow.place(80,90,5),0)
  assert.equal(flow.place(90,100),0)
  assert.equal(flow.count,2)
})

test('indexed roots, functions and calculus notation produce MathML',()=>{
  const math=JSON.stringify(equation('\\root{\\sin x}{3}+\\partial y'))
  for(const term of ['mroot','sin','∂'])assert.ok(math.includes(term))
  assert.throws(()=>equation('\\root{x}'),/braces/)
})
