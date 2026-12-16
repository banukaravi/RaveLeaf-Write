export const labels = {
  new:'New document',open:'Open document',save:'Save',saveAs:'Save as',close:'Close tab',
  find:'Find',replace:'Replace',print:'Print',focus:'Fullscreen focus',fold:'Collapse ribbon',
  settings:'Settings',history:'Version history',pdf:'Export PDF',
}
export type Action=keyof typeof labels
export const hotkeys:Record<Action,string>={
  new:'Ctrl+N',open:'Ctrl+O',save:'Ctrl+S',saveAs:'Ctrl+Shift+S',close:'Ctrl+W',
  find:'Ctrl+F',replace:'Ctrl+H',print:'Ctrl+P',focus:'F11',fold:'Ctrl+F1',
  settings:'Ctrl+,',history:'Ctrl+Shift+H',pdf:'Ctrl+Shift+P',
}
export const tools=['format','insert','layout','academic','review','view'] as const
export type Tool=typeof tools[number]
export type Preferences={
  backup:boolean;versions:number;interval:number;autoSave:boolean;contrast:boolean;large:boolean
  shortcuts:Record<Action,string>; order:Tool[]; hidden:Tool[];paperLight:boolean
}
export const initial:Preferences={
  backup:true,versions:10,interval:1500,autoSave:false,contrast:false,large:false,
  shortcuts:hotkeys,order:[...tools],hidden:[],paperLight:false,
}
export const intervals=[1500,5000,15000,30000,60000,120000,300000]
export const limits=[0,5,10,25,50]
export const choices=[...Object.values(hotkeys),'F2','F4','F6','F7','F8','F9','Ctrl+Alt+N','Ctrl+Alt+O','Ctrl+Alt+S','Ctrl+Alt+F','Ctrl+Alt+P','Ctrl+Alt+H']
export function assign(p:Preferences,action:Action,key:string){
  if(!choices.includes(key))return p
  const shortcuts={...p.shortcuts}
  const previous=(Object.keys(labels) as Action[]).find(id=>shortcuts[id]===key)
  if(previous)shortcuts[previous]=shortcuts[action]
  shortcuts[action]=key
  return {...p,shortcuts}
}
export function parsePreferences(raw:string|null):Preferences{
  if(!raw)return initial
  try{
    const data=JSON.parse(raw)
    let p={...initial}
    for(const key of ['backup','autoSave','contrast','large','paperLight'] as const){
      if(typeof data[key]==='boolean')p[key]=data[key]
    }
    if(intervals.includes(data.interval))p.interval=data.interval
    if(limits.includes(data.versions))p.versions=data.versions
    if(Array.isArray(data.hidden))p.hidden=tools.filter(key=>data.hidden.includes(key))
    if(Array.isArray(data.order)&&data.order.length===tools.length&&tools.every(key=>data.order.includes(key)))p.order=data.order
    for(const id of Object.keys(labels) as Action[])p=assign(p,id,data.shortcuts?.[id])
    return p
  }catch{return initial}
}
export function shortcut(event:Pick<KeyboardEvent,'ctrlKey'|'metaKey'|'shiftKey'|'altKey'|'key'|'isComposing'>,prefs:Preferences){
  if(event.isComposing)return
  const key=(event.ctrlKey||event.metaKey?'Ctrl+':'')+(event.altKey?'Alt+':'')+(event.shiftKey?'Shift+':'')+event.key.toUpperCase()
  return (Object.keys(labels) as Action[]).find(id=>prefs.shortcuts[id]===key)
}
