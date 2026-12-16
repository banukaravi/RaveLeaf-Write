export {}

declare global {
  interface Window {
    electron?: {
      zotero:(query:string)=>Promise<unknown>
      draftIds:()=>Promise<string[]>
      askSave:(title:string)=>Promise<import('./closing').Decision>
      onCloseRequest:(callback:()=>Promise<boolean>)=>()=>void
      backupCopy:(token:string)=>Promise<string|null>
      history:(token:string)=>Promise<Array<{id:string;date:number;bytes:number}>>
      version:(token:string,id:string)=>Promise<string>
      drafts:()=>Promise<Array<{id:string;date:number;bytes:number;name:string}>>
      readDraft:(id:string)=>Promise<string>
      fullscreen:(enabled:boolean)=>Promise<void>
      platform: string
      saveFile: (content: string, token?:string,options?:{versions:number;backup:boolean}) => Promise<{ saved: boolean; filePath?: string; token?: string }>
      openFile: (recent?:string) => Promise<{opened:boolean;filePath:string;content:string;kind?:'text'|'html';warning?:string;layout?:Partial<import('./document').Layout>;token?:string}>
      releaseFile: (token:string) => Promise<void>
      markdown: (doc:unknown) => Promise<string>
      pickImage: () => Promise<{ picked: boolean; dataUrl?: string; filePath?: string }>
      exportDocx: (doc: unknown, layout:unknown,backup?:boolean) => Promise<{ saved: boolean; filePath?: string }>
      exportPdf: (backup?:boolean) => Promise<{ saved: boolean; filePath?: string }>
      exportText: (content: string, ext: string,backup?:boolean) => Promise<{ saved: boolean; filePath?: string }>
      recentFiles: () => Promise<string[]>
      writeAutosave: (id:string, content:string) => Promise<void>
      readAutosave: () => Promise<Array<{id:string; content:string}>>
      clearAutosave: (id:string) => Promise<void>
      windowMinimize: () => Promise<void>
      windowMaximize: () => Promise<void>
      windowClose: () => Promise<void>
    }
  }
}
