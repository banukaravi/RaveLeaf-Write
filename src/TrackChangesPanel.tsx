import { useEffect, useState } from 'react'
import { getTrackedChanges, getPendingChangeCount } from 'tiptap-track-changes'

type Mode = 'edit' | 'suggest' | 'view'

type Props = {
  editor: any
  mode: Mode
  setMode: (m: Mode) => void
}

export function TrackChangesPanel({ editor, mode, setMode }: Props) {
  const [changes, setChanges] = useState<any[]>([])
  const [pending, setPending] = useState(0)

  useEffect(() => {
    if (!editor) return
    const refresh = () => {
      try {
        setChanges(getTrackedChanges(editor) || [])
        setPending(getPendingChangeCount(editor) || 0)
      } catch {
        // extension not ready or schema mismatch
      }
    }
    refresh()
    editor.on('transaction', refresh)
    return () => {
      editor.off('transaction', refresh)
    }
  }, [editor])

  function accept(id: string) {
    if (editor.commands.acceptChange) {
      editor.chain().focus().acceptChange(id).run()
    }
  }

  function reject(id: string) {
    if (editor.commands.rejectChange) {
      editor.chain().focus().rejectChange(id).run()
    }
  }

  function acceptAll() {
    if (editor.commands.acceptAll) {
      editor.chain().focus().acceptAll().run()
    }
  }

  function rejectAll() {
    if (editor.commands.rejectAll) {
      editor.chain().focus().rejectAll().run()
    }
  }

  return (
    <div className="track-changes-panel">
      <div className="track-title">Track changes</div>
      <div className="track-mode-buttons">
        <button
          className={mode === 'edit' ? 'active' : ''}
          onClick={() => setMode('edit')}
        >
          Edit
        </button>
        <button
          className={mode === 'suggest' ? 'active' : ''}
          onClick={() => setMode('suggest')}
        >
          Suggest
        </button>
        <button
          className={mode === 'view' ? 'active' : ''}
          onClick={() => setMode('view')}
        >
          View
        </button>
      </div>

      <div className="track-summary">
        {pending} pending change{pending === 1 ? '' : 's'}
      </div>

      {pending > 0 && (
        <div className="track-batch">
          <button onClick={acceptAll}>Accept all</button>
          <button onClick={rejectAll}>Reject all</button>
        </div>
      )}

      <div className="track-list">
        {changes.map((ch: any) => (
          <div key={ch.changeId} className="track-item">
            <div className="track-item-header">
              <span className="track-type">{ch.type}</span>
              <span className="track-author">{ch.authorName || ch.authorId}</span>
            </div>
            <div className="track-text">{ch.text || '(format change)'}</div>
            <div className="track-actions">
              <button onClick={() => accept(ch.changeId)}>Accept</button>
              <button onClick={() => reject(ch.changeId)}>Reject</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
