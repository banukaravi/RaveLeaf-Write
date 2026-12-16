import { type ReactNode } from 'react'
import type { Preferences } from './preferences'

export type RibbonTab = 'file' | 'home' | 'insert' | 'format' | 'layout' | 'academic' | 'review' | 'view'

const TABS: { id: RibbonTab; label: string }[] = [
  { id: 'file', label: 'File' },
  { id: 'home', label: 'Home' },
  { id: 'format', label: 'Format' },
  { id: 'insert', label: 'Insert' },
  { id: 'layout', label: 'Layout' },
  { id: 'academic', label: 'Academic' },
  { id: 'review', label: 'Review' },
  { id: 'view', label: 'View' },
]

export function RibbonTabs({ prefs, active, onChange, children }: { prefs:Preferences; children: ReactNode; active: RibbonTab; onChange: (t: RibbonTab) => void }) {
  return (
    <div className="ribbon-tabs" role="group" aria-label="Ribbon tabs" onKeyDown={event=>{
      const keys=['ArrowLeft','ArrowRight','Home','End']
      if(!keys.includes(event.key))return
      const tabs=Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>('button.ribbon-tab'))
      const i=tabs.indexOf(event.target as HTMLButtonElement)
      if(i<0)return
      event.preventDefault()
      const next=event.key==='Home'?0:event.key==='End'?tabs.length-1:(i+(event.key==='ArrowRight'?1:-1)+tabs.length)%tabs.length
      tabs[next].focus()
    }}>
      {[...TABS.slice(0,2),...prefs.order.filter(id=>!prefs.hidden.includes(id)).map(id=>TABS.find(t=>t.id===id)!)].map(t => (
        <button
          key={t.id}
          className={active === t.id ? 'ribbon-tab active' : 'ribbon-tab'}
          aria-pressed={active === t.id}
          onClick={() => onChange(t.id)}
        >
          {t.label}
        </button>
      ))}
      {children}
    </div>
  )
}

export function RibbonGroup({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="ribbon-group">
      <div className="ribbon-group-content">{children}</div>
      <div className="ribbon-group-label">{label}</div>
    </div>
  )
}

