// Only read bibliographic records from Zotero on this computer.
async function search(query,request=fetch){
  const url=new URL('http://127.0.0.1:23119/api/users/0/items/top')
  url.search=new URLSearchParams({format:'csljson',limit:'50',q:String(query).trim().slice(0,250)})
  const response=await request(url,{redirect:'error',signal:AbortSignal.timeout(6000)})
  if(!response.ok)throw Error('Zotero unavailable')
  return response.json()
}
module.exports={search}
