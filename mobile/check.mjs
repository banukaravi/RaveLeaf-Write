import {JSDOM} from 'jsdom'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {setTimeout as delay} from 'node:timers/promises'
const dom=new JSDOM('<div id="root"></div>',{url:'https://localhost/',runScripts:'outside-only',pretendToBeVisual:true})
const w=dom.window
const d=w.document
w.matchMedia=()=>({matches:false})
w.ResizeObserver=class{observe(){} disconnect(){} unobserve(){}}
w.HTMLElement.prototype.scrollIntoView=()=>{}
w.Range.prototype.getClientRects=()=>[]
w.Range.prototype.getBoundingClientRect=()=>new w.DOMRect()
const el=s=>d.querySelector(s)
async function click(label){
  const button=[...d.querySelectorAll('button')].find(b=>b.textContent===label||b.getAttribute('aria-label')===label)
  assert.ok(button,label)
  button.click()
  await delay(100)
}
try{
  const entry=fs.readFileSync('dist/index.html','utf8').match(/src="\.\/(assets\/[^"]+\.js)"/)[1]
  w.eval(fs.readFileSync('dist/'+entry,'utf8'))
  await delay(100)
  await click('New document')
  const editor=el('.ProseMirror')
  assert.ok(editor)
  editor.querySelector('p').textContent='Mobile draft'
  await delay(100)
  await click('Academic')
  assert.ok(el('.academic-bar'))
  await click('Documents')
  await click('Untitled document')
  assert.match(el('.ProseMirror').textContent,/Mobile draft/)
  await click('Documents')
  await click('Science thesis')
  assert.ok(el('[data-chapter-label]'))
  console.log('PASS: mobile editing, academic ribbon, local save, reopen, thesis template')
}finally{w.close()}
