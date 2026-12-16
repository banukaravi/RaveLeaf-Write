import StarterKit from '@tiptap/starter-kit'
import Table from '@tiptap/extension-table'
import TableRow from '@tiptap/extension-table-row'
import Link from '@tiptap/extension-link'
import TextAlign from '@tiptap/extension-text-align'
import TextStyle from '@tiptap/extension-text-style'
import { Color } from '@tiptap/extension-color'
import Highlight from '@tiptap/extension-highlight'
import Subscript from '@tiptap/extension-subscript'
import Superscript from '@tiptap/extension-superscript'
import FontFamily from '@tiptap/extension-font-family'
import Underline from '@tiptap/extension-underline'
import CommentExtension from '@sereneinserenade/tiptap-comment-extension'
import { TrackChangesExtension } from 'tiptap-track-changes'
import {Picture, Cell, HeaderCell} from './objectExtensions'
import {ParagraphStyle,Columns} from './ParagraphStyle'
import { FontSize } from './FontSize'
import { PageBreak } from './PageBreak'
import { Bookmark } from './Bookmark'
import {getSchema,type JSONContent} from '@tiptap/core'
import type {DocumentData} from './document'
import {AcademicField,AcademicEntry,AcademicList} from './academic'
import {Pagination} from './Pagination'

export function editorExtensions(setActiveCommentId:(id:string|null)=>void){
  return [
      StarterKit,
      TrackChangesExtension.configure({
        author: { id: 'local-user', name: 'You', color: '#2d5fce' },
        mode: 'edit',
      }),
      CommentExtension.configure({
        HTMLAttributes: { class: 'comment-mark' },
        onCommentActivated: (id: string | null) => setActiveCommentId(id),
      }),
      Table.configure({ resizable: true }),
      TableRow,
      Cell,
      HeaderCell,
      Picture.configure({ inline: false, allowBase64: true }),
      Link.configure({ openOnClick: false, autolink: true }),
      TextAlign.configure({ types: ['heading', 'paragraph'] }),
      TextStyle,
      Color,
      Highlight.configure({ multicolor: true }),
      Subscript,
      Superscript,
      FontFamily,
      Underline,
      FontSize,
      ParagraphStyle, Columns,
      AcademicField, AcademicEntry, AcademicList,
      PageBreak,
      Pagination,
      Bookmark,
    ]
}
let recoverySchema: ReturnType<typeof getSchema> | undefined
export function validateRecovery(data:DocumentData){
  recoverySchema ??= getSchema(editorExtensions(()=>{}))
  recoverySchema.nodeFromJSON(data.content as JSONContent).check()
}

