export type Decision = 'save' | 'discard' | 'cancel'
export type CloseTarget = {
  name: string
  revision: () => number
  dirty: () => boolean
  pending: () => Promise<boolean> | null
  save: () => Promise<boolean>
  finish: () => Promise<void>
  release: () => void
}

// Make every decision before deleting any discarded drafts. A cancellation
// in the last tab must leave all previously discarded tabs recoverable.
export async function prepareClose(targets: CloseTarget[], ask: (name:string)=>Promise<Decision>) {
  const versions = targets.map(t=>t.revision())
  for (const target of targets) {
    const pending = target.pending()
    if (pending && !await pending) return false
    if (!target.dirty()) continue
    const decision = await ask(target.name)
    if (decision === 'discard') continue
    if (decision !== 'save' || !await target.save() || target.dirty()) return false
  }
  return targets.every((t,i)=>t.revision()===versions[i] && !t.pending())
}

export function singleSave() {
  let current: Promise<boolean> | null = null
  return {
    pending: () => current,
    run(work:()=>Promise<boolean>) {
      if (!current) current = work().finally(()=>{ current=null })
      return current
    },
  }
}
