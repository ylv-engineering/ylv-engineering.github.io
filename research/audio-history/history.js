const label = window.historyLabel || (text => text)
const ui = text => escapeHTML(label(text))
const $=s=>document.getElementById(s), {media,records,years,tracks,plates,refs}=DATA
const escapeHTML = text => text.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const ext=(k,title)=>'<a target="_blank" rel="noopener noreferrer" href="'+escapeHTML(refs[k][1])+'">'+escapeHTML(title||refs[k][0])+' ↗</a>'
const opts=(s)=>s? s.split(' '):[]
const story = n => 'stories/' + DATA.stories[n-1].slug + '.html'
const recording = id => 'recordings/' + id + '.html'
const two = n => String(n).padStart(2,'0')
$('vid').src=media.dickson
$('vid').poster=media.frame
$('filmrefs').innerHTML=`<a href="${story(39)}">${ui('Read the Dickson story →')}</a><a href="${story(40)}">${ui('The Kinetophone →')}</a>`
$('soundrefs').innerHTML=`<a href="${story(26)}">${ui('Doll experiments')}</a><a href="${story(28)}">${ui('Wangemann’s tour')}</a><a href="${story(25)}">${ui('Early Edison recordings')}</a>`
$('tracks').innerHTML=tracks.map(([id,d,t,p,n,s,secs],i)=>`
  <article id="${id}"><span class="label">${escapeHTML(d)}</span>
    <h3>${escapeHTML(t)}</h3><small>${escapeHTML(p)} · ${Math.floor(secs/60)}:${two(Math.floor(secs%60))}</small>
    <p>${escapeHTML(n)}</p>
    <audio aria-label="${escapeHTML(t)}" controls preload="none" src="${media[id]}"></audio>
    <div class="refs"><a href="${recording(id)}">${ui('Open recording →')}</a><a href="${story(DATA.trackOwners[i])}">${ui('Related story →')}</a></div>
  </article>`).join('')
$('gallery').innerHTML=plates.map(([id,cap,s,credit,license],i)=>{
  const owner=records.findIndex(r=>opts(r[9])[0]===id)
  const fallback=records.findIndex(r=>opts(r[9]).includes(id))
  const item=(owner<0?fallback:owner)+1
  return `<figure id="p${i+1}">
    <a href="${media[id]}" class="magnify" data-zoom aria-label="${ui('Enlarge plate')} ${i+1}">
      <img loading="lazy" src="${media[id]}" alt="${escapeHTML(cap)}"><span aria-hidden="true">+</span>
    </a><small>${ui('Plate')} ${two(i+1)} / ${escapeHTML(credit)}</small>
    <figcaption>${escapeHTML(cap)}</figcaption>
    <div class="refs"><a href="${story(item)}">${escapeHTML(records[item-1][1])} →</a>
    <a href="#source-${s}">${ui('Credit')}</a>${license?'<a href="'+escapeHTML(license)+'">'+ui('Licence ↗')+'</a>':''}</div></figure>`
}).join('')
const sequence=DATA.order
// Keep stable recording identifiers while presenting the transfers in listening order.
const room=$('tracks')
const rank=new Map(tracks.map(([id],i)=>[id,sequence.indexOf(DATA.trackOwners[i])]))
const ordered=[...room.children].sort((a,b)=>rank.get(a.id)-rank.get(b.id))
room.replaceChildren(...ordered)
const animated=new Set(($('list').dataset.models||'').split(' '))
function entry(r,i){
 const [y,title,place,type,d,desc,context,note,s,images]=r,id=i+1
 const {slug}=DATA.stories[i], sound=DATA.audioByStory[id]
 const model=animated.has(slug)
 const thumbnail=media.frame.slice(0,media.frame.lastIndexOf('/')+1)+'model-'+slug+'.jpg'
 return `<a class="record" id="r${id}" href="${story(id)}">
  <span class="num">${two(sequence.indexOf(id)+1)}</span>
  <img loading="lazy" width="116" height="84" src="${thumbnail}" alt="">
  <span><span class="name">${escapeHTML(title)}</span>
    <small>${escapeHTML(place)} · ${escapeHTML(type)} · ${escapeHTML(d)}</small>
    <span class="teaser">${escapeHTML(DATA.stories[i].heading)}${model?' · ▶ '+ui('Animation') :''}${sound?' · '+ui('Archive audio') :''}${id===39||id===40?' · '+ui('Film') :''}</span>
  </span><span class="arrow" aria-hidden="true">↗</span></a>`
}
$('list').innerHTML=years.map(([title,note,s],j)=>{
  const y=j+1877
  const items=sequence.filter(n=>+records[n-1][0]===y).map(n=>entry(records[n-1],n-1)).join('')
  return `<div id="y${y}"><div class="year"><div class="date">${y}</div>
    <div><h3>${escapeHTML(title)}</h3><p>${escapeHTML(note)}</p>
      <div class="refs">${s.split(' ').map(k=>`<a href="#source-${k}">${escapeHTML(refs[k][0])}</a>`).join(' ')}</div>
    </div></div>${items}</div>`
}).join('')

