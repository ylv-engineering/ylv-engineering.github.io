// Stable IDs, independent of chronological position.
const {stories,records,plates,media,refs}=require('./catalogue.js')
const escape=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const profiles=[
 ['edison','Thomas Alva Edison','1847–1931','archive2b',[2,3,4,67,8,70,77,25,83,96],
 'Edison trained as a telegraph operator. In telegraphy a message could wait on paper until a machine sent it again. At Menlo Park he and his colleagues had to solve a harder problem for speech. The surface had to preserve a continuous vibration and deliver enough force to move a second diaphragm.',
 'Follow the energy in his three early machines. Turning a phonograph cylinder supplies playback power. In the telephone transmitter a battery supplies power and the voice controls current. In the chalk receiver, a turning handle supplies power at the far end of the line. Later work at West Orange brought recording, duplication and the sale of recorded performances together.',
 'National Park Service','https://www.nps.gov/edis/learn/historyculture/edison-biography.htm'],
 ['hughes','David Edward Hughes','1831–1900','archive6b',[5,6,71],
 'Hughes worked in music and telegraphy in the United States before taking his printing telegraph to Europe. In that instrument a rotating type wheel had to reach the correct letter at the instant a signal arrived. Its success depended on controlling timing and contact.',
 'In 1878 he made an unreliable contact the subject of an experiment. Small vibrations at a loose junction became variations in current. A year later his work on induction let a physician change the stimulus reaching a listener in small, repeatable steps. Follow the two microphone experiments into the audiometer to see the change from detecting vibration to comparing thresholds.',
 'Royal Society','https://catalogues.royalsociety.org/CalmView/Record.aspx?id=NA7981&src=CalmView.Persons'],
 ['bell','Alexander Graham Bell','1847–1922','archive201b',[9,72,78,11,14,18],
 'Raised in a family of speech teachers, Bell worked with deaf students and investigated how the voice shapes air pressure. His father’s Visible Speech system represented the positions of the speech organs. The telephone took another approach to representing speech by transmitting its changing waveform.',
 'With Charles Sumner Tainter he tested how a mirror could impress speech on a light beam. The Volta Prize helped support a Washington laboratory where Bell, his cousin Chichester Bell and Tainter explored recording. One unusually personal piece of evidence survives in the catalogue. In April 1885 Bell identified himself on a disc that can now be read optically.',
 'Smithsonian','https://americanhistory.si.edu/explore/exhibitions/hear-my-voice/online/studying-sound'],
 ['tainter','Charles Sumner Tainter','1854–1940','i011',[9,72,10,11,13,14,16,19,20,21],
 'Tainter learned to make scientific instruments in Massachusetts and joined an expedition to observe the transit of Venus in 1874. Optical alignment and delicate mechanical adjustment became everyday tools in his later sound experiments with Alexander Graham Bell.',
 'His laboratory notebooks record alternatives that commercial machines left behind. A jet of air could follow a groove. Light could register a fluctuating shadow. A sharp point could cut wax instead of denting foil. Compare the dated drawings with the surviving Volta objects to see how the problem shifted from making one trace to following it repeatedly.',
 'Smithsonian Archives','https://sova.si.edu/record/nmah.ac.0124'],
 ['smith','Oberlin Smith','1840–1926','illo360',[7,55,81],
 'Smith founded the Ferracute Machine Company in Bridgeton, New Jersey, where he designed machinery for working metal. His interest in the phonograph raised a materials question. Could a moving carrier remember speech without a point cutting into its surface?',
 'In 1888 he published ideas dating from experiments a decade earlier, including a thread containing steel particles. His writing established a proposal. Poulsen’s later wire machines offer separate evidence that a magnetic record could be replayed. The distinction matters because the weak induced signal was one of the hardest parts of Smith’s scheme.',
 'City of Bridgeton','https://cityofbridgetonnj.gov/212/Oberlin-Smith'],
 ['hunnings','Henry Hunnings','1842–1886','US246512',[68,69],
 'An English clergyman with a background in photography, Hunnings worked on telephone transmission in Yorkshire. In 1878 he patented a way of filling the space behind a diaphragm with loose conducting material. His American patent followed in 1881.',
 'His design distributed the task of carrying current among many small junctions. The material could settle and respond less freely after use. Compare Blake’s nearly contemporary approach, which put the adjustment into springs supporting a single contact. Both designs pose the same experimental question about how much pressure to apply at rest.',
 'Telephone history · North Carolina State University','https://repository.lib.ncsu.edu/server/api/core/bitstreams/f2b7ec52-1d8a-4e4a-8e35-b7af1cdf8d62/content#page=21'],
 ['blake','Francis Blake','1850–1913','US250126',[69,68],
 'Blake worked for the United States Coast Survey before conducting experiments at his Massachusetts home, Keewaydin. His background in precision measurement found an application in telephony. A very small motion had to vary contact pressure while leaving the electrical path intact.',
 'His transmitter paired a light platinum electrode with a much heavier carbon contact. The Bell system adopted the design. Blake later pursued high-speed photography. A useful connection between the two fields is response time. A moving object blurs during a long exposure, and a heavy electrode cannot follow every rapid movement of a speech diaphragm.',
 'American Institute of Physics · Blake papers','https://history.aip.org/history/catalog/icos/49.html'],
 ['richardson','Benjamin Ward Richardson','1828–1896','study-hughes-audiometer',[71,5],
 'Richardson was a British physician and experimental investigator whose interests included anaesthesia and public health. His work with Hughes in 1879 brought a clinical question to the electrical laboratory. How could an observer record a listener’s judgement of a faint sound?',
 'A repeatable position on a graduated bar gave Richardson a way of writing down the result. The instrument still depended on the listener, receiver and electrical source. The scale alone cannot translate a historical observation into a modern hearing level. The linked microphone study gives the background to Hughes’s electrical experiments.',
 'Royal College of Physicians','https://history.rcp.ac.uk/inspiring-physicians/sir-benjamin-ward-richardson']
]
function people(){
 return '<section id="people"><h2>People</h2><p>Eight lives behind the early instruments. Each path follows one person’s work and related experiments in date order.</p><div class="profiles">'+profiles.map(([key,name,years,image,ids,a,b,label,url])=>{
  const [,caption,source,credit,licence]=plates.find(p=>p[0]===image)
  return '<article id="person-'+key+'"><figure><img loading="lazy" src="'+media[image]+'" alt="'+escape(caption)+'"><figcaption>'+escape(caption)+' <a href="'+escape(refs[source][1])+'">'+escape(credit)+'</a>'+(licence?' · <a href="'+escape(licence)+'">Licence</a>':'')+'</figcaption></figure><div><small>'+years+'</small><h3>'+name+'</h3><p>'+a+'</p><p>'+b+'</p><div class="refs">'+[...ids].sort((x,y)=>records[x-1][0]-records[y-1][0]).map(n=>'<a href="stories/'+stories[n-1].slug+'.html">'+records[n-1][0]+' · '+escape(records[n-1][1])+'</a>').join('')+'</div><small><a href="'+escape(url)+'">'+label+' ↗</a></small></div></article>'
 }).join('')+'</div></section>'
}
const lessons=new Map(require('node:fs').readFileSync(require('node:path').join(__dirname,'_lessons.txt'),'utf8').trim().split('\n').map(row=>{
 const [,id,content]=row.match(/^(\d+) (.*)$/)
 return [+id,content.split('|')]
}))
const sources={
 7:['Open University · Magnetic recording','https://www.open.edu/openlearn/history-the-arts/recording-music-and-sound/content-section-3'],
 8:['Smithsonian · Identification of No. 1586','https://www.si.edu/object/edisons-parlor-phonograph%3Asiris_sic_8329'],
 67:['Edison · US 203016, circuit connections','https://edison.rutgers.edu/images/archive/patents/00203016.PDF#page=3'],
 68:['Meyer · Telephone transmitters','https://atcaonline.com/wp-content/uploads/2020/06/Ralph-O-Meyer-3rd-Ed.pdf#page=21'],
 70:['Rutgers · Loud-speaking telephone','https://edison.sas.rutgers.edu/life-of-edison/inventions?catid=91&id=535%3Aloud-speaking-telephone&view=article'],
 71:['Contemporary report · 1879','https://pmc.ncbi.nlm.nih.gov/articles/PMC5317929/'],
 72:['Fraunhofer IPM · Photoacoustic spectroscopy','https://www.ipm.fraunhofer.de/en/bu/gas-and-process-technology/expertise/spectroscopy/photoacoustic-spectroscopy.html'],
 84:['Science Museum Group · Magnetic detector','https://collection.sciencemuseumgroup.org.uk/objects/co8357583/experimental-form-of-marconi-company-magnetic-detector-1900-1910'],
 130:['Electronics · Fantasound, March 1941','https://www.worldradiohistory.com/Archive-Electronics/40s/Electronics-1941-03.pdf#page=21']
}
sources[69]=sources[68]
const tests={
 5:'Turn the waves off, then compare Fixed and Open. In both cases look for the lack of alternating motion at the receiver.',
 7:'Select Voice out. Follow the moving marker in the blue wires from the pickup to the receiver at right.',
 67:'Pause the model and select Fixed. The primary carries current while the line winding loses its changing field.',
 68:'Pause during a compression. Compare the three highlighted paths using Loose, Gap and Packed.',
 69:'Look above the two feet. The left spring follows the plate farther than the right spring moves.',
 70:'Use Stop drum while the timeline advances. Watch the red contact and the output rings.',
 71:'Drag to the end. The red pointer stays at the balance mark even as the timeline continues.',
 72:'Switch to Mechanism and choose Chopper. Count the openings that cross the beam in one turn.',
 113:'Freeze at a nonzero input and switch the return path. Read the error and output at the same instant.'
}
function principles(n){
 const [title,...body]=lessons.get(n)
 if(!body.length)throw Error('No lesson for '+n)
 const paths=profiles.filter(p=>p[4].includes(n)).map(([k,name])=>'<a href="../#person-'+k+'">'+name+' →</a>')
 if(sources[n])paths.push('<a href="'+escape(sources[n][1])+'">'+sources[n][0]+' ↗</a>')
 if(n===70)paths.push('<a href="https://chsi.emuseum.com/objects/3094/edison-chalk-drum-telephone-reciever">Harvard · Chalk drum receiver ↗</a>')
 if(n===72)paths.push('<a href="photophone.html#mechanism">Compare the speaking mirror →</a>')
 return '<div class="principle"><div><p class="label">Working principle</p><h3>'+escape(title)+'</h3>'+(tests[n]?'<p class="prompt">'+escape(tests[n])+'</p>':'')+'</div><div>'+body.map(b=>'<p>'+escape(b)+'</p>').join('')+'<small>Silent teaching model · Motion and dimensions are illustrative. Worked examples use assumed values.</small>'+(paths.length?'<div class="refs">'+paths.join(' ')+'</div>':'')+'</div></div>'
}
module.exports={principles,people}
