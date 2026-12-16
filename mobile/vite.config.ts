import {defineConfig} from 'vite'
import react from '@vitejs/plugin-react'
import {fileURLToPath} from 'node:url'

export default defineConfig(({mode})=>({
  plugins:[react()],
  base:'./',
  publicDir:'../public',
  resolve:{alias:{'./save-document':fileURLToPath(new URL(mode==='preview'?'./browser.js':'./native.js',import.meta.url))}},
  build:{target:'chrome110'}
}))
