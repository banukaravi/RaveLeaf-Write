/** All measurements are unzoomed CSS pixels relative to the first body line. */
export const PAGE_GAP = 24

export function pageFlow(height: number, topMargin: number, bottomMargin = topMargin) {
  const capacity = height - topMargin - bottomMargin
  const stride = height + PAGE_GAP
  let page = 0
  let offset = 0
  let reserved = 0

  function advance(top: number) {
    reserved = 0
    const gap = ++page * stride - (top + offset)
    offset += gap
    return gap
  }

  return {
    get count() { return page + 1 },
    advance,
    fits(bottom: number, notes = 0) {
      return bottom + offset <= page * stride + capacity - reserved - notes + 0.25
    },
    keep(top:number,bottom:number,notes=0){
      return !this.fits(bottom,notes) && top+offset>page*stride+0.25 ? advance(top) : 0
    },
    place(top: number, bottom: number, notes = 0) {
      let gap = 0
      if (!this.fits(bottom,notes) && top + offset > page * stride + 0.25) {
        gap = advance(top)
      }
      // A single oversized unsplittable item must not create an infinite loop.
      page = Math.max(page, Math.ceil((bottom + offset - capacity - 0.25) / stride))
      reserved += notes
      return gap
    },
  }
}

// Include rows joined by overlapping vertical merges, even when a later
// cell extends beyond the end of the first span.
export function mergedRows(start:number,total:number,span:(index:number)=>number){
  let end=start+1
  for(let i=start;i<end;i++)end=Math.min(total,Math.max(end,i+span(i)))
  return end
}
