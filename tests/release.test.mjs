import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import asar from '@electron/asar'
import verify from '../scripts/verify-package.cjs'
import notices from '../scripts/notices.cjs'

test('published notices match dependencies and runtime',()=>{
  notices.check()
  const manifest=JSON.parse(fs.readFileSync('package.json','utf8'))
  assert.equal(manifest.license,'MIT')
  assert.equal(manifest.build.afterPack,'./scripts/verify-package.cjs')
  const text=fs.readFileSync('THIRD_PARTY_NOTICES.md','utf8')
  for (const name of Object.keys(manifest.dependencies)) assert.ok(text.includes(name+'@'),name)
  assert.match(text,/MIT option selected/)
  assert.match(text,/Jean-loup Gailly and Mark Adler/)
})

test('packaging check rejects altered or missing notices',async t=>{
  const appOutDir=fs.mkdtempSync(path.join(os.tmpdir(),'raveleaf-write-release-'))
  t.after(()=>fs.rmSync(appOutDir,{recursive:true,force:true}))
  fs.mkdirSync(path.join(appOutDir,'resources'))
  const src=path.join(appOutDir,'fixture')
  for(const name of ['dist/index.html','electron/main.cjs','electron/preload.cjs','node_modules/react/package.json']){
    const dest=path.join(src,name)
    fs.mkdirSync(path.dirname(dest),{recursive:true})
    fs.writeFileSync(dest,name.endsWith('package.json')?fs.readFileSync(name):'fixture')
  }
  await asar.createPackage(src,path.join(appOutDir,'resources','app.asar'))
  const {build}=JSON.parse(fs.readFileSync('package.json','utf8'))
  for(const {from,to,filter} of build.extraFiles){
    fs.mkdirSync(path.join(appOutDir,to))
    for(const name of filter){
      const target=path.join(appOutDir,to,name)
      fs.mkdirSync(path.dirname(target),{recursive:true})
      fs.copyFileSync(path.join(from,name),target)
    }
  }
  fs.copyFileSync('node_modules/electron/LICENSE',path.join(appOutDir,'LICENSE.electron.txt'))
  assert.throws(()=>verify({appOutDir}),/LICENSES.chromium.html/)
  fs.writeFileSync(path.join(appOutDir,'LICENSES.chromium.html'),'Chromium license fixture')
  verify({appOutDir})
  fs.appendFileSync(path.join(appOutDir,'legal','LICENSE'),'changed')
  assert.throws(()=>verify({appOutDir}),/Incorrect packaged notice/)
})
