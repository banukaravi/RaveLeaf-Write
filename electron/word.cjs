const sizes={A4:[11906,16838],Letter:[12240,15840],Legal:[12240,20160]}
function section(layout){
  const [width,height]=layout.pageSize==='Custom'?
    [layout.customWidth,layout.customHeight].map(mm=>Math.round(mm*1440/25.4)):sizes[layout.pageSize]||sizes.A4
  const preset={Normal:96,Wide:144,Narrow:48}[layout.margin]
  const margins={}
  for(const edge of ['left','right','top','bottom'])margins[edge]=Math.round((preset||layout[edge]||96)*15)
  return {pageSize:{width,height,orientation:layout.orientation||'portrait'},
    pageMargin:{...margins,header:Math.round(margins.top/2),footer:Math.round(margins.bottom/2),gutter:0}}
}
async function wordLayout(buffer){
  const {parseDOCX}=await import('@docen/docx')
  const {attrs={}}=await parseDOCX(buffer)
  const {pageSize:size,pageMargin:margin}=attrs.sectionProperties||{}
  const layout={}
  if(size){
    const {width,height,orientation}=size
    const known=Object.keys(sizes).find(k=>Math.abs(sizes[k][0]-width)<6 && Math.abs(sizes[k][1]-height)<6)
    const [customWidth,customHeight]=[width,height].map(n=>Math.round(n*25.4/1440))
    if(known)layout.pageSize=known
    else if([customWidth,customHeight].every(n=>n>=120&&n<=600))Object.assign(layout,{pageSize:'Custom',customWidth,customHeight})
    layout.orientation=orientation==='landscape'?'landscape':'portrait'
  }
  for(const edge of ['left','right','top','bottom']){
    if(Number.isFinite(margin?.[edge])){
      layout.margin='Custom'
      layout[edge]=Math.max(24,Math.min(180,Math.round(margin[edge]/15)))
    }
  }
  for(const [field,part] of [['header',attrs.sectionHeaders],['footer',attrs.sectionFooters]]){
    const lines=part?.default
    if(lines?.length===1 && lines[0].content?.every(n=>n.type==='text'))layout[field]=lines[0].content.map(n=>n.text).join('')
  }
  return layout
}
// Convert nested editor blocks into the paragraph-based model used by Docen.
function wordTree(doc, layout = {}) {
  let sequence=0
  const hex=value=>/^#[0-9a-f]{6}$/i.test(value)?value.slice(1).toUpperCase():undefined
  const sides=value=>Object.fromEntries(['top','bottom','left','right'].map(key=>[key,value]))
  function cellOptions(a={}){
    const attrs={columnSpan:a.colspan}
    if(a.vertical)attrs.verticalAlign=a.vertical==='middle'?'center':a.vertical
    if(hex(a.shade))attrs.shading={type:'clear',fill:hex(a.shade)}
    if(Number.isInteger(a.padding))attrs.margins=sides({size:a.padding*15})
    if(hex(a.edge)||Number.isInteger(a.thickness))attrs.borders=sides({
      style:a.thickness===0?'nil':'single',size:(a.thickness??1)*6,color:hex(a.edge)||'auto'
    })
    return attrs
  }
  function inline(node){
    if(!node.marks)return node
    return {...node,marks:node.marks.map(mark=>{
      if(mark.type!=='textStyle')return mark
      const {fontSize,fontFamily,color}=mark.attrs||{}
      const size=parseFloat(fontSize)*(String(fontSize).endsWith('px')?0.75:1)
      return {type:'textStyle',attrs:{font:fontFamily||undefined,size:size||undefined,color:hex(color)}}
    })}
  }
  function blocks(nodes, depth=0) {
    return (nodes||[]).flatMap(node=>{
      if (node.type==='orderedList' || node.type==='bulletList') {
        const reference='docen-ordered-'+(++sequence)
        const level=Math.min(8,depth)
        return node.content.flatMap(item=>{
          const children=blocks(item.content,depth+1)
          const first=children[0]
          if(first) first.attrs={...first.attrs,...(node.type==='orderedList'?
            {numbering:{reference,level}}:{numbering:{reference:'docen-bullet',level}})}
          return children
        })
      }
      if(node.type==='columns')return blocks(node.content,depth)
      if(node.type==='blockquote') return blocks(node.content,depth).map(p=>({...p,attrs:{...p.attrs,style:'Quote'}}))
      if(node.type==='table') return {...node,content:node.content.map(row=>({...row,content:row.content.map(cell=>({
        ...cell,type:'tableCell',attrs:cellOptions(cell.attrs),content:blocks(cell.content)
      }))}))}
      if(node.type==='pageBreak')return node.attrs?.section?node:{type:'paragraph',content:[node]}
      if(node.type==='horizontalRule')return {type:'paragraph',attrs:{border:{bottom:{style:'single',size:6}}}}
      if(!['heading','paragraph','codeBlock'].includes(node.type)) return node
      const a=node.attrs||{}
      const attrs={}
      if(node.type==='heading') attrs.style='Heading'+a.level
      if(a.widow)attrs.widowControl=true
      if(a.textAlign) attrs.alignment=a.textAlign==='justify'?'both':a.textAlign
      const twips=value=>Math.round((parseFloat(value)||0)*20)
      if(a.lineHeight || a.before || a.after) attrs.spacing={
        before:twips(a.before),after:twips(a.after),line:Math.round((parseFloat(a.lineHeight)||1)*240),lineRule:'auto'
      }
      if(a.indent || a.first) attrs.indent={left:twips(a.indent),firstLine:twips(a.first)}
      return {type:'paragraph',attrs,content:node.content?.map(inline)}
    })
  }
  function properties(values){
    const attrs={sectionProperties:section(layout)}
    for(const field of ['header','footer']){
      const text=values[field]
      if(text || values!==layout)attrs[field==='header'?'sectionHeaders':'sectionFooters']={
        default:[{type:'paragraph',content:text?[{type:'text',text}]:[]}]
      }
    }
    return attrs
  }
  const content=[]
  let current=layout, count=1, start=0, continuous=false
  function sectionAttrs(){
    const attrs=properties(current)
    if(continuous)attrs.sectionProperties.type='continuous'
    if(count>1||continuous)attrs.sectionProperties.columns={count,space:360,equalWidth:true}
    return attrs
  }
  function finish(){
    let tail=content.at(-1)
    if(content.length===start||tail?.type!=='paragraph'){
      tail={type:'paragraph'}
      content.push(tail)
    }
    tail.attrs={...tail.attrs,...sectionAttrs()}
    start=content.length
  }
  for(const node of doc.content||[]){
    if(node.type==='pageBreak' && node.attrs?.section){
      finish()
      current=node.attrs.section
      continuous=false
      count=1
      continue
    }
    const next=node.type==='columns'?(node.attrs?.count===3?3:2):1
    if(next!==count){
      if(content.length>start){finish();continuous=true}
      count=next
    }
    content.push(...blocks([node]))
  }
  return {type:'doc',attrs:sectionAttrs(),content}
}
async function wordBuffer(doc,layout) {
  const {generateDOCX} = await import('@docen/docx')
  const buffer=await generateDOCX(wordTree(doc,layout))
  const {value}=await require('mammoth').extractRawText({buffer})
  function collect(node) { return node.text || node.content?.map(collect).join('') || '' }
  const clean=text=>text.replace(/\s/g,'')
  if(clean(collect(doc))!==clean(value))throw Error('Word conversion changed document text. Save the native file or export PDF instead.')
  return buffer
}
module.exports={wordBuffer,wordTree,wordLayout}
