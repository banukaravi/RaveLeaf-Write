import { Extension, Node } from '@tiptap/core'
const rules = {lineHeight:'line-height',before:'padding-top',after:'margin-bottom',indent:'padding-left',first:'text-indent'}
export const ParagraphStyle=Extension.create({
  name:'paragraphStyle',
  addKeyboardShortcuts(){
    return {'Mod-j':()=>this.editor.commands.setTextAlign('justify')}
  },
  addGlobalAttributes(){
    return [{types:['doc'],attributes:{styles:{default:[],rendered:false}}},
      {types:['paragraph','heading'],attributes:{
      namedStyle:{default:null,rendered:false},
      widow:{default:false,parseHTML:el=>el.style.widows==='2',renderHTML:a=>a.widow?{style:'widows:2;orphans:2'}:{}},
      ...Object.fromEntries(Object.entries(rules).map(([key,css])=>[key,{
      default:null,
      parseHTML:(el:HTMLElement)=>el.style.getPropertyValue(css)||null,
      renderHTML:(attrs:Record<string,string>)=>attrs[key]?{style:css+':'+attrs[key]}:{}
    }]))}}]
  }
})


export const Columns=Node.create({
  name:'columns',group:'block',content:'(paragraph | heading)+',defining:true,
  addAttributes(){return {count:{default:2,rendered:false}}},
  parseHTML(){return [{tag:'div[data-columns]',getAttrs:el=>({count:el.dataset.columns==='3'?3:2})}]},
  renderHTML({node}){
    const count=node.attrs.count===3?3:2
    return ['div',{'data-columns':count,style:'column-count:'+count+';column-gap:24px'},0]
  },
})
