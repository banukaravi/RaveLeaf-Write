import { Node } from '@tiptap/core'

declare module '@tiptap/core' {
  interface Commands<ReturnType> {
    pageBreak: {
      setPageBreak: (section?: {header:string;footer:string}) => ReturnType
    }
  }
}

export const PageBreak = Node.create({
  name: 'pageBreak',
  priority: 110,

  addKeyboardShortcuts() {
    return { 'Mod-Enter': () => this.editor.commands.setPageBreak() }
  },
  group: 'block',
  atom: true,
  selectable: true,

  addAttributes(){
    return {section:{
      default:null,
      parseHTML:el=>el.hasAttribute('data-section')?{header:el.dataset.header||'',footer:el.dataset.footer||''}:null,
      renderHTML:({section})=>section?{'data-section':'','data-header':section.header,'data-footer':section.footer}:{},
    }}
  },

  parseHTML() {
    return [{ tag: 'div[data-page-break]' }]
  },

  renderHTML({HTMLAttributes,node}) {
    return [
      'div',
      { ...HTMLAttributes, 'data-page-break': '', class: 'page-break' },
      ['span', { class: 'page-break-label' }, node.attrs.section?'Section break':'Page break'],
    ]
  },

  addCommands() {
    return {
      setPageBreak: section => ({ chain }) => chain()
        .insertContent({ type: this.name, attrs:{section:section??null} })
        .command(({ tr, commands }) => {
          // A trailing break needs an editable paragraph on the new sheet.
          if (tr.doc.lastChild?.type.name !== this.name) return true
          const end = tr.doc.content.size
          tr.insert(end, tr.doc.type.schema.nodes.paragraph.create())
          return commands.setTextSelection(end + 1)
        })
        .run(),
    }
  },
})
