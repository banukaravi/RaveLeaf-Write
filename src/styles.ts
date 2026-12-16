import type { Editor } from '@tiptap/core'

const marks=['bold','italic','strike','underline','textStyle','highlight','superscript','subscript']
const properties=['lineHeight','before','after','indent','first','textAlign','widow']
export type Format={
  block:Record<string,unknown>
  marks:Record<string,Record<string,unknown>>
}
export type NamedStyle=Format & {name:string}

export function capture(editor:Editor):Format{
  const source=editor.getAttributes(editor.isActive('heading')?'heading':'paragraph')
  return {
    block:Object.fromEntries(properties.map(key=>[key,source[key]??null])),
    marks:Object.fromEntries(marks.filter(key=>editor.isActive(key)).map(key=>[key,editor.getAttributes(key)]))
  }
}

export function stylesOf(editor:Editor):NamedStyle[]{
  const list=editor.state.doc.attrs.styles
  return Array.isArray(list)?list.filter(s=>typeof s?.name==='string' && s.block && s.marks):[]
}

// Only touch visual marks. Links, comments, bookmarks and revision IDs stay in place.
export function applyFormat(editor:Editor,format:Format,mode:'paint'|'apply'|'save'|'delete',name?:string,paragraph=true){
  if(!editor.isEditable)return
  const {doc,tr,selection}=editor.state
  const library=mode==='save'||mode==='delete'
  if(library){
    const styles=stylesOf(editor).filter(s=>s.name!==name)
    if(mode==='save')styles.push({...format,name:name!})
    tr.setDocAttribute('styles',styles)
  }
  const {from,to}=selection
  const visual=marks.flatMap(key=>format.marks[key]?[editor.schema.marks[key].create(format.marks[key])]:[])
  function paint(start:number,end:number){
    if(start>=end)return
    for(const key of marks){
      const type=editor.schema.marks[key]
      if(type)tr.removeMark(start,end,type)
    }
    for(const mark of visual)tr.addMark(start,end,mark)
  }
  doc.descendants((node,pos)=>{
    if(!['paragraph','heading'].includes(node.type.name))return !node.isTextblock
    const end=pos+node.nodeSize-1
    if(library?node.attrs.namedStyle!==name:pos>=to||end<from)return false
    if(mode==='delete'){tr.setNodeAttribute(pos,'namedStyle',null);return false}
    if(paragraph){
      const attrs={...node.attrs,namedStyle:name??null}
      for(const key of properties)Object.assign(attrs,{[key]:format.block[key]})
      tr.setNodeMarkup(pos,undefined,attrs)
    }
    if(mode!=='paint')paint(pos+1,end)
    return false
  })
  if(mode==='paint')paint(from,to)
  if(selection.empty && !library){
    const existing=editor.state.storedMarks??selection.$from.marks()
    tr.setStoredMarks([...existing.filter(mark=>!marks.includes(mark.type.name)),...visual])
  }
  editor.view.dispatch(tr)
  if(!library)editor.commands.focus()
}
