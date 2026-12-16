export async function saveDocument(name,content){
  const link=document.createElement('a')
  link.href=URL.createObjectURL(new Blob([content],{type:'application/octet-stream'}))
  link.download=name
  link.click()
  setTimeout(()=>URL.revokeObjectURL(link.href),30000)
  return true
}
