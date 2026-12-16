const { app, BrowserWindow, ipcMain, dialog } = require('electron')
const path = require('path')
const fs = require('fs')

const isDev = !app.isPackaged
// Reuse the profile selected by the previous build, including its recovery drafts.
const legacyProfiles = isDev ? ['my-editor'] : ['MyEditor', 'ManuLeaf']
const legacy = legacyProfiles.map(name => path.join(app.getPath('appData'), name))
  .find(folder => fs.existsSync(folder) && fs.statSync(folder).isDirectory())
const currentProfile = app.getPath('userData')
if (legacy && !fs.existsSync(path.join(currentProfile, 'drafts'))) app.setPath('userData', legacy)
if (process.platform === 'win32') app.setAppUserModelId('org.raveleaf.write')
const diagnostics = isDev && process.argv.includes('--verbose')
  ? require('./diagnostics.cjs').start(app, path.join(__dirname, '..', 'logs'))
  : null
const RECENT_PATH = path.join(app.getPath('userData'), 'recent-files.json')
const {documents} = require('./storage.cjs')
const {wordBuffer,wordTree,wordLayout} = require('./word.cjs')
const store = documents(app.getPath('userData'))
const native = {name: 'RaveLeaf Write', extensions: ['myeditor', 'json']}

let mainWindow = null

function readRecent() {
  try {
    const items=JSON.parse(fs.readFileSync(RECENT_PATH,'utf8'))
    return Array.isArray(items)?items.filter(item=>typeof item==='string'):[]
  } catch { return [] }
}
function writeRecent(list) {
  try { fs.writeFileSync(RECENT_PATH, JSON.stringify(list, null, 2), 'utf8') } catch {}
}
function addRecent(filePath) {
  const list = readRecent().filter(p => p !== filePath)
  list.unshift(filePath)
  writeRecent(list.slice(0, 10))
}

function createWindow() {
  mainWindow = new BrowserWindow({
    title:'RaveLeaf Write',icon:path.join(__dirname,process.platform==='win32'?'raveleaf-write.ico':'raveleaf-write.png'),
    width: 1400,
    height: 900,
    minWidth: 900,
    minHeight: 600,
    frame: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      spellcheck: true,
    },
  })

  // Keep Ctrl+W and F11 under the editor's configurable keyboard handler.
  if(process.platform!=='darwin')mainWindow.removeMenu()
  diagnostics?.watch(mainWindow.webContents)
  if (isDev) {
    mainWindow.loadURL('http://localhost:5173')
  } else {
    mainWindow.loadFile(path.join(__dirname, '..', 'dist', 'index.html'))
  }

  const wc = mainWindow.webContents
  wc.setWindowOpenHandler(() => ({action:'deny'}))
  wc.on('will-navigate', event => event.preventDefault())
  wc.on('context-menu', (_, p) => {
    if (!p.isEditable) return
    const suggestions = (p.dictionarySuggestions || []).map(label => ({label, click: () => wc.replaceMisspelling(label)}))
    const edit = ['undo','redo','cut','copy','paste','selectAll'].map(role => ({role}))
    require('electron').Menu.buildFromTemplate([...suggestions,...edit]).popup({window:mainWindow})
  })
  const win=mainWindow
  let ready=false
  let closing=false
  function onReady(event) { if(event.sender===wc)ready=true }
  function onDecision(event,accepted) {
    if(event.sender!==wc || !closing)return
    closing=false
    if(accepted===true)win.destroy()
  }
  ipcMain.on('close-ready',onReady)
  ipcMain.on('close-decision',onDecision)
  wc.on('did-navigate',()=>{ready=closing=false;store.releaseAll()})
  wc.on('render-process-gone',(_,details)=>{
    ready=closing=false
    store.releaseAll()
    if(win.isDestroyed() || details.reason==='clean-exit')return
    const choice=dialog.showMessageBoxSync(win,{
      type:'warning',buttons:['Reopen editor','Close'],defaultId:0,cancelId:1,
      message:'The editor stopped unexpectedly.',
      detail:'Reopen to restore the latest recovery drafts. Changes since the last recovery copy may be lost.',
    })
    if(win.isDestroyed())return
    if(choice===0)wc.reload()
    else win.destroy()
  })
  win.on('closed',()=>{
    ipcMain.off('close-ready',onReady)
    ipcMain.off('close-decision',onDecision)
  })
  win.on('close',event=>{
    if(!ready || wc.isDestroyed() || wc.isCrashed())return
    event.preventDefault()
    if(!closing){
      closing=true
      wc.send('request-close')
    }
  })
  wc.on('will-prevent-unload', event => {
    if (dialog.showMessageBoxSync(mainWindow, {
      type:'warning', buttons:['Keep editing','Close without saving'], cancelId:0, defaultId:0,
      message:'You have unsaved documents. Close anyway?',
      detail:'Only the most recent recovery copies may be available next time.'
    }) === 1) event.preventDefault()
  })
  mainWindow.on('closed', () => { mainWindow = null })
}

ipcMain.handle('window-minimize', () => mainWindow?.minimize())
ipcMain.handle('window-maximize', () => {
  if (!mainWindow) return
  if (mainWindow.isMaximized()) mainWindow.unmaximize()
  else mainWindow.maximize()
})
ipcMain.handle('window-close', () => mainWindow?.close())

