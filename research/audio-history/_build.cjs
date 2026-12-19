// Rebuild all permalink pages with node research/audio-history/_build.cjs
const fs = require('node:fs')
process.chdir(__dirname)
const {stories,records,media,tracks,plates,refs,audioByStory,trackOwners,transfers,order:sequence} = require('./catalogue.js')
const {levels,status,historical}=require('./_levels.cjs')
const {people}=require('./_principles.cjs')
const models = require('./_mechanisms.cjs')
const connections=require('./_connections.cjs')
function connection(n){
  const [other,goal,...detail]=connections[n]||[]
  const limit=detail.pop(),gain=detail[0]
  if(!goal||!limit||other===n||!stories[other-1])throw Error('Supply a linked motivation and drawback for story '+n)
  const [year,title]=records[other-1]
  return `<div class="comparison">
    <div><h2>Motivation</h2><p>${escape(goal)}</p>${gain?`<p>${escape(gain)}</p>`:''}</div>
    <div><h2>Drawback</h2><p>${escape(limit)}</p></div>
    <a class="under" href="${storyPath(other)}">Compare · ${year} · ${escape(title)} →</a>
  </div>`
}
require('./_plates.cjs')()
// Reuse a working model when a later story depends on the same principle.
// The label names the shared part so that a comparison cannot be mistaken
// for a reconstruction of a later instrument.
const demonstrations=[
  ['edison-tinfoil','Compare the original foil mechanism','exhibition-phonograph parlor-1586'],
  ['berliner-contact','Compare the earlier single contact','blake-transmitter'],
  ['volta-electrotype','Trace the original negative','composite-disc'],
  ['green-wax','Follow a groove in depth','bell-voice'],
  ['smith-magnetism','Follow a magnetic signal from microphone to wire to receiver','paris-wire'],
  ['volta-electrotype','See how a groove becomes a metal ridge','victor-company gold-moulded columbia-double'],
  ['edison-effect','Watch the collector current change in a hot lamp','fleming-valve'],
  ['green-wax','Follow a vertical cut in section','pathe-sapphire diamond-disc'],
  ['edison-tinfoil','Trace the screw feed around a cylinder','fireside-feed wax-amberol blue-amberol dictation-cylinder'],
  ['audion-grid','Watch a small grid voltage control the plate current','transcontinental negative-feedback neumann-bottle point-transistor'],
  ['rice-kellogg','See the coil and diaphragm move together','magnavox-park nightingale dt48 altec-a4 unidyne-55'],
  ['wente-condenser','See why the first amplifier belongs near the capsule','electric-cut neumann-u47'],
  ['photographic-speech','Compare a photographic sound trace on glass','phonofilm photophone-film'],
  ['rca-ribbon','Compare the side null of a ribbon microphone','uniphase'],
  ['ader-opera','Follow two sound paths from a stage','blumlein orchestra-lines fantasound'],
  ['magnetophon','Follow the tape from supply reel to take-up','pfleumer-paper blattnerphone beecham-tape ac-bias stereo-tape rrg-r26 mullin-demo ampex-200a sony-g-type'],
  ['columbia-lp','Compare surface travel at the edge and centre of a disc','program-transcription radio-transcription vitaphone talking-books rca-45 rca-lp lacquer-disc']
]
function seeInside(slug){
 const demo=demonstrations.find(([, ,list])=>list.split(' ').includes(slug))
 if(!demo)return ''
 const [model,text]=demo
 if(!models.cases[model])throw Error('No 3D model for '+model)
 return `<p class="model-link"><a class="under" href="${model}.html#mechanism">▶ 3D · ${escape(text)} →</a></p>`
}
const archive=fs.readFileSync('index.html','utf8').replace(/<!--profiles-->[\s\S]*?<!--endprofiles-->/,()=> '<!--profiles-->'+people()+'<!--endprofiles-->')
fs.writeFileSync('index.html',archive)
const animated=Object.keys(models.cases)
const stills=[...Object.keys(models.references),...models.stills]
const base=archive.replace(/<div id="list"(?: data-models="[^"]*")?(?: data-stills="[^"]*")?>/,
  `<div id="list" data-models="${animated.join(' ')}" data-stills="${stills.join(' ')}">`)
