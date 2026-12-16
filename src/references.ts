export const styles=['APA','Harvard','IEEE','Vancouver'] as const
export type Style=typeof styles[number]
export const blankSource={id:'',type:'Journal article',authors:'',title:'',year:'',publication:'',volume:'',issue:'',pages:'',doi:'',url:''}
export type Source=typeof blankSource
const clean=(v:unknown)=>typeof v==='string'||typeof v==='number'?String(v).trim():''
export function library(value:unknown):Source[]{
  if(!Array.isArray(value))return []
  return value.filter(s=>s && typeof s.id==='string' && s.id && typeof s.title==='string').map(s=>{
    const item={...blankSource}
    for(const k of Object.keys(item) as (keyof Source)[])item[k]=clean(s[k])
    return item
  })
}
export function fromCSL(data:unknown):Source[]{
  if(!Array.isArray(data))throw Error('Choose a CSL JSON array exported from Zotero.')
  return data.flatMap(item=>{
    const title=clean(item?.title)
    if(!title||!item.type)return []
    const authors=Array.isArray(item.author)?item.author.map((a:Record<string,unknown>)=>
      clean(a?.literal)||[clean(a?.family),clean(a?.given)].filter(Boolean).join(', ')).filter(Boolean).join('; '):''
    return [{id:crypto.randomUUID(),title,authors,
      type:item.type==='book'?'Book':item.type==='webpage'?'Website':item.type==='thesis'?'Thesis':'Journal article',
      year:clean(item.issued?.['date-parts']?.[0]?.[0])||clean(item.issued?.literal),
      publication:clean(item['container-title'])||clean(item.publisher),
      volume:clean(item.volume),issue:clean(item.issue),pages:clean(item.page),doi:clean(item.DOI),url:clean(item.URL)}]
  })
}
export function fingerprint(s:Source){
  return (s.doi.replace(/^https?:\/\/(dx\.)?doi\.org\//i,'')||[s.title,s.year,s.authors].join('|')).toLowerCase()
}
const join=(parts:string[],sep=', ')=>parts.filter(Boolean).join(sep)
const stop=(s:string)=>s&&!/[.!?]$/.test(s)?s+'.':s
function names(s:Source){
  return s.authors.split(';').map(x=>x.trim()).filter(Boolean).map(name=>{
    const [family,...given]=name.split(',').map(x=>x.trim())
    const initials=given.join(' ').split(/[\s.]+/).filter(Boolean).map(n=>Array.from(n)[0].toUpperCase())
    return {family,initials}
  })
}
function short(s:Source,style:Style){
  const authors=names(s).map(n=>n.family)
  if(!authors.length)return s.title
  if(authors.length>=3)return authors[0]+' et al.'
  return authors.join(style==='APA'?' & ':' and ')
}
function full(s:Source,style:Style){
  const list=names(s).map(({family,initials})=>{
    if(style==='Vancouver')return join([family,initials.join('')],' ')
    const given=initials.map(x=>x+'.').join(' ')
    return style==='IEEE'?join([given,family],' '):join([family,given])
  })
  if(style==='Vancouver')return list.length>6?list.slice(0,6).join(', ')+', et al.':list.join(', ')
  if(style==='APA'&&list.length>20)return list.slice(0,19).join(', ')+', … '+list.at(-1)
  if(style==='IEEE'&&list.length>6)return list[0]+' et al.'
  if(list.length<2)return list[0]||''
  const last=list.pop()
  return list.join(', ')+(style==='APA'?', & ':list.length>1?', and ':' and ')+last
}
function entry(s:Source,style:Style,year:string){
  if(s.type==='Manual')return s.title
  const author=full(s,style)
  const doi=s.doi.replace(/^https?:\/\/(dx\.)?doi\.org\//i,'')
  const link=doi?'https://doi.org/'+doi:s.url
  const title=s.title
  const article=s.type==='Journal article'
  const vol=s.volume+(s.issue?'('+s.issue+')':'')
  const pages=s.pages.replace(/(\d)-(?=\d)/g,'$1–')
  const pp=pages?(pages.includes('–')?'pp. ':'p. ')+pages:''
  if(style==='APA'){
    const details=join([s.publication,vol,pages])
    return join([stop(author||title),'('+year+').',author?stop(title):'',stop(details),link],' ')
  }
  if(style==='Harvard')return join([author,'('+year+')',stop(join([article?'‘'+title+'’':title,s.publication,vol,pp])),link],' ')
  if(style==='Vancouver'){
    const details=year+(vol?';'+vol:'')+(pages?':'+pages:'')
    return join([stop(author),stop(title),stop(s.publication),stop(details),doi?'doi: '+doi:s.url],' ')
  }
  const publication=join([s.publication,s.volume?'vol. '+s.volume:'',s.issue?'no. '+s.issue:'',pp,year])
  const work=article?'“'+title+',” '+publication:join([title,publication])
  const reference=stop(join([author,work,doi?'doi: '+doi:'']))
  return !doi&&s.url?reference+' [Online]. Available at '+s.url:reference
}

export function bibliography(style:Style,saved:unknown,cited:Map<string,string>){
  const records=new Map(library(saved).map(s=>[s.id,s]))
  const alphabetical=style==='APA'||style==='Harvard'
  const items=[...cited].map(([id,value],target)=>{
    const s=records.get(id)??{...blankSource,id,type:'Manual',title:value}
    const author=short(s,style),year=s.year||'n.d.'
    return {id,s,target,author,year,key:author+'|'+year}
  })
  if(alphabetical)items.sort((a,b)=>a.author.localeCompare(b.author,'en')||a.year.localeCompare(b.year)||a.s.title.localeCompare(b.s.title,'en'))
  const counts=new Map<string,number>(),used=new Map<string,number>()
  for(const item of items)counts.set(item.key,(counts.get(item.key)||0)+1)
  return items.map(({id,s,target,author,year,key},i)=>{
    const index=used.get(key)||0
    used.set(key,index+1)
    let suffix=''
    if(alphabetical&&counts.get(key)!>1){
      for(let n=index+1;n>0;n=Math.floor((n-1)/26))suffix=String.fromCharCode(97+(n-1)%26)+suffix
    }
    const number=String(i+1)
    const label=alphabetical&&s.type!=='Manual'?'('+author+', '+year+suffix+')':
      style==='Vancouver'?'('+number+')':'['+number+']'
    const prefix=label.startsWith('[')?label+' ':style==='Vancouver'?number+'. ':''
    return {id,target,label,text:prefix+entry(s,style,year+suffix)}
  })
}
