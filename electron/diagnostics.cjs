const fs = require('node:fs')
const path = require('node:path')

function start(app, directory) {
  const file = path.join(directory, 'my-editor.log')
  let writable = true
  try {
    fs.mkdirSync(directory, {recursive: true})
    if (fs.existsSync(file) && fs.statSync(file).size > 2_000_000) {
      fs.renameSync(file, path.join(directory, 'previous.log'))
    }
  } catch (error) {
    writable = false
    console.error('Cannot prepare verbose log', error.message)
  }
  function log(source, message) {
    const text = String(message).replace(/data:image\/[^;\s]+;base64,[\w+/=]+/gi, '[image]').slice(0, 12000)
    const line = new Date().toISOString()+' ['+source+'] '+text
    console.log(line)
    if (writable) {
      try { fs.appendFileSync(file, line+'\n') }
      catch (error) {
        writable = false
        console.error('Cannot write verbose log', error.message)
      }
    }
  }
  log('startup', 'Electron '+process.versions.electron+' '+process.platform+' '+process.arch+' log='+file)
  process.on('uncaughtExceptionMonitor', (error, origin) => log(origin, error.stack || error.message))
  app.on('child-process-gone', (_, d) => log('child-process-gone', d.type+' '+d.reason+' exit='+d.exitCode))
  app.on('quit', (_, code) => log('quit', 'exit='+code))
  function watch(wc) {
    wc.on('console-message', details => {
      const {level, message, sourceId, lineNumber} = details
      if (level==='error' || level==='warning' || message?.startsWith('[tabs]')) {
        log('renderer '+level, message+' '+(sourceId||'').split('?')[0]+':'+lineNumber)
      }
    })
    wc.on('preload-error', (_, _path, error) => log('preload', error.stack || error.message))
    wc.on('did-fail-load', (_, code, reason) => log('load failed', code+' '+reason))
    wc.on('did-finish-load', () => log('renderer', 'loaded'))
    wc.on('render-process-gone', (_, d) => log('renderer gone', d.reason+' exit='+d.exitCode))
    wc.on('unresponsive', () => log('renderer', 'unresponsive'))
    wc.on('responsive', () => log('renderer', 'responsive'))
  }
  return {watch}
}
module.exports = {start}