if(base!==archive)fs.writeFileSync('index.html',base)
for(const slug of [...animated,...stills]){
  if(!fs.existsSync('media/model-'+slug+'.jpg'))throw Error('Missing model preview for '+slug)
}
for(const [slug,target] of Object.entries(models.references)){
  if(models.cases[slug]||!models.cases[target]||!stories.some(s=>s.slug===target))throw Error('Invalid mechanism reference for '+slug)
}
const escape = s => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const number = n => String(n).padStart(2,'0')
const storyPath = n => '../stories/' + stories[n-1].slug + '.html'
const trackPath = n => '../recordings/' + tracks[n-1][0] + '.html'
const plate = key => plates.find(p => p[0] === key)
const duration = t => Math.floor(t/60) + ':' + number(Math.floor(t%60))
if(sequence.length!==stories.length||new Set(sequence).size!==stories.length||sequence.some(n=>!stories[n-1]))throw Error('Invalid catalogue order')
const figure = (key,first=false,slug='',photo=false) => {
  const [id,description,src,credit,license]=plate(key)
  const caption=slug==='cros'&&key==='illo284'?'For comparison, an Edison cylinder machine. Its crank drives the recording surface past the point.':
    slug==='edison-paper'&&key==='illo285'?'For comparison, an Edison drum with a lengthwise feed and a head shown separately.':description
  return `<figure${photo?' id="photograph"':key==='illo360'?' id="iles"':''}>
    <a href="../${media[id]}" class="magnify" data-zoom aria-label="Enlarge image — ${escape(caption)}">
      <img src="../${media[id]}" alt="${escape(caption)}" ${first?'':'loading="lazy"'}><span aria-hidden="true">+</span>
    </a>
    <figcaption>${escape(caption)}<small>${escape(credit)}${license?' · <a class="under" href="'+escape(license)+'">Licence ↗</a>':''}</small></figcaption>
  </figure>`
}
function credits(sources,model){
  return `<section class="credits"><h2>Sources and credits</h2>
  <ul>${[...(model?.credit||[]).map(i=>models.sources[i]),...[...new Set(sources)].map(k=>refs[k])].map(([name,url])=>{
    return `<li><a href="${escape(url)}" rel="noopener noreferrer" target="_blank">${escape(name)} ↗</a> <small>${new URL(url).hostname.replace(/^www\./,'')}</small></li>`
  }).join('\n')}</ul></section>`
}
function audio(n,solo=false){
  const [key,date,title,place,note,ref,secs,peaks]=tracks[n-1]
  const bars=peaks.map((x,i)=>`M${2*i+1} ${50-x/2}v${Math.max(x,1)}`).join('')
  return `<div class="take" id="take-${n}">
    ${solo?'':`<p class="label">${escape(date)} · ${duration(secs)}</p><h3><a href="${trackPath(n)}">${escape(title)} ↗</a></h3>`}
    <small>${escape(place)}</small>
    <div class="wave" aria-hidden="true">
      <svg viewBox="0 0 480 100" preserveAspectRatio="none"><path d="${bars}" stroke="currentColor" stroke-width="1.45"/></svg>
      <span></span>
    </div>
    <audio controls preload="none" src="../${media[key]}" aria-label="${escape(title)} · ${escape(place)}"></audio>
    ${key==='stlouis'?'<small>MP3 listening copy · <a class="under" href="../media/stlouis.wav" download>Download original filtered WAV (3.1 MB)</a></small>\n    ':''}<p>${escape(note)}</p>
  </div>`
}
function write(path,title,description,markup,demo=false){
  const head=base.slice(0,base.indexOf('<section class="page-header">'))
    .replace(/<title>.*?<\/title>/,()=>`<title>${escape(title)} | ylv laboratories</title>`)
    .replace(/<meta name="description".*?>/,()=>`<meta name="description" content="${escape(description)}">`)
    .replaceAll('href="..','href="../..').replaceAll('src="..','src="../..')
    .replace('href="../../../zh/research/audio-history/"', () => `href="../../../zh/research/audio-history/${path.slice(3)}"`)
    .replace('href="history.css"','href="../history.css"')
    .replace('<body id="top">','<body class="story" id="top">')
    .replace('href="../../#audio-history"','href="../"')
  const viewer=demo?(demo.focus?'studies':demo.signal?'instruments':path==='../stories/cros.html'?'cros':'edison'):null
  const pageHead=viewer?head.replace('</head>','<link rel="stylesheet" href="../cros.css">\n</head>'):head
  const html=(demo||markup.includes('data-experiment=')?pageHead.replace('</head>','<link rel="stylesheet" href="../mechanism.css">\n</head>'):head)+markup+`
</main>
<footer class="site-footer"><span>© 2026 ylv laboratories</span><a href="#top">Back to top</a></footer>
<dialog id="zoom" aria-label="Enlarged image"><button type="button">Close ×</button><img alt=""><p></p></dialog>
<script src="../../playback.js"></script>
<script src="../reader.js"></script>${markup.includes('data-calculation=')?'\n<script type="module" src="../calculations.js"></script>':''}${demo&&!demo.focus?'\n<script src="../'+(demo.signal?'signals':'mechanism')+'.js"></script>':''}${viewer?'\n<script type="module" src="../'+viewer+'.js"></script>':''}
</body></html>\n`
  fs.writeFileSync(path.slice(3),html.replace(/[ \t]+$/gm,''))
}
const crumb = (id,label,section) => `<nav class="trail" aria-label="Breadcrumb">
  <a href="../">History</a><span>/</span><a href="../#${section}">${label}</a><span>/</span>${id}
</nav>`
function pager(n,all,path,name,section){
  const item=(k,label)=>k>0&&k<=all.length?`<a href="${path(k)}"><small>${label}</small>${escape(name(all[k-1]))}</a>`:`<a href="../#${section}"><small>All entries</small>History</a>`
  return `<nav class="pager" aria-label="Read in sequence">${item(n-1,'← Previous')}${item(n+1,'Next →')}</nav>`
}
const film = `<div class="film-take" id="film-clip"><video controls playsinline width="800" height="576" preload="none" poster="../media/frame.jpg" src="../media/dickson.mp4" aria-label="Violinist playing into a horn as two men dance"></video>
<p>Dickson experiment · Archival film and cylinder synchronized later · Violin and surface noise · 16 seconds · No dialogue</p>
<small>W. K. L. Dickson and William Heise, 1894–95. Cropped excerpt from the later synchronized presentation, 1:17.2–1:33.2. Synchronization by Walter Murch. Library of Congress, Motion Picture, Broadcasting, and Recorded Sound Division.</small>
<a class="under" href="../media/black-maria.mp4">View the silent excerpt</a></div>`
fs.mkdirSync('stories',{recursive:true})
fs.mkdirSync('recordings',{recursive:true})
function articleAudioLink(slug,sounds,hasFilm){
  if(hasFilm)return '<a class="under" href="#film-clip">Film ↓</a>'
  if(sounds.length)return '<a class="under" href="#take-'+sounds[0]+'">Listen ↓</a>'
  return ''
}
stories.forEach(({slug,heading,body,related},i)=>{
  const n=i+1, [year,title,place,category,basis,lead,context,note,cites,images]=records[i]
  const pics=images.split(' '), sounds=audioByStory[n]||[], hasFilm=n===39||n===40
  const evidence=[...cites.split(' '),...pics.map(k=>plate(k)[2]),...sounds.map(k=>tracks[k-1][5])]
  if(hasFilm)evidence.push('film','b70')
  const more=records[related-1]
  const labels={4:'Listen to the surviving foil',25:'London and New Jersey · 1888',26:'Two transfers of one metal ring',27:'Two metal rings at different speeds',28:'The pianist and the European tour',29:'A contemporary march, recorded in 1889',31:'Earlier metal prototypes',35:'Earlier brown-wax examples from the tour',37:'For comparison · Edison’s American doll trials',41:'Earlier cylinder speech · 1888',48:'A performance recorded before the Home',53:'A musical cylinder recorded in 1889'}
  const target=models.references[slug]
  const original=target&&records[stories.findIndex(s=>s.slug===target)]
  const principle={'blake-transmitter':'The single contact','composite-disc':'Making a negative','bell-voice':'Reading a vertical groove'}
  const reference=target?`<div id="mechanism" class="related"><span class="label">${principle[slug]||"How it works"} · ${original[0]}</span><a href="${target}.html#mechanism">Explore ${escape(original[1])} in 3D →</a></div>`:''
  const transfer=transfers[tracks[sounds[0]-1]?.[0]]
  const listening=sounds.length?`<section class="sound-block"><h2>${transfer?'Listen to the optical transfer':labels[n]}</h2>
    <p class="provenance">${[29,31,35,37,41,48,53].includes(n)?'Period comparison only. These recordings come from other equipment.':'Archival transfer. The animation is silent. The recording includes the effects of preservation and playback.'}</p>
    <p>${transfer?transfer+' · Smithsonian, Berkeley Lab and Library of Congress · MP3 listening copy':n===4?'miSci collection · Optical recovery by Berkeley Lab and the Library of Congress, 2012.':'Thomas Edison National Historical Park · National Park Service. Each waveform shows the peak level relative to its own recording.'}</p>
    ${n===4?`<div class="foil-guide"><h3>What is making that sound?</h3>
      <p><button data-seek="0">0:00 · Lead-in</button> Listen before the music starts. A fold crosses successive turns of the spiral. Each crossing can make a tick. A flattened dent loses part of the original vibration, even in an optical scan.</p>
      <p><button data-seek="2.48">0:02 · Cornet</button> Follow a sustained note. If the hand crank slowed down, the dents crowded together. Read at a uniform speed, that stretch sounds higher. A faster crank has the opposite effect. The player can bend the pitch too.</p>
      <p><button data-seek="26.33">0:26 · Mary</button> <button data-seek="36.99">0:37 · Laughter</button> Compare the blurred consonants with the clearer rhythm of the laugh. The diaphragm and foil captured some frequencies better than others. Filtering reduces noise but cannot reconstruct a lost dent.</p>
      <small>These positions follow the <a class="under" href="${refs.irene[1]}">2012 optical recovery</a>. The <a class="under" href="${refs.registry[1]}">later speed correction</a> is a separate treatment.</small>
    </div>`:''}
    <div class="takes">${sounds.map(k=>audio(k)).join('\n')}</div></section>`:''
  const article=`${crumb(number(sequence.indexOf(n)+1),year+' catalogue','y'+year)}
  <article>
    <header class="story-title"><p class="label">${year} &nbsp; / &nbsp; ${escape(place)} &nbsp; / &nbsp; ${escape(category)}</p>
    <h1>${escape(title)}</h1><p class="basis">${escape(basis)}</p>
    <nav class="story-media" aria-label="Story media"><a class="under" href="#mechanism">Animation ↓</a><a class="under" href="#engineering">Engineering ↓</a><a class="under" href="#reconstruction">Reconstruction ↓</a><a class="under" href="#photograph">${n===39?'Film frame':'Photograph'} ↓</a>${articleAudioLink(slug,sounds,hasFilm)}</nav></header>
    <div class="opening" id="introduction"><span class="kicker">01 &nbsp; Introduction</span><p>${escape(lead)}</p></div>
    ${connection(n)}
    <div class="grade"><a href="#reconstruction">${status(n)}${historical[n]?' · '+escape(historical[n][0]):''} ↓</a><small>Silent 3D study · Choose Mechanism for cutaway controls</small></div>
    ${reference||models.render(slug)}${levels(n)}${target&&n!==4?`<figure class="study-still"><img src="../media/model-${slug}.jpg" alt="${escape(title)}"><figcaption>ylv laboratories · interpretive study of ${escape(title)}</figcaption></figure>`:''}${transfer||target||n===4?listening:''}<div class="spread">
      <div class="copy">
        <h2>${escape(heading)}</h2><p>${escape(body[0])}</p>
        <p>${escape(body[1])}</p>
        ${slug==='hughes-nails'?`<h3 id="hughes-letter">What Hughes compared</h3><p>In his <a class="under" href="${refs.hughes[1]}" target="_blank" rel="noopener noreferrer">August 1878 account ↗</a>, Hughes argued that ordinary conductors could detect very small vibrations. Edison’s telephone pressed a diaphragm against a carbon button. Hughes’s <a class="under" href="hughes-carbon.html#mechanism">carbon-pencil experiment</a> used a loose junction, as the nails did. A fair sensitivity test would apply the same sound pressure to each microphone and measure the output with the same battery and receiver. These animations illustrate the principle and have no calibrated gain.</p>`:''}${context?`<h3>Historical context</h3><p>${escape(context)}</p>`:''}
        <h3>Reading the evidence</h3><p>${escape(note)}</p>
      </div>
      <aside aria-label="Story media">${hasFilm?film:''}
      ${pics.map((k,j)=>n===40&&k==='frame'?'':figure(k,j===0,slug,k===stories[i].photo)).join('\n')}
      ${seeInside(slug)}</aside>
    </div>
    ${transfer||target||n===4?'':listening}
    ${related===connections[n][0]||target===stories[related-1].slug?'':`<div class="related"><span class="label">Related story · ${more[0]}</span><a href="${storyPath(related)}">${escape(more[1])} →</a></div>`}
    ${credits(evidence,models.cases[slug])}
  </article>
  ${pager(sequence.indexOf(n)+1,sequence,i=>storyPath(sequence[i-1]),i=>records[i-1][1],'catalogue')}`
  write(storyPath(n),title,lead,article,models.cases[slug])
})
tracks.forEach(([key,date,title,place,note,ref,secs],i)=>{
  const n=i+1,owner=trackOwners[i],r=records[owner-1],image=r[9].split(' ').find(k=>!k.startsWith('archive'))||r[9].split(' ')[0]
  const carrier=transfers[key]||(owner===4?'Tinfoil · Optical transfer, 2012':i===0||i===1?'Metal prototype · 80 rpm':i===2?'Metal cylinder · 95 rpm':i<14?'Brown-wax cylinder · European tour':'Yellow paraffin cylinder')
  const caption=transfers[key]?carrier:owner===4?'The surviving sheet from the miSci collection.':i<3?'The photograph shows the later production mechanism.':owner===28?'Portrait of the recording engineer.':'Period illustration for context. The recording apparatus for this performance has not been identified from the sound.'
  const suffix=i===0?' · Restored':i===1?' · Unrestored':''
  write(trackPath(n),title+suffix,note,`${crumb(number(n),'Listening room','listen')}
  <article><header class="story-title"><p class="label">${escape(date)} / ${duration(secs)}</p><h1>${escape(title+suffix)}</h1><p class="basis">${carrier}</p></header>
  <div class="spread"><div class="copy">${audio(n,true)}
    <small>Waveform normalized to this transfer’s peak. ${transfers[key]?'MP3 listening copy of the IRENE optical transfer.':owner===4?'The waveform comes from the IRENE project’s filtered mono transfer.':'The audio is the original park MP3.'}</small>
    <h2>${escape(stories[owner-1].heading)}</h2><p>${escape(stories[owner-1].body[0])}</p>
    <p><a class="under" href="${storyPath(owner)}">${escape(r[1])} →</a></p>
    <p>${transfers[key]?'Smithsonian National Museum of American History · Lawrence Berkeley National Laboratory · Library of Congress':owner===4?'miSci · Lawrence Berkeley National Laboratory and Library of Congress':'Thomas Edison National Historical Park · National Park Service'}</p>
  </div><aside>${figure(image,true)}<small>${caption}</small></aside></div>
  ${credits([ref,plate(image)[2],...r[8].split(' ')])}</article>
  ${pager(n,tracks,trackPath,t=>t[2],'listen')}`)
})