ipcMain.handle('ask-save',async (_,title)=>{
  const choice=await dialog.showMessageBox(mainWindow,{
    type:'question',title:'RaveLeaf Write',message:'Save changes to "'+title+'"?',
    detail:'If you choose Don’t Save, the unsaved changes and recovery draft will be discarded.',
    buttons:['Save',"Don't Save",'Cancel'],defaultId:0,cancelId:2,
  })
  return ['save','discard','cancel'][choice.response]
})
ipcMain.handle('draft-ids',()=>store.draftIds())
ipcMain.handle('backup-copy',(_,token)=>store.backupCopy(token))
ipcMain.handle('history',(_,token)=>store.history(token))
ipcMain.handle('version',(_,token,id)=>store.version(token,id))
ipcMain.handle('drafts',()=>store.draftInfo())
ipcMain.handle('draft',(_,id)=>store.readDraft(id))
ipcMain.handle('fullscreen',(_,enabled)=>mainWindow?.setFullScreen(enabled===true))

ipcMain.handle('save-file', async (_, content, token, options) => {
  let chosen
  if (!token) {
    const result = await dialog.showSaveDialog(mainWindow, {defaultPath:'Document.myeditor', filters:[native]})
    if (result.canceled || !result.filePath) return {saved:false}
    chosen = result.filePath
  }
  const saved = store.save(content, token, chosen,options)
  addRecent(saved.filePath)
  return {saved:true, ...saved}
})
ipcMain.handle('release-file', (_, token) => store.release(token))
ipcMain.handle('open-file', async (_, recent) => {
  if (recent && !readRecent().includes(recent)) throw Error('File no longer in recent list.')
  const file = recent || (await dialog.showOpenDialog(mainWindow, {properties:['openFile'],filters:[
    {name:'Documents',extensions:['myeditor','json','docx','txt','html','htm','bak']},native
  ]})).filePaths[0]
  if (!file) return {opened:false}
  const ext = path.extname(file).toLowerCase()
  if (!['.myeditor','.json','.bak','.docx','.html','.htm','.txt'].includes(ext)) throw Error('Unsupported file')
  let data
  if (ext === '.docx') {
    const buffer=fs.readFileSync(file)
    const result = await require('mammoth').convertToHtml({buffer})
    const layout=await wordLayout(buffer).catch(()=>({}))
    data = {layout,content:result.value, kind:'html', warning:'Word import is approximate. Check layout, images and lists.'}
  } else if (['.txt','.htm','.html'].includes(ext)) {
    data = {content:fs.readFileSync(file,'utf8'), kind:ext === '.txt' ? 'text':'html'}
  } else if (ext === '.bak') {
    data = {content:fs.readFileSync(file,'utf8')}
  } else data = store.open(file)
  addRecent(file)
  return {opened:true, filePath:file, ...data}
})
ipcMain.handle('zotero-search',(_,query)=>require('./zotero.cjs').search(query))
ipcMain.handle('export-docx', async (_, doc, layout, backup) => {
  const {filePath} = await dialog.showSaveDialog(mainWindow,{defaultPath:'Document.docx',filters:[{name:'Word',extensions:['docx']}]})
  if (!filePath) return {saved:false}
  store.exportCopy(filePath,await wordBuffer(doc,layout),'docx',backup)
  return {saved:true,filePath}
})
ipcMain.handle('markdown',async (_, doc) => (await import('@docen/docx')).generateMarkdown(wordTree(doc)))

ipcMain.handle('export-pdf', async (event,backup) => {
  const win = BrowserWindow.fromWebContents(event.sender)
  if (!win) return { saved: false }
  const { canceled, filePath } = await dialog.showSaveDialog(mainWindow,{
    title: 'Export as PDF',
    defaultPath: 'document.pdf',
    filters: [{ name: 'PDF', extensions: ['pdf'] }],
  })
  if (canceled || !filePath) return { saved: false }
  const pdfData = await win.webContents.printToPDF({
    printBackground: true,
    preferCSSPageSize: true,
    margins: {top:0, bottom:0, left:0, right:0},
  })
  store.exportCopy(filePath,pdfData,'pdf',backup)
  return { saved: true, filePath }
})

ipcMain.handle('export-text', async (_event, content, ext,backup) => {
  const filters = {
    html: [{ name: 'HTML', extensions: ['html'] }],
    md: [{ name: 'Markdown', extensions: ['md'] }],
    txt: [{ name: 'Plain text', extensions: ['txt'] }],
  }
  const { canceled, filePath } = await dialog.showSaveDialog(mainWindow,{
    title: 'Export as ' + ext,
    defaultPath: 'document.' + ext,
    filters: filters[ext] || filters.txt,
  })
  if (canceled || !filePath) return { saved: false }
  store.exportCopy(filePath,content,ext,backup)
  return { saved: true, filePath }
})

ipcMain.handle('recent-files', () => readRecent())

ipcMain.handle('write-autosave', (_, id, data) => store.write(id, data))
ipcMain.handle('read-autosave', () => store.recover())
ipcMain.handle('clear-autosave', (_, id) => store.clear(id))

ipcMain.handle('pick-image', async () => {
  const { canceled, filePaths } = await dialog.showOpenDialog({
    title: 'Pick an image',
    properties: ['openFile'],
    filters: [{ name: 'Images', extensions: ['png', 'jpg', 'jpeg', 'gif', 'webp'] }],
  })
  if (canceled || filePaths.length === 0) return { picked: false }
  const filePath = filePaths[0]
  const data = fs.readFileSync(filePath)
  const ext = path.extname(filePath).slice(1).toLowerCase()
  const mime = ext === 'jpg' ? 'jpeg' : ext
  const dataUrl = 'data:image/' + mime + ';base64,' + data.toString('base64')
  return { picked: true, dataUrl, filePath }
})

app.whenReady().then(() => {
  createWindow()
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})
