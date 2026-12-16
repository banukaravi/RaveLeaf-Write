import type { Editor } from '@tiptap/core'
import { useEffect, useRef, useState, type RefObject } from 'react'
import { X } from 'lucide-react'
import { PAGE_GAP } from './pageFlow'

type Props = {
  editor:Editor; scroll:RefObject<HTMLDivElement|null>; pages:number
  width:number; height:number; zoom:number; close:()=>void
}

// Draw a small map of the actual line boxes. Duplicating the full editable
// document in every thumbnail would multiply the cost of long documents.
export function PageNavigator({editor,scroll,pages,width,height,zoom,close}:Props){
  const panel=useRef<HTMLDivElement>(null)
  const [current,setCurrent]=useState(0)
  useEffect(()=>{
    const container=scroll.current
    const stack=container?.querySelector<HTMLElement>('.paper-stack')
    const list=panel.current
    if(!container || !stack || !list)return
    let frame=0
    let timer=0
    function draw(){
      if(!stack || !list || editor.isDestroyed || !stack.offsetWidth)return
      const origin=stack.getBoundingClientRect()
      const scale=origin.width/width
      const contexts=Array.from(list.querySelectorAll('canvas'),canvas=>{
        const ctx=canvas.getContext('2d')
        if(ctx){
          ctx.setTransform(canvas.width/width,0,0,canvas.height/height,0,0)
          ctx.clearRect(0,0,width,height)
        }
        return ctx
      })
      function box(rect:DOMRect,kind:'text'|'heading'|'image'|'cell',image?:HTMLImageElement){
        const y=(rect.top-origin.top)/scale
        const index=Math.floor(y/(height+PAGE_GAP))
        const ctx=contexts[index]
        if(!ctx || !rect.width || !rect.height)return
        const top=y-index*(height+PAGE_GAP), x=(rect.left-origin.left)/scale
        const w=rect.width/scale,h=rect.height/scale
        if(kind==='cell'){
          ctx.strokeStyle='#aab3c3'
          ctx.lineWidth=2
          ctx.strokeRect(x,top,w,h)
        } else if(image && image.complete && image.naturalWidth){
          ctx.drawImage(image,x,top,w,h)
        } else {
          ctx.fillStyle=kind==='heading'?'#4e4aa6':'#8590a5'
          ctx.fillRect(x,top+h*0.32,w,Math.max(2,h*0.35))
        }
      }
      const root=editor.view.dom
      const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT)
      const range=document.createRange()
      for(let node=walker.nextNode();node;node=walker.nextNode()){
        if(!node.textContent?.trim()) continue
        range.selectNodeContents(node)
        const heading=node.parentElement?.closest('h1,h2,h3,h4,h5,h6')
        for(const rect of range.getClientRects()) box(rect,heading?'heading':'text')
      }
      root.querySelectorAll('td,th').forEach(el=>box(el.getBoundingClientRect(),'cell'))
      root.querySelectorAll('img').forEach(img=>box(img.getBoundingClientRect(),'image',img))
    }
    function refresh(){
      clearTimeout(timer)
      timer=window.setTimeout(draw,140)
    }
    function track(){
      if(frame)return
      frame=requestAnimationFrame(()=>{
        frame=0
        if(!container || !stack)return
        const origin=stack.getBoundingClientRect()
        const center=container.getBoundingClientRect().top+container.clientHeight/2
        if(origin.width) setCurrent(Math.max(0,Math.min(pages-1,Math.floor((center-origin.top)*width/origin.width/(height+PAGE_GAP)))))
      })
    }
    const resize=new ResizeObserver(()=>{refresh();track()})
    resize.observe(stack)
    resize.observe(container)
    container.addEventListener('scroll',track,{passive:true})
    container.addEventListener('load',refresh,true)
    editor.on('transaction',refresh)
    track()
    refresh()
    return ()=>{
      clearTimeout(timer)
      cancelAnimationFrame(frame)
      resize.disconnect()
      container.removeEventListener('scroll',track)
      container.removeEventListener('load',refresh,true)
      editor.off('transaction',refresh)
    }
  },[editor,scroll,pages,width,height,zoom])
  useEffect(()=>{
    panel.current?.querySelector('[aria-current="page"]')?.scrollIntoView({block:'nearest'})
  },[current])
  return <aside className="page-nav">
    <div>Pages <button title="Close pages" onClick={close}><X size={15}/></button></div>
    <div className="page-list" ref={panel}>
      {Array.from({length:pages},(_,i)=><button key={i} aria-label={'Go to page '+(i+1)}
        aria-current={i===current?'page':undefined}
        onClick={()=>scroll.current?.querySelectorAll('.paper')[i]?.scrollIntoView({block:'start',inline:'nearest'})}>
        <canvas width={240} height={Math.round(240*height/width)} aria-hidden="true"/>
        {i+1}
      </button>)}
    </div>
  </aside>
}
