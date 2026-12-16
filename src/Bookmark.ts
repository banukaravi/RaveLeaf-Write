import { Node } from '@tiptap/core'

declare module '@tiptap/core' {
  interface Commands<ReturnType> {
    bookmark: {
      setBookmark: (name: string) => ReturnType
    }
  }
}

export const Bookmark = Node.create({
  name: 'bookmark',
  group: 'inline',
  inline: true,
  atom: true,
  selectable: true,

  addAttributes() {
    return {
      name: { default: '' },
    }
  },

  parseHTML() {
    return [
      {
        tag: 'span[data-bookmark]',
        getAttrs: (el) => ({ name: (el as HTMLElement).getAttribute('data-bookmark') || '' }),
      },
    ]
  },

  renderHTML({ HTMLAttributes }) {
    return [
      'span',
      { ...HTMLAttributes, 'data-bookmark': HTMLAttributes.name, class: 'bookmark-marker' },
      '🔖',
    ]
  },

  addCommands() {
    return {
      setBookmark: (name: string) => ({ chain }) =>
        chain().insertContent({ type: this.name, attrs: { name } }).run(),
    }
  },
})
