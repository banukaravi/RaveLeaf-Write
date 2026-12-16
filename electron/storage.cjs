const fs = require('node:fs')
const path = require('node:path')
const {randomUUID, createHash} = require('node:crypto')

function replace(file, data, backup = false) {
  const temp = path.join(path.dirname(file), '.' + randomUUID() + '.tmp')
  try {
    fs.writeFileSync(temp, data, {flag: 'wx', flush: true, mode: 0o600})
    if (backup && fs.existsSync(file)) {
      replace(file + '.bak', fs.readFileSync(file))
    }
    fs.renameSync(temp, file)
  } finally {
    fs.rmSync(temp, {force: true})
  }
}

const fingerprint = data => createHash('sha256').update(data).digest('hex')
function documents(directory) {
  const handles = new Map()
  const drafts = path.join(directory, 'drafts')
  fs.mkdirSync(drafts, {recursive: true})
  function draft(id) {
    if (!/^[a-z0-9-]{1,64}$/i.test(id)) throw Error('Invalid recovery ID')
    return id === 'legacy' ? path.join(directory,'autosave.json') : path.join(drafts, id + '.json')
  }
  function draftIds() {
    const ids=fs.readdirSync(drafts).filter(f=>/^[a-z0-9-]{1,64}\.json$/i.test(f) && f!=='legacy.json').map(f=>f.slice(0,-5))
    if(fs.existsSync(draft('legacy')))ids.push('legacy')
    return ids
  }
  function identity(filePath) {
    const full=path.resolve(filePath)
    return process.platform==='win32'?full.toLowerCase():full
  }
  function historyFolder(filePath){
    return path.join(directory,'versions',fingerprint(identity(filePath)))
  }
  function historyFiles(filePath){
    const folder=historyFolder(filePath)
    if(!fs.existsSync(folder))return []
    return fs.readdirSync(folder).filter(name=>/^\d{13}-[a-f0-9-]{36}\.json$/.test(name)).sort().reverse()
  }
  function authorizedPath(token){
    const file=handles.get(token)?.filePath
    if(!file)throw Error('Open the document before viewing versions.')
    return file
  }
  function checkDestination(filePath) {
    if([...handles.values()].some(h=>identity(h.filePath)===identity(filePath)))
      throw Error('This file is already open. Choose a different name or use Save in its tab.')
  }
  function authorize(filePath, data) {
    const token = randomUUID()
    handles.set(token, {filePath, hash: fingerprint(data)})
    return {token, filePath}
  }
  return {
    open(filePath) {
      const content = fs.readFileSync(filePath, 'utf8')
      return {content, ...authorize(filePath, content)}
    },
    backupCopy(token) {
      const file=authorizedPath(token)+'.bak'
      try {
        const stat=fs.lstatSync(file)
        if(!stat.isFile())return null
        return fs.readFileSync(file,'utf8')
      } catch(error) { if(error.code==='ENOENT')return null;throw error }
    },
    history(token) {
      const file=authorizedPath(token)
      return historyFiles(file).map(id=>({id,date:Number(id.slice(0,13)),bytes:fs.statSync(path.join(historyFolder(file),id)).size}))
    },
    version(token,id){
      const file=authorizedPath(token)
      if(!historyFiles(file).includes(id))throw Error('This version is unavailable.')
      return fs.readFileSync(path.join(historyFolder(file),id),'utf8')
    },
    exportCopy(filePath,data,ext,backup=true){
      if(!['pdf','docx','html','txt','md'].includes(ext)||path.extname(filePath).toLowerCase()!=='.'+ext)
        throw Error('Choose a file with the correct extension.')
      checkDestination(filePath)
      replace(filePath,data,backup)
    },
    save(content, token, chosenPath, settings={}) {
      const handle = handles.get(token)
      const filePath = chosenPath || handle?.filePath
      if (!filePath || !/\.(json|myeditor)$/i.test(filePath)) throw Error('Choose a .myeditor or .json file.')
      if (!chosenPath && (!fs.existsSync(filePath) || fingerprint(fs.readFileSync(filePath)) !== handle.hash)) {
        throw Error('File changed outside RaveLeaf Write. Use Save As to keep both versions.')
      }
      if(chosenPath)checkDestination(chosenPath)
      const keep=[0,5,10,25,50].includes(settings?.versions)?settings.versions:10
      let savedVersion
      if(keep && fs.existsSync(filePath)){
        const folder=historyFolder(filePath)
        fs.mkdirSync(folder,{recursive:true})
        const latest=historyFiles(filePath)[0]
        const time=Math.max(Date.now(),Number(latest?.slice(0,13)||0)+1)
        savedVersion=path.join(folder,time+'-'+randomUUID()+'.json')
        replace(savedVersion,fs.readFileSync(filePath))
      }
      replace(filePath, content, settings?.backup!==false)
      if(savedVersion){
        // Cleanup is best effort. A committed save must still return its handle.
        try {
          for(const name of historyFiles(filePath).slice(keep)) fs.rmSync(path.join(historyFolder(filePath),name))
        } catch(error){console.warn('History cleanup failed',error.message)}
      }
      handles.delete(token)
      return authorize(filePath, content)
    },
    releaseAll(){ handles.clear() },
    release(token) { handles.delete(token) },
    write(id, content) { replace(draft(id), content) },
    clear(id) { fs.rmSync(draft(id), {force:true}) },
    draftIds,
    draftInfo(){
      return draftIds().map(id=>{
        let info={mtimeMs:0,size:0}
        let name='Unreadable draft'
        try{
          info=fs.statSync(draft(id))
          const data=JSON.parse(fs.readFileSync(draft(id),'utf8'))
          name=typeof data.name==='string'?data.name:'Untitled document'
        }catch { /* Leave the original draft untouched. */ }
        return {id,date:info.mtimeMs,bytes:info.size,name}
      }).sort((a,b)=>b.date-a.date)
    },
    readDraft(id){return fs.readFileSync(draft(id),'utf8')},
    recover() {
      return draftIds().map(id => {
        try { return {id, content:fs.readFileSync(draft(id),'utf8')} }
        catch { return {id,error:'Unreadable draft'} }
      })
    },
  }
}
module.exports = {documents, replace}
