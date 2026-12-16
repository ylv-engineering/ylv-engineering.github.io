const $=s=>document.getElementById(s), {media,records,years,tracks,plates,refs}=DATA
const escapeHTML = text => text.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const ext=(k,title)=>'<a target="_blank" rel="noopener noreferrer" href="'+escapeHTML(refs[k][1])+'">'+escapeHTML(title||refs[k][0])+' ↗</a>'
const links=s=>s.split(' ').map(k=>ext(k)).join(' ')
const opts=(s)=>s? s.split(' '):[]
$('vid').src=media['black-maria']
$('vid').poster=media.frame
$('filmrefs').innerHTML=links('film b70 d50')
$('soundrefs').innerHTML=links('doll1 doll3 c42')
$('extras').innerHTML=[['g61','1877 · Smithsonian video tour of the tinfoil machine'],['g60','1878 · St Louis tinfoil recovery presentation'],['a40','1884–85 · Smithsonian Volta experiments and Bell’s voice'],['a52','c. 1888 · The Lost Chord, piano and cornet'],['a56','1888 · Arthur Sullivan speaks in London'],['a54','c. 1888 · A spoken message attributed to Edison'],['c49','1888–90 · All eight known digitized doll performances in the park exhibition'],['b51','1890 · Emile Berliner, Auld Lang Syne'],['e80','1890 · Passamaquoddy narrative and community notes'],['c30','c. 1890 · La Media Noche, US Marine Band'],['g70','1893 · French talking dolls and the Lioret collection'],['c52','1890s · Vess Ossman, banjo with piano'],['c513','1899 · Sousa’s Band, Old Hundred']].map(a=>ext(...a)).join('')
$('tracks').innerHTML=tracks.map(([id,d,t,p,n,s],i)=>'<article id="'+id+'"><span class="label">'+String(i+1).padStart(2,'0')+' / '+d+'</span><h3>'+t+'</h3><small>'+p+'</small><p>'+n+'</p><audio aria-label="'+t+'" controls preload="none" data-key="'+id+'"></audio><div class="refs">'+ext(s,'Park record')+' <a href="#r'+(i<2?26:i===2?27:28)+'">Equipment</a></div></article>').join('')
document.querySelectorAll('audio').forEach(a=>a.src=media[a.dataset.key])
const byId=Object.fromEntries(plates.map((p,i)=>[p[0],i+1]))
$('gallery').innerHTML=plates.map(([id,cap,s,credit],i)=>'<figure id="p'+(i+1)+'"><img loading="lazy" tabindex="0" role="button" data-key="'+id+'" alt="'+escapeHTML(cap)+'"><small>PL. '+String(i+1).padStart(2,'0')+' / '+credit+'</small><figcaption>'+escapeHTML(cap)+'</figcaption><div class="refs">'+ext(s,'Source')+'</div></figure>').join('')
const zoom=$('zoom')
document.querySelectorAll('figure img[data-key]').forEach(img=>{img.src=media[img.dataset.key];img.onclick=()=>{zoom.querySelector('img').src=img.src;zoom.querySelector('img').alt=img.alt;zoom.querySelector('p').textContent=img.alt;zoom.showModal()};img.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();img.click()}}})
const extras={3:['g61','Museum video'],4:['g60','Recovered sound'],17:['a40','Listen online'],18:['a40','Listen online'],26:['#d10','Compare two transfers'],27:['#d30','Play the ring'],28:['#e1','Hear the tour'],31:['#d10','Hear the prototypes'],32:['b51','Berliner recording'],37:['g70','French collection'],39:['#film','Play excerpt'],40:['#film','Related film'],64:['c513','Band recording']}
function entry(r,i){
 const [y,title,place,type,d,desc,context,note,s,images]=r,id=i+1
 let add=extras[id],link=add?(add[0][0]==='#'?'<a href="'+add[0]+'">'+add[1]+' →</a>':ext(...add)):''
 return '<details class="record" id="r'+id+'"><summary><span class="num">'+String(id).padStart(2,'0')+'</span><div><span class="name">'+title+'</span><small>'+place+' · '+type+' · '+d+'</small></div></summary><div class="body"><div class="thumb">'+opts(images).map(k=>'<a href="#p'+byId[k]+'"><img loading="lazy" data-img="'+k+'" alt="'+escapeHTML(plates[byId[k]-1][1])+'"><br>Plate '+byId[k]+' ↗</a>').join('')+'</div><p>'+desc+'</p><div class="label">Context</div><p>'+context+'</p><div class="label">Identification & evidence</div><p>'+note+'</p><div class="refs">'+link+' <a href="#r'+id+'">Entry '+id+'</a><br>'+links(s)+'</div></div></details>'
}
$('list').innerHTML=years.map(([title,note,s],j)=>{const y=j+1877;return '<div id="y'+y+'"><div class="year"><div class="date">'+y+'</div><div><h3>'+title+'</h3><p>'+note+'</p><div class="refs">'+links(s)+'</div></div></div>'+records.map((r,i)=>+r[0]===y?entry(r,i):'').join('')+'</div>'}).join('')
document.querySelectorAll('[data-img]').forEach(im=>im.src=media[im.dataset.img])
$('prices').innerHTML=[[56,'$5','Q · retail year disputed'],[59,'$7.50','Gem · introduction'],[57,'$10','QQ · cabinet version'],[53,'$20','Standard · September 1898 advertisement'],[44,'$40','Bijou N · secondary estimate of offer'],[62,'$75 → $50','AG · reduction date uncertain'],[61,'$100','Home Grand · compact machine'],[63,'$100','Slot Grand · coin operation'],[60,'$125','Concert · large records $4 each'],[58,'$300 → $150','GG · initial and reduced price']].map(([i,p,n])=>'<tr><td><a href="#r'+i+'">'+records[i-1][1]+'</a></td><td>'+p+'</td><td>'+n+'</td></tr>').join('')
$('bibliography').innerHTML=Object.keys(refs).sort((a,b)=>refs[a][1].localeCompare(refs[b][1])).map(k=>'<li>'+ext(k)+'<small>'+new URL(refs[k][1]).hostname+'</small></li>').join('')
let year='',all=false
const q=$('search'),kind=$('kind'),norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim()
const words=records.map(r=>norm(r.slice(0,8).join(' ')))
for(const k of [...new Set(records.map(r=>r[3]))].sort())kind.add(new Option(k,k))
for(const y of ['',...years.map((_,i)=>String(1877+i))]){let b=document.createElement('button');b.textContent=y||'All';b.dataset.year=y;b.onclick=()=>{year=y;kind.value=q.value='';filter()};$('years').append(b)}
function filter(){
 const terms=norm(q.value).split(' ').filter(Boolean)
 let n=0
 for(const b of $('years').children){let active=b.dataset.year===year;b.classList.toggle('on',active);b.setAttribute('aria-pressed',active)}
 records.forEach((r,i)=>{let hit=(!year||year===r[0])&&(!kind.value||kind.value===r[3])&&terms.every(t=>words[i].includes(t));$('r'+(i+1)).hidden=!hit;if(hit)n++})
 let visible=0
 years.forEach(([t,s],j)=>{let y=String(1877+j),box=$('y'+y);box.hidden=!(box.querySelector('details:not([hidden])')||(!kind.value&&(!year||year===y)&&terms.every(w=>norm(y+' '+t+' '+s).includes(w))));if(!box.hidden)visible++})
 $('count').textContent=visible?n+' catalogue entries · '+visible+' year notes':'No matches. Clear the filters or try another term.'
}
function reset(){year=kind.value=q.value='';filter()}
q.oninput=kind.onchange=filter;$('reset').onclick=reset
$('expand').onclick=()=>{all=!all;document.querySelectorAll('.record').forEach(r=>r.open=all);$('expand').textContent=all?'Collapse entries':'Expand entries'}
function go(){const id=location.hash.slice(1),el=$(id);if(!el)return;if(el.classList.contains('record')){if(el.hidden)reset();el.open=true}requestAnimationFrame(()=>el.scrollIntoView({behavior:"instant"}))}
addEventListener('hashchange',go);document.addEventListener('click',e=>{const a=e.target.closest('a');if(a&&a.getAttribute("href")===location.hash&&location.hash)go()});filter();go()
