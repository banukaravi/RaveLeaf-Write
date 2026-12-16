import { defaults } from './document.ts'

export const templates = [
  {
    title:'Blank document', short:'', accent:'#574bd5',
    content:'<p></p>',
  },
  {
    title:'Research paper', short:'Research title', accent:'#345b9c',
    content:`<h1>Research title</h1>
      <p>Author · Department · University</p>
      <h2>Abstract</h2><p>Summarize the question, method, main finding and its significance.</p>
      <p><strong>Keywords</strong> — Add three to five terms.</p>
      <h2>1. Introduction</h2><p>What gap in the literature does this study address?</p>
      <h2>2. Materials and methods</h2><p>Describe the samples, procedure and analysis.</p>
      <h2>3. Results and discussion</h2><p>Present the evidence and discuss its limitations.</p>
      <h2>4. Conclusions</h2><p></p><h2>References</h2><p></p>`,
  },
  {
    title:'Lab report', short:'Experiment title', accent:'#147669',
    content:`<h1>Experiment title</h1><p>Name · Date · Laboratory</p>
      <h2>Objective</h2><p>State the question being tested.</p>
      <h2>Materials and procedure</h2><p></p>
      <h2>Observations</h2>
      <table><tbody><tr><th>Sample</th><th>Measurement (unit)</th><th>Notes</th></tr>
      <tr><td>Control</td><td></td><td></td></tr><tr><td>Sample 1</td><td></td><td></td></tr></tbody></table>
      <h2>Calculations</h2><p></p><h2>Discussion</h2><p>Consider uncertainty and possible sources of error.</p>
      <h2>Conclusion</h2><p></p>`,
  },
  {
    title:'Meeting notes', short:'Team meeting', accent:'#995620',
    content:`<h1>Team meeting</h1><p>Date · Attendees</p>
      <h2>Agenda</h2><ol><li>Review progress</li><li>Discuss open questions</li></ol>
      <h2>Decisions</h2><p></p><h2>Action items</h2>
      <table><tbody><tr><th>Task</th><th>Owner</th><th>Due date</th></tr>
      <tr><td></td><td></td><td></td></tr></tbody></table><h2>Next meeting</h2><p></p>`,
  },
  {
    title:'Formal letter', short:'Your name', accent:'#78448e',
    content:`<h1>Your name</h1><p>Your address<br>Email address</p><p>Date</p>
      <p>Recipient name<br>Organization<br>Address</p><p><strong>Subject</strong></p>
      <p>Dear [Name],</p><p>Explain why you are writing.</p>
      <p>Include the details the recipient needs and the action you are requesting.</p>
      <p>Yours sincerely,</p><p>Your name</p>`,
  },
  {
    title:'University thesis', short:'Thesis title', accent:'#205276',
    content:`<p style="text-align:center"><strong>University name</strong></p>
      <p style="text-align:center">Faculty and department</p>
      <p style="text-align:center"><strong>Thesis title</strong></p>
      <p style="text-align:center">Author · Registration number</p>
      <p style="text-align:center">Degree · Year</p>
      <div data-page-break></div>
      <h1 data-unnumbered>Abstract</h1><p>State the research question, methods, key results and conclusion.</p>
      <div data-page-break></div>
      <div data-academic-index="contents"></div>
      <div data-page-break></div>
      <h1 data-chapter-start>Introduction</h1><p>Describe the research problem and objectives.</p>
      <h2>Background</h2><p></p>
      <div data-page-break></div><h1>Materials and methods</h1><p></p>
      <div data-page-break></div><h1>Results and discussion</h1><p></p>
      <div data-page-break></div><h1>Conclusions</h1><p></p>
      <div data-page-break></div><div data-academic-index="sources"></div>`,
  },
  {
    title:'Science thesis',short:'Research title',accent:'#116960',
    content:`<p style="text-align:center"><strong>Research title</strong></p>
      <p style="text-align:center">Author and registration number</p>
      <p style="text-align:center">Department, faculty and university</p>
      <p style="text-align:center">Degree and submission date</p>
      <div data-page-break></div><h1 data-unnumbered>Abstract</h1><p></p>
      <div data-page-break></div><div data-academic-index="contents"></div>
      <div data-page-break></div><div data-academic-index="figures"></div><div data-academic-index="tables"></div>
      <div data-page-break></div><h1 data-chapter-start>Introduction</h1><h2>Research objectives</h2><p></p>
      <div data-page-break></div><h1>Literature review</h1><p></p>
      <div data-page-break></div><h1>Materials and methods</h1><h2>Experimental design</h2><p></p><h2>Data analysis</h2><p></p>
      <div data-page-break></div><h1>Results and discussion</h1><p></p>
      <div data-page-break></div><h1>Conclusions and recommendations</h1><p></p>
      <div data-page-break></div><div data-academic-index="sources"></div>
      <div data-page-break></div><h1 data-unnumbered>Appendices</h1><p></p>`,
  },
]

export function newDocument(index=0) {
  const template=templates[index]??templates[0]
  return {
    id:crypto.randomUUID(),title:template.short?template.title:'Untitled document',
    dirty:false,layout:{...defaults,frontPages:template.title==='University thesis'?3:template.title==='Science thesis'?4:0,headingColor:template.short?template.accent:defaults.headingColor,
      numbering:template.title==='Formal letter'?'None':defaults.numbering},
    comments:[],content:template.content,
  }
}
