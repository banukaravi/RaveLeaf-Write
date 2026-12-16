import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './DocumentTabs.tsx'

if (import.meta.env.DEV) {
  window.addEventListener('error', event => {
    console.error('[window error]', event.error?.stack || event.message)
  })
  window.addEventListener('unhandledrejection', event => {
    console.error('[unhandled rejection]', event.reason?.stack || String(event.reason))
  })
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
