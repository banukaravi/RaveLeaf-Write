// Electron-only integration test. Use a disposable profile and native window.
// Dialog responses are scripted so this never writes to a user-selected file.
const {app,BrowserWindow,dialog}=require('electron')
const path=require('node:path')
const os=require('node:os')
const fs=require('node:fs')
const assert=require('node:assert/strict')
const {once}=require('node:events')
const {setTimeout:delay}=require('node:timers/promises')
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'raveleaf-desktop-'))
app.setPath('appData',dir)
app.setPath('userData',dir)
app.setPath('sessionData',dir)
const drafts=path.join(dir,'drafts')
fs.mkdirSync(drafts)
const content=[]
for(let n=1;n<=125;n++){
  if(n>1)content.push({type:'pageBreak'})
  content.push({type:'paragraph',content:[{type:'text',text:'Chapter '+n}]})
}
fs.writeFileSync(path.join(drafts,'research.json'),JSON.stringify({name:'Thesis',version:1,content:{type:'doc',content}}))
const out=path.join(dir,'saved.myeditor')
const decisions=[2,0,1]
dialog.showMessageBox=async(_,options)=>{
  assert.deepEqual(options.buttons,['Save',"Don't Save",'Cancel'])
  return {response:decisions.shift()}
}
dialog.showMessageBoxSync=(_,options)=>options.buttons[0]==='Reopen editor'?0:1
dialog.showSaveDialog=async()=>({filePath:out,canceled:false})
const index=path.join(__dirname,'..','dist','index.html')
BrowserWindow.prototype.loadURL=function(){return this.webContents.loadFile(index)}
const timeout=setTimeout(()=>{console.error('Desktop test timed out');app.exit(1)},90000)
app.once('browser-window-created',(_,win)=>{
  win.hide()
  const wc=win.webContents
  const js=expression=>wc.executeJavaScript(expression,true)
  async function waitFor(expression){
    for(let i=0;i<200;i++){if(await js(expression))return;await delay(50)}
    throw Error('Desktop state not reached: '+expression)
  }
  async function run(){
    await once(wc,'did-finish-load')
    await waitFor("document.querySelectorAll('.paper').length===125")
    await js("document.querySelector('.doc-tab-new').click()")
    await waitFor("document.querySelectorAll('.doc-tab').length===2")
    await js("document.querySelector('.ProseMirror').focus();document.execCommand('insertText',false,'Recovery check')")
    await waitFor("document.querySelector('.draft-stamp')!==null")
    const reloaded=once(wc,'did-finish-load')
    wc.forcefullyCrashRenderer()
    await reloaded
    await waitFor("document.querySelectorAll('.doc-tab').length===2")
    await js("Array.from(document.querySelectorAll('.doc-tab button:first-child')).find(b=>b.textContent.includes('Thesis')).click()")
    await waitFor("document.querySelectorAll('.paper').length===125")
    win.close()
    await waitFor("!document.querySelector('#root').inert")
    await delay(150)
    assert.equal(decisions.length,2)
    await js("document.querySelector('.doc-tab.current button:last-child').click()")
    await waitFor("document.querySelectorAll('.doc-tab').length===1 && document.querySelector('.ProseMirror').textContent.includes('Recovery check')")
    assert.equal(JSON.parse(fs.readFileSync(out,'utf8')).content.content.at(-1).content[0].text,'Chapter 125')
    const done=once(win,'closed')
    win.close()
    await done
    assert.equal(decisions.length,0)
    assert.deepEqual(fs.readdirSync(drafts),[])
    clearTimeout(timeout)
    console.log('PASS: 125 rendered pages, typing, renderer crash, restart, cancel, save and discard')
    app.exit(0)
  }
  run().catch(error=>{console.error(error);app.exit(1)})
})
app.on('will-quit',()=>clearTimeout(timeout))
require('../electron/main.cjs')
