import type { Node } from '@tiptap/pm/model'
export function findRanges(doc:Node, query:string, sensitive:boolean, whole:boolean){
  const matches:{from:number;to:number}[]=[]
  if(!query) return matches
  const escaped=query.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')
  const word='[\\p{L}\\p{N}\\p{M}_]'
  const pattern=new RegExp(whole?'(?<!'+word+')'+escaped+'(?!'+word+')':escaped,sensitive?'gu':'giu')
  doc.descendants((node,pos)=>{
    if(!node.isTextblock) return true
    const text=node.textBetween(0,node.content.size,'','\u0000')
    for(const match of text.matchAll(pattern)){
      const from=pos+1+match.index
      matches.push({from,to:from+match[0].length})
    }
    return false
  })
  return matches
}
