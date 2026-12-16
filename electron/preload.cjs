const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('electron', {
  zotero:query=>ipcRenderer.invoke('zotero-search',query),
  draftIds:()=>ipcRenderer.invoke('draft-ids'),
  askSave:title=>ipcRenderer.invoke('ask-save',title),
  onCloseRequest:callback=>{
    const listener=()=>Promise.resolve().then(callback).then(
      result=>ipcRenderer.send('close-decision',result===true),
      ()=>ipcRenderer.send('close-decision',false))
    ipcRenderer.on('request-close',listener)
    ipcRenderer.send('close-ready')
    return ()=>ipcRenderer.off('request-close',listener)
  },
  backupCopy:token=>ipcRenderer.invoke('backup-copy',token),
  history: token => ipcRenderer.invoke('history',token),
  version: (token,id) => ipcRenderer.invoke('version',token,id),
  drafts: () => ipcRenderer.invoke('drafts'),
  readDraft: id => ipcRenderer.invoke('draft',id),
  fullscreen: enabled => ipcRenderer.invoke('fullscreen',enabled),
  platform: process.platform,
  saveFile: (content, token, options) => ipcRenderer.invoke('save-file', content, token, options),
  openFile: recent => ipcRenderer.invoke('open-file', recent),
  pickImage: () => ipcRenderer.invoke('pick-image'),
  exportDocx: (doc,layout,backup) => ipcRenderer.invoke('export-docx', doc,layout,backup),
  releaseFile: token => ipcRenderer.invoke('release-file', token),
  markdown: doc => ipcRenderer.invoke('markdown', doc),
  exportPdf: backup => ipcRenderer.invoke('export-pdf',backup),
  exportText: (content, ext,backup) => ipcRenderer.invoke('export-text', content, ext,backup),
  recentFiles: () => ipcRenderer.invoke('recent-files'),
  writeAutosave: (id, content) => ipcRenderer.invoke('write-autosave', id, content),
  readAutosave: () => ipcRenderer.invoke('read-autosave'),
  clearAutosave: id => ipcRenderer.invoke('clear-autosave', id),
  windowMinimize: () => ipcRenderer.invoke('window-minimize'),
  windowMaximize: () => ipcRenderer.invoke('window-maximize'),
  windowClose: () => ipcRenderer.invoke('window-close'),
})
