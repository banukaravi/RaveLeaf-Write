import { type Dispatch, type SetStateAction } from 'react'

export type Comment = {
  id: string
  text: string
  author: string
  createdAt: string
  resolved?: boolean
}

type Props = {
  editor: any
  comments: Comment[]
  setComments: Dispatch<SetStateAction<Comment[]>>
  activeId: string | null
  setActiveId: (id: string | null) => void
}

function findCommentRange(editor: any, id: string) {
  let from = -1
  let to = -1
  editor.state.doc.descendants((node: any, pos: number) => {
    if (node.isText) {
      const mark = node.marks.find(
        (m: any) => m.type.name === 'comment' && m.attrs.commentId === id
      )
      if (mark) {
        if (from === -1) from = pos
        to = pos + node.text.length
      }
    }
    return true
  })
  if (from === -1) return null
  return { from, to }
}

export function CommentsSidebar({
  editor,
  comments,
  setComments,
  activeId,
  setActiveId,
}: Props) {
  function focusComment(id: string) {
    const range = findCommentRange(editor, id)
    if (!range) return
    setActiveId(id)
    editor.chain().focus().setTextSelection(range).scrollIntoView().run()
  }

  function removeComment(id: string) {
    editor.chain().focus().unsetComment(id).run()
    setComments(prev => prev.filter(c => c.id !== id))
    if (activeId === id) setActiveId(null)
  }

  function toggleResolved(id: string) {
    setComments(prev =>
      prev.map(c => (c.id === id ? { ...c, resolved: !c.resolved } : c))
    )
  }

  return (
    <div className="comments-sidebar">
      <div className="comments-title">Comments</div>
      {comments.length === 0 && (
        <div className="comments-empty">No comments yet. Select text and click “Add comment”.</div>
      )}
      {comments.map(c => (
        <div
          key={c.id}
          className={
            'comment-card' +
            (activeId === c.id ? ' active' : '') +
            (c.resolved ? ' resolved' : '')
          }
          onClick={() => focusComment(c.id)}
        >
          <div className="comment-meta">
            <span className="comment-author">{c.author}</span>
            <span className="comment-time">
              {new Date(c.createdAt).toLocaleString()}
            </span>
          </div>
          <div className="comment-text">{c.text}</div>
          <div className="comment-actions">
            <button
              onClick={e => {
                e.stopPropagation()
                toggleResolved(c.id)
              }}
            >
              {c.resolved ? 'Reopen' : 'Resolve'}
            </button>
            <button
              onClick={e => {
                e.stopPropagation()
                removeComment(c.id)
              }}
            >
              Delete
            </button>
          </div>
        </div>
      ))}
    </div>
  )
}
