import Image from '@tiptap/extension-image'
import TableCell from '@tiptap/extension-table-cell'
import TableHeader from '@tiptap/extension-table-header'
import { Plugin } from '@tiptap/pm/state'

export const positions=['left','center','right','wrap-left','wrap-right']
function imageStyle(width:unknown, position:string) {
  const size=Number(width)>0?'width:'+Number(width)+'px;':position?.startsWith('wrap-')?'width:42%;':''
  if(position==='wrap-left')return size+'float:left;margin-right:14px'
  if(position==='wrap-right')return size+'float:right;margin-left:14px'
  if(position==='right')return size+'margin-left:auto'
  if(position==='center')return size+'margin-inline:auto'
  return size
}
export const Picture=Image.extend({
  addAttributes(){
    return {...this.parent?.(),width:{default:null,parseHTML:el=>parseInt(el.getAttribute('width')||'')||null},
      position:{default:'left',parseHTML:el=>el.getAttribute('data-position')||'left'}}
  },
  renderHTML({HTMLAttributes}){
    const {position,width,...attrs}=HTMLAttributes
    return ['img',{...attrs,width,'data-position':position,style:imageStyle(width,position)}]
  },
  addNodeView(){
    return ({node,editor,getPos})=>{
      const dom=document.createElement('div')
      dom.className='picture'
      dom.style.cssText=imageStyle(node.attrs.width,node.attrs.position)
      const img=document.createElement('img')
      img.src=node.attrs.src
      img.alt=node.attrs.alt||''
      img.draggable=false
      dom.append(img)
      for(const corner of ['nw','ne','sw','se']){
        const grip=document.createElement('span')
        grip.className='resize-grip '+corner
        grip.title='Drag to resize proportionally'
        grip.onpointerdown=e=>{
          if(!editor.isEditable || !dom.offsetWidth)return
          e.preventDefault()
          e.stopPropagation()
          grip.setPointerCapture(e.pointerId)
          const start=e.clientX
          const width=dom.offsetWidth
          const scale=dom.getBoundingClientRect().width/width
          const original=dom.style.width
          const direction=corner.endsWith('w')?-1:1
          grip.onpointermove=move=>{
            const limit=dom.parentElement!.clientWidth
            const target=width+direction*(move.clientX-start)/scale
            dom.style.width=Math.min(limit,Math.max(32,Math.round(target)))+'px'
          }
          grip.onpointercancel=()=>{grip.onpointermove=null;dom.style.width=original}
          grip.onpointerup=()=>{
            grip.onpointermove=null
            const pos=getPos()
            if(typeof pos==='number') editor.chain().focus().setNodeSelection(pos).updateAttributes('image',{width:dom.offsetWidth}).run()
          }
        }
        dom.append(grip)
      }
      return {dom,stopEvent:event=>event.target instanceof Element && event.target.classList.contains('resize-grip'),ignoreMutation:()=>true}
    }
  },
  addProseMirrorPlugins(){
    const editor=this.editor
    return [new Plugin({props:{handleDrop(view,event){
      const images=Array.from(event.dataTransfer?.files||[]).filter(f=>/^image\/(png|jpeg|gif|webp)$/i.test(f.type))
      if(!images.length || !editor.isEditable)return false
      const pos=view.posAtCoords({left:event.clientX,top:event.clientY})?.pos??view.state.selection.from
      const doc=view.state.doc
      void Promise.all(images.map(file=>new Promise<string>((resolve,reject)=>{
        const reader=new FileReader()
        reader.onload=()=>resolve(String(reader.result))
        reader.onerror=reject
        reader.readAsDataURL(file)
      }))).then(sources=>{
        if(view.isDestroyed || !editor.isEditable)return
        editor.chain().focus().insertContentAt(view.state.doc===doc?pos:view.state.selection.from,
          sources.map((src,i)=>({type:'image',attrs:{src,alt:images[i].name}}))).run()
      }).catch(()=>alert('Cannot insert the dropped image.'))
      return true
    }}})]
  }
})
const cellStyle={
  vertical:{default:null,parseHTML:(el:HTMLElement)=>el.style.verticalAlign||null,
    renderHTML:({vertical}:Record<string,string>)=>['top','middle','bottom'].includes(vertical)?{style:'vertical-align:'+vertical}:{}},
  padding:{default:null,parseHTML:(el:HTMLElement)=>parseInt(el.style.padding)||null,
    renderHTML:({padding}:Record<string,number>)=>Number.isInteger(padding)?{style:'padding:'+padding+'px'}:{}},
  thickness:{default:null,parseHTML:(el:HTMLElement)=>parseInt(el.style.borderWidth)||null,
    renderHTML:({thickness}:Record<string,number>)=>Number.isInteger(thickness)?{style:'border-width:'+thickness+'px'}:{}},
  shade:{default:null,parseHTML:(el:HTMLElement)=>el.style.backgroundColor||null,
    renderHTML:(attrs:Record<string,string>)=>attrs.shade?{style:'background-color:'+attrs.shade}:{}},
  edge:{default:null,parseHTML:(el:HTMLElement)=>el.style.borderColor||null,
    renderHTML:(attrs:Record<string,string>)=>attrs.edge?{style:'border-style:solid;border-color:'+attrs.edge}:{}}
}
export const Cell=TableCell.extend({addAttributes(){return {...this.parent?.(),...cellStyle}}})
export const HeaderCell=TableHeader.extend({addAttributes(){return {...this.parent?.(),...cellStyle}}})

