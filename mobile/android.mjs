import {execFileSync} from 'node:child_process'
import {copyFileSync,existsSync,readFileSync,writeFileSync} from 'node:fs'

function cap(...args){
  execFileSync(process.execPath,['node_modules/@capacitor/cli/bin/capacitor',...args],{stdio:'inherit'})
}
if(!existsSync('android'))cap('add','android')
const activity='android/app/src/main/java/org/raveleaf/write/MainActivity.java'
if(!existsSync(activity))throw Error('Expected the generated RaveLeaf Android project.')
copyFileSync('MainActivity.java',activity)
const gradle='android/app/build.gradle'
const version=JSON.parse(readFileSync('../package.json','utf8')).version
writeFileSync(gradle,readFileSync(gradle,'utf8').replace(/versionName "[^"]+"/,'versionName "'+version+'"'))
cap('sync','android')
