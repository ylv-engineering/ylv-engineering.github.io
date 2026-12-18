const {refs,records}=require('./catalogue.js')
const examples=require('./calculations.js')
const {principles}=require('./_principles.cjs')
const escape=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const notes=new Map(require('node:fs').readFileSync(require('node:path').join(__dirname,'_reconstruction.txt'),'utf8').trim().split('\n').map(line=>{
 const [,n,parts,test]=line.match(/^(\d+) ([^|]+)\|(.+)$/)
 return [+n,{parts,test}]
}))
if(notes.size!==records.length)throw Error('Check reconstruction notes')
const historical={
 5:['Suspended pencil and upright carbon','e32'],
 6:['Two series junctions and loose bridge','crossed'],
 9:['Flexible transmitting mirror','US235496'],
 66:['Ball and plate junction','US463569'],
 67:['Battery and induction-coil circuits','US203016'],
 68:['Conducting filling between two plates','US246512'],
 69:['Contact springs and retaining leaves','US250126'],
 70:['Chalk drum, spring and moisture roller','US221957']
}
const status=n=>historical[n]?'Historically reconstructed':'Conceptual'
function calc(n){
 const spec=examples[n]
 if(!spec)return ''
 const {caption,parameter,units,min,max,step,start,formula,compute}=spec
 return `<div class="example" data-calculation="${n}"><div><h4>${escape(caption)}</h4><p>${escape(formula)}</p><small>Independent example · The slider leaves the animation and recordings unchanged.</small></div>
 <div><label for="variable">${escape(parameter)} <b>${start} ${units}</b></label><input id="variable" type="range" min="${min}" max="${max}" step="${step}" value="${start}"><div class="result"><output for="variable">${escape(compute(start))}</output><button type="button">Reset</button></div></div></div>`
}
function levels(n){
 const {parts,test}=notes.get(n), [scope,ref]=historical[n]||[]
 const keys=[...new Set([ref,...records[n-1][8].split(' ')].filter(Boolean))]
 const sources=keys.map(k=>'<a href="'+escape(refs[k][1])+'" target="_blank" rel="noopener">'+escape(refs[k][0])+' ↗</a>').join(' ')
 return `<div class="levels">
 <details id="engineering"><summary><span class="kicker">02</span> Engineering <small>${examples[n]?'Principle and calculation':'Working principle'}</small></summary>
 ${principles(n)}${calc(n)}</details>
 <details id="reconstruction"><summary><span class="kicker">03</span> Reconstruction <small>${status(n)}${scope?' · component':''}</small></summary>
 <div class="evidence"><div><h3>${scope?escape(scope):'Conceptual model'}</h3>
 <p>${scope?'Only this part of the model follows the historical source. The surrounding apparatus and scale are illustrative.':'The model explains the process. Its proportions and animated motion are illustrative.'}</p>
 <a href="../#standards">How we classify models →</a></div>
 <div><h4>Construction evidence</h4><p>${escape(parts)}</p>
 <h4>Proposed verification</h4><p>${escape(test)}</p>
 <small>No replica measurements are available for this study. Use the sources below to check the design before fabrication.</small>
 <div class="refs">${sources}</div></div></div>
 </details></div>`
}
module.exports={levels,status,calc,historical}
