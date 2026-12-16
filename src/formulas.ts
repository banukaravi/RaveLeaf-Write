import type { DOMOutputSpec } from '@tiptap/pm/model'

const symbols:Record<string,string>={
  partial:'∂',nabla:'∇',neq:'≠',propto:'∝',equiv:'≡',div:'÷',prod:'∏',phi:'φ',psi:'ψ',tau:'τ',chi:'χ',nu:'ν',eta:'η',
  alpha:'α',beta:'β',gamma:'γ',delta:'δ',Delta:'Δ',theta:'θ',lambda:'λ',
  mu:'μ',pi:'π',sigma:'σ',Sigma:'Σ',omega:'ω',Omega:'Ω',rho:'ρ',epsilon:'ε',
  pm:'±',times:'×',cdot:'·',le:'≤',ge:'≥',approx:'≈',to:'→',infty:'∞',sum:'∑',int:'∫'
}
const ns='http://www.w3.org/1998/Math/MathML '
type MathNode=DOMOutputSpec
const element=(name:string,...children:(MathNode|string)[]):MathNode=>[ns+name,...children]

// Restricted notation parsed into browser MathML, never interpolated HTML.
export function equation(input:string):MathNode {
  const chars=Array.from(input.trim())
  let i=0
  function group(depth:number):MathNode {
    if(chars[i]!=='{')throw Error('Use braces around the expression.')
    i++
    return row(depth+1)
  }
  function atom(depth:number):MathNode {
    if(chars[i]==='{')return group(depth)
    if(!chars[i] || ['}','^','_'].includes(chars[i]))throw Error('Add a value after the operator.')
    let c=chars[i++]
    if(c==='\\'){
      let name=''
      while(i<chars.length && /[a-z]/i.test(chars[i]))name+=chars[i++]
      if(name==='frac')return element('mfrac',group(depth),group(depth))
      if(name==='root')return element('mroot',group(depth),group(depth))
      if(['sin','cos','tan','log','ln','exp','lim','max','min'].includes(name))return element('mi',name)
      if(name==='sqrt')return element('msqrt',group(depth))
      if(!Object.hasOwn(symbols,name))throw Error('Unknown symbol. Try \\pi or enter the symbol directly.')
      c=symbols[name]
    }
    if(/\d/.test(c)){
      while(i<chars.length && /[.0-9]/.test(chars[i]))c+=chars[i++]
      return element('mn',c)
    }
    return element(/\p{L}/u.test(c)?'mi':'mo',c)
  }
  function row(depth:number):MathNode{
    if(depth>24)throw Error('Too many nested groups.')
    const children:MathNode[]=[]
    while(i<chars.length && chars[i]!=='}'){
      if(/\s/.test(chars[i])){i++;continue}
      const base=atom(depth)
      let sub:MathNode|undefined,sup:MathNode|undefined
      while(chars[i]==='_'||chars[i]==='^'){
        const op=chars[i++]
        if(op==='_'){
          if(sub)throw Error('Use braces for a nested subscript.')
          sub=atom(depth)
        }else{
          if(sup)throw Error('Use braces for a nested exponent.')
          sup=atom(depth)
        }
      }
      children.push(sub&&sup?element('msubsup',base,sub,sup):sub?element('msub',base,sub):sup?element('msup',base,sup):base)
    }
    if(depth && chars[i++]!=='}')throw Error('Missing closing brace.')
    if(!children.length)throw Error('Enter an expression.')
    return element('mrow',...children)
  }
  const body=row(0)
  if(i!==chars.length)throw Error('Unexpected closing brace.')
  return element('math',body)
}

const digits='0123456789+-'
const sub='₀₁₂₃₄₅₆₇₈₉₊₋',sup='⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻'
export function chemical(input:string){
  return input.replace(/\^\{?(\d*[+-]|\d+)\}?|([A-Za-z)\]])(\d+)|->/g,
    (full,charge,base,count)=>{
      if(full==='->')return '→'
      return (base||'')+Array.from(String(charge||count),c=>(charge?sup:sub)[digits.indexOf(c)]).join('')
    })
}
