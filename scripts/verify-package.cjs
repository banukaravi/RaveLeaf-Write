const fs = require('node:fs')
const path = require('node:path')
const {check} = require('./notices.cjs')
const root = path.resolve(__dirname,'..')

function verify({appOutDir,electronPlatformName}) {
  if (electronPlatformName && electronPlatformName !== 'win32') return
  check()
  const required = ['LICENSE','PRIVACY.md','THIRD_PARTY_NOTICES.md','README.md','licenses/NSIS-3.0.4.1.txt','licenses/electron-builder.txt'].map(name=>[name,'legal/'+name])
  required.push(['node_modules/electron/LICENSE','LICENSE.electron.txt'])
  for (const [source,destination] of required) {
    const bytes = fs.readFileSync(path.join(appOutDir,destination))
    if (!bytes.length || !bytes.equals(fs.readFileSync(path.join(root,source)))) throw Error('Incorrect packaged notice '+destination)
  }
  if (!fs.readFileSync(path.join(appOutDir,'LICENSES.chromium.html')).length)
    throw Error('Missing packaged notice LICENSES.chromium.html')
  const archive = path.join(appOutDir,'resources','app.asar')
  const asar = require('@electron/asar')
  const lock = require('../package-lock.json').packages
  const known = new Set(Object.entries(lock).filter(([k,v])=>k && !v.dev)
    .map(([k,v])=>k.split('node_modules/').pop()+'@'+v.version))
  const entries = asar.listPackage(archive).map(file=>file.split(path.sep).join('/'))
  for (const file of ['/dist/index.html','/electron/main.cjs','/electron/preload.cjs']) {
    if (!entries.includes(file)) throw Error('Missing application file '+file)
  }
  let count=0
  for (const file of entries) {
    if (/\.(ttf|otf|woff2?)$/i.test(file)) throw Error('Review bundled font '+file)
    if (!/\/node_modules\/(?:@[^/]+\/)?[^/]+\/package\.json$/.test(file)) continue
    const pkg = JSON.parse(asar.extractFile(archive,path.normalize(file.slice(1))))
    const id = pkg.name+'@'+pkg.version
    if (!known.has(id)) throw Error('Missing notice for bundled package '+id)
    count++
  }
  if (!count) throw Error('No packaged dependencies found')
  console.log(count+' shipped package versions matched the production inventory.')
  console.log('Windows application archive and eight notice files checked.')
}
module.exports = verify
if (require.main===module) verify({appOutDir:path.resolve(process.argv[2] || 'release/win-unpacked')})
