import { Settings, Save, Search, Minus, Square, X, Sun, Moon } from 'lucide-react'

export function TitleBar({
  name, onSettings, saveKey, findKey, settingsKey,
  dark,
  onToggleDark,
  onSave,
  onStart,
  onOpenSearch,
}: {
  name: string
  onSettings:()=>void; saveKey?:string; findKey?:string; settingsKey:string
  dark: boolean
  onToggleDark: () => void
  onStart?:()=>void
  onSave?: () => void
  onOpenSearch?: () => void
}) {
  return (
    <div className="title-bar">
      <div className="title-bar-left">
        {onStart ? <button className="brand" title="Start screen" onClick={onStart}>
          <img src="./favicon.svg" alt=""/>RaveLeaf Write
        </button> : <strong className="brand"><img src="./favicon.svg" alt=""/>RaveLeaf Write</strong>}
        <span className="document-name" title={name}>{name}</span>
      </div>
      {onOpenSearch ? <button className="search-box" onClick={onOpenSearch}>
        <Search size={15}/> Find in document <kbd>{findKey}</kbd>
      </button> : <span/>}
      <div className="title-bar-right">
        {onSave && <button className="save-btn" onClick={onSave} title={'Save ('+saveKey+')'}><Save size={15}/> Save</button>}
        <button className="title-bar-btn" title={'Settings ('+settingsKey+')'} onClick={onSettings}><Settings size={16}/></button>
        <button className="title-bar-btn" onClick={onToggleDark} title="Toggle theme">
          {dark ? <Sun size={14} /> : <Moon size={14} />}
        </button>
        <button className="title-bar-btn" onClick={() => window.electron?.windowMinimize()} title="Minimize">
          <Minus size={14} />
        </button>
        <button className="title-bar-btn" onClick={() => window.electron?.windowMaximize()} title="Maximize">
          <Square size={12} />
        </button>
        <button className="title-bar-btn title-bar-close" onClick={() => window.electron?.windowClose()} title="Close">
          <X size={14} />
        </button>
      </div>
    </div>
  )
}
