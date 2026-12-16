import type { JSONContent } from '@tiptap/core'
import type { Comment } from './CommentsSidebar'

export const defaults = {
  header:'', footer:'', pageSize:'A4', orientation:'portrait', margin:'Normal',
  customWidth:210, customHeight:297, customMargin:96, numbering:'Arabic',
  left:96, right:96, top:96, bottom:96,
  frontPages:0, startNumber:1, headingColor:'#2b579a', headingSize:20,
}
export type Layout = typeof defaults
export type DocumentData = {
  content: JSONContent | string
  layout: Layout
  comments: Comment[]
}
export function readDocument(source:string): DocumentData {
  return readDraftDocument(source).data
}
export function readDraftDocument(source:string): {data:DocumentData;name?:string} {
  let data
  try { data=JSON.parse(source.replace(/^\uFEFF/,'')) }
  catch { throw Error('This document is incomplete or damaged. Try opening its .bak copy.') }
  if(!data || typeof data!=='object')throw Error('Invalid document')
  if(data.format!=null && data.format!=='MyEditor')throw Error('Unrecognized document format')
  if (data.version != null && data.version !== 1) throw Error('Unsupported document version')
  const content = data.type === 'doc' ? data : data.content
  if (content?.type !== 'doc' || !Array.isArray(content.content)) throw Error('Invalid document')
  if(data.layout!=null && (typeof data.layout!=='object'||Array.isArray(data.layout)))throw Error('Invalid page settings')
  const layout = {...defaults}
  const saved = data.layout ?? data
  for (const key of Object.keys(layout) as (keyof Layout)[]) {
    const value = saved[key]
    if (value!==undefined && (typeof value!==typeof defaults[key] || (typeof value==='number'&&!Number.isFinite(value))))throw Error('Invalid setting for '+key)
    if (typeof value === typeof defaults[key]) Object.assign(layout,{[key]:value})
  }
  // Version 1 originally used a single custom margin.
  for (const edge of edges) {
    if (saved[edge] === undefined) layout[edge] = layout.customMargin
    if (!Number.isFinite(layout[edge]) || layout[edge]<24 || layout[edge]>180) throw Error('Invalid margin')
  }
  if (!['portrait','landscape'].includes(layout.orientation) ||
      !['A4','Letter','Legal','Custom'].includes(layout.pageSize) ||
      !['Normal','Wide','Narrow','Custom'].includes(layout.margin) ||
      !/^#[0-9a-f]{6}$/i.test(layout.headingColor) ||
      [layout.customWidth,layout.customHeight].some(n=>n<120 || n>600) ||
      layout.customMargin<24 || layout.customMargin>180 || layout.startNumber<1 ||
      !Number.isInteger(layout.frontPages) || layout.frontPages<0 || layout.frontPages>999 ||
      layout.startNumber>9999 || layout.headingSize<10 || layout.headingSize>60) throw Error('Invalid page settings')
  const comments = data.comments ?? []
  if (!Array.isArray(comments) || comments.some(c=>!c || typeof c.id!=='string' || typeof c.text!=='string' || typeof c.author!=='string' || typeof c.createdAt!=='string')) throw Error('Invalid comments')
  return {data:{content, layout, comments}, name:typeof data.name==='string'?data.name:undefined}
}
export function serialize(content:JSONContent, layout:Layout, comments:Comment[], name:string) {
  return JSON.stringify({format:'MyEditor',version:1,name,content,layout,comments})
}
export function pageLabel(n:number, style:string) {
  if (style==='None') return ''
  if (style!=='Roman' || n>3999) return String(n)
  let result=''
  for (const [value,letter] of [[1000,'M'],[900,'CM'],[500,'D'],[400,'CD'],[100,'C'],[90,'XC'],[50,'L'],[40,'XL'],[10,'X'],[9,'IX'],[5,'V'],[4,'IV'],[1,'I']] as const) {
    while(n>=value) { result+=letter; n-=value }
  }
  return result
}

export const edges=['left','right','top','bottom'] as const
export type Edge=typeof edges[number]
export type Margins=Record<Edge,number>
export function pageMargins(layout:Layout):Margins {
  const presets:Record<string,number>={Normal:96,Narrow:48,Wide:144}
  const size=presets[layout.margin]
  const {left,right,top,bottom}=layout
  return size?{left:size,right:size,top:size,bottom:size}:{left,right,top,bottom}
}
export function dragMargin(distance:number,scale:number){
  return Math.max(24,Math.min(180,Math.round(distance/scale)))
}

export function sheetLabel(index:number,layout:Pick<Layout,'frontPages'|'numbering'|'startNumber'>){
  if(layout.frontPages>0 && layout.numbering!=='None'){
    if(index<layout.frontPages)return pageLabel(index+1,'Roman').toLowerCase()
    return String(index-layout.frontPages+layout.startNumber)
  }
  return pageLabel(index+layout.startNumber,layout.numbering)
}