$('prices').innerHTML=[[56,'$5','Q · retail year disputed'],[59,'$7.50','Gem · introduction'],[57,'$10','QQ · cabinet version'],[53,'$20','Standard · September 1898 advertisement'],[44,'$40','Bijou N · secondary estimate of offer'],[62,'$75 → $50','AG · reduction date uncertain'],[61,'$100','Home Grand · compact machine'],[63,'$100','Slot Grand · coin operation'],[60,'$125','Concert · large records $4 each'],[58,'$300 → $150','GG · initial and reduced price']].map(([i,p,n])=>'<tr><td><a href="'+story(i)+'">'+records[i-1][1]+'</a></td><td>'+p+'</td><td>'+ui(n)+'</td></tr>').join('')
$('bibliography').innerHTML=Object.keys(refs).sort((a,b)=>refs[a][1].localeCompare(refs[b][1])).map(k=>'<li id="source-'+k+'">'+ext(k)+'<small>'+new URL(refs[k][1]).hostname+'</small></li>').join('')
let year=''
const q=$('search'),kind=$('kind'),norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9\u3400-\u9fff]+/g,' ').trim()
const words=records.map((r,i)=>norm([...r.slice(0,8), DATA.stories[i].heading,...DATA.stories[i].body,...(DATA.stories[i].stages||[])].join(' ')))
for(const k of [...new Set(records.map(r=>r[3]))].sort())kind.add(new Option(k,k))
for(const y of ['',...years.map((_,i)=>String(1877+i))]){let b=document.createElement('button');b.textContent=y||label('All');b.dataset.year=y;b.onclick=()=>selectYear(y);$('years').append(b)}
function filter(){
 const terms=norm(q.value).split(' ').filter(Boolean)
 let n=0
 for(const b of $('years').children){let active=b.dataset.year===year;b.classList.toggle('on',active);b.setAttribute('aria-pressed',active)}
 records.forEach((r,i)=>{let hit=(!year||year===r[0])&&(!kind.value||kind.value===r[3])&&terms.every(t=>words[i].includes(t));$('r'+(i+1)).hidden=!hit;if(hit)n++})
 let visible=0
 years.forEach(([t,s],j)=>{let y=String(1877+j),box=$('y'+y);box.hidden=!(box.querySelector('.record:not([hidden])')||(!kind.value&&(!year||year===y)&&terms.every(w=>norm(y+' '+t+' '+s).includes(w))));if(!box.hidden)visible++})
 $('count').textContent=visible?n+' '+label(n===1?'story':'stories')+' · '+visible+' '+label(visible===1?'year note':'year notes'):label('No matches. Clear the filters or try another term.')
}
function selectYear(value,bookmark=true){
  year=value
  kind.value=q.value=''
  filter()
  if(bookmark){
    history.replaceState(null,'',year?'#y'+year:'#catalogue')
    document.querySelector('.lang-switch').hash=location.hash
  }
}
function reset(){selectYear('')}
q.oninput=kind.onchange=filter;$('reset').onclick=reset

function go(){
  const id=location.hash.slice(1)
  const el=$(id)
  if(!el)return
  if(/^y(?:18|19)[0-9]{2}$/.test(id))selectYear(id.slice(1),false)
  if(el.classList.contains('record')){
    location.replace(story(Number(id.slice(1))))
    return
  }
  requestAnimationFrame(()=>el.scrollIntoView({behavior:'instant'}))
}
addEventListener('hashchange',go)
filter()
go()

// Convenience toggle only. Guide content remains on the public page.
const guide=$('field')
let previousElement,previousY
function setGuide(open){
 if(open===!guide.hidden)return
 if(open){
  previousElement=document.activeElement
  previousY=window.scrollY
  guide.hidden=false
  guide.focus({preventScroll:true})
  guide.scrollIntoView({block:'start',behavior:'instant'})
 }else{
  guide.hidden=true
  previousElement?.focus({preventScroll:true})
  scrollTo({top:previousY,behavior:'instant'})
 }
}
$('hide-guide').onclick=()=>setGuide(false)
document.addEventListener('keydown',event=>{
 const target=event.target
 if(event.defaultPrevented||event.repeat||event.isComposing||target.isContentEditable||
    target.closest('input,select,textarea,[role=textbox],dialog,#reviews')||document.querySelector('dialog[open]'))return
 if(event.ctrlKey&&event.shiftKey&&!event.altKey&&!event.metaKey&&event.code==='KeyG'){
  event.preventDefault()
  setGuide(guide.hidden)
 }else if(event.key==='Escape'&&!guide.hidden)setGuide(false)
})
