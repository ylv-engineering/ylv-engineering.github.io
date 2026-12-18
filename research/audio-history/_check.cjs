// Run after _build.cjs. Only the generated site and Node are needed.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const crypto = require('node:crypto')
const data = require('./catalogue.js')
const {cases, references, stills} = require('./_mechanisms.cjs')
const {stories, records, tracks, trackOwners, order, media, plates, refs} = data
process.chdir(__dirname)
const storyPath = n => 'stories/' + stories[n-1].slug + '.html'
const pages = ['index.html', ...order.map(storyPath), ...tracks.map(t=>'recordings/'+t[0]+'.html')]
const content = new Map(pages.map(f=>[f,fs.readFileSync(f,'utf8')]))
assert.equal(content.size, pages.length)
assert.equal(records.length, stories.length)
assert.deepEqual(order.slice().sort((a,b)=>a-b), stories.map((_,i)=>i+1))
const hashes = new Set()
const {systems}=require('./systems.js')
assert.equal(Object.keys(systems).length,stories.length)
const library=fs.readFileSync('parts.js','utf8')
const years = new Set()
for(const [i,n] of order.entries()){
  const [year] = records[n-1]
  years.add(year)
  const {slug} = stories[n-1]
  const html = content.get(storyPath(n))
  const [other,goal,...detail]=require('./_connections.cjs')[n]
  const limit=detail.at(-1)
  assert(html.includes('<h2>Motivation</h2>')&&html.includes('<h2>Drawback</h2>'),slug)
  assert(!html.includes('audible signal'),slug)
  assert(other!==n&&html.includes('../'+storyPath(other))&&goal&&limit&&html.includes('class="comparison"'),slug)
  assert(!html.includes('Hear example'),slug)
  assert(!/voice-study|data-voice|voice\.js|#speech|Play simulation|AudioContext/.test(html),slug)
  assert(html.includes('class="principle"'),slug)
  for(const id of ['introduction','engineering','reconstruction']){
    assert.equal(html.split('id="'+id+'"').length,2,slug+' '+id)
  }
  assert(html.includes('Proposed verification')&&html.includes('href="../#standards"'),slug)
  assert(html.includes('data-calculation="'+n+'"'),slug)
  const example=require('./calculations.js')[n]
  const {min,max,step,start,compute}=example
  assert(start>=min&&start<=max&&step>0,slug)
  assert.notEqual(compute(min),compute(max),slug)
  for(let j=0;j<=Math.round((max-min)/step);j++){
    assert(!/NaN|undefined|Infinity/.test(compute(min+j*step)),slug)
  }
  if(n===4)assert.equal(html.match(/data-seek=/g)?.length,4)
  if(n===7)assert(html.includes('id="carrier"')&&html.includes('id="iles"'))
  if([66,67,68].includes(n))assert(html.includes('class="setting"')&&cases[slug]?.steps.length===3,slug)
  if(i) assert(+year>=+records[order[i-1]-1][0],slug)
  const pager = html.split('class="pager"')[1]
  for(const j of [i-1,i+1]){
    if(order[j]) assert(pager.includes('../'+storyPath(order[j])),slug)
  }
  assert(cases[slug]&&html.includes('<canvas'),slug)
  assert(stories[n-1].photo&&html.includes(media[stories[n-1].photo]),slug)
  assert(html.split('id="photograph"')[1]?.split('</figure>')[0].includes(media[stories[n-1].photo]),slug)
  const story=stories[n-1]
  const image=media[story.photo]
  assert(/\.(?:png|jpg|jpeg|gif)$/i.test(image),slug+' needs a photograph')
  const thumbnail='media/model-'+slug+'.jpg'
  const route=systems[slug]
  assert(route?.input&&route.output&&route.path,slug+' needs an input, signal path and output')
  for(const part of [route.left,route.right])assert(library.includes("case '"+part+"'"),slug+' lacks '+part)
  if(media['path-'+slug]){
    const item=stories[n-1]
    assert(item.stages?.length===3&&html.includes('media/path-'+slug+'.svg'),slug)
    assert.equal(html.includes('<canvas'),Boolean(cases[slug]),slug)

  }
  if(cases[slug]){
    assert(cases[slug]||references[slug]||stills.includes(slug),slug)
    const photo = fs.readFileSync(thumbnail)
    const hash = crypto.createHash('sha256').update(photo).digest('hex')
    assert(!hashes.has(hash),'Duplicate preview for '+slug)
    hashes.add(hash)
    assert.equal(html.includes('<canvas'),Boolean(cases[slug]),slug)
    if(references[slug]) assert(html.includes(references[slug]+'.html#mechanism'),slug)
  }
}
for(let i=1877;i<=1950;i++)assert(years.has(String(i))&&data.years[i-1877],i)
assert.equal(years.size,data.years.length)
for(const [file,html] of content){
  assert(!html.includes('undefined'),file)
  for(const [,attr,link] of html.matchAll(/(href|src)="([^"]+)"/g)){
    if(/^https?:/.test(link)){
      assert.equal(attr,'href','External embed in '+file)
      continue
    }
    const [relative,id] = link.split('#')
    const target = relative ? path.join(path.dirname(file),relative) : file
    assert(fs.existsSync(target),file+' → '+link)
    if(id && target.startsWith('stories/') && content.has(target)){
      assert(content.get(target).includes('id="'+id+'"'),file+' → '+link)
    }
  }
}
for(const [key,,ref] of plates){
  assert(media[key] && refs[ref],key)
  assert(records.some(row=>row[9].split(' ').includes(key)),key)
}
for(const [i,[key,,,,,ref,seconds,peaks]] of tracks.entries()){
  const owner=trackOwners[i]
  assert(fs.existsSync(media[key]) && refs[ref],key)
  assert(seconds>0 && peaks.length===240 && Math.max(...peaks)===100,key)
  assert(data.audioByStory[owner].includes(i+1),key)
  assert(content.get(storyPath(owner)).includes(media[key]),key)
}
console.log(years.size,'years,',stories.length,'stories,',hashes.size,'distinct model previews,',tracks.length,'tracks,',plates.length,'plates')
