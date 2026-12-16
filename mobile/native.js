import {registerPlugin} from '@capacitor/core'
const files=registerPlugin('DocumentExport')
export async function saveDocument(name,content){
  const result=await files.save({name,content})
  return result.saved
}
