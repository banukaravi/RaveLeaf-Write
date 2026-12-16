import test from 'node:test'
import assert from 'node:assert/strict'
import {EventEmitter} from 'node:events'
import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import {start} from '../electron/diagnostics.cjs'

test('verbose mode keeps the tab request and error after a renderer crash',t=>{
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'editor-log-'))
  t.after(()=>fs.rmSync(dir,{recursive:true,force:true}))
  const app=new EventEmitter()
  const wc=new EventEmitter()
  const before=new Set(process.listeners('uncaughtExceptionMonitor'))
  start(app,dir).watch(wc)
  t.after(()=>{
    for(const f of process.listeners('uncaughtExceptionMonitor')){
      if(!before.has(f))process.off('uncaughtExceptionMonitor',f)
    }
  })
  wc.emit('console-message',{level:'info',message:'unrelated debug data'})
  wc.emit('console-message',{level:'info',message:'[tabs] new requested, total=1'})
  wc.emit('console-message',{level:'error',message:'NotFoundError\n at removeChild data:image/png;base64,AAAA',sourceId:'App.tsx',lineNumber:36})
  wc.emit('render-process-gone',{}, {reason:'crashed',exitCode:7})
  const log=fs.readFileSync(path.join(dir,'my-editor.log'),'utf8')
  assert.match(log,/new requested[\s\S]*NotFoundError[\s\S]*App.tsx:36[\s\S]*crashed exit=7/)
  assert.doesNotMatch(log,/unrelated|AAAA/)
})
