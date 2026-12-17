// Print-ready vector plates. Each slug has its own sequence of parts.
const fs=require('fs')
const {stories,records}=require('./catalogue.js')
const components=`paris-wire wave reels phones
victor-company master press disc
gold-moulded wax shell cyl
magnetic-detector tower reels phones
fleming-valve filament plate detect
pathe-sapphire depth tip diaphragm
internal-horn pickup horn doors
brant-rock coil am tower
audion-grid filament grid plate
columbia-double master press disc
wax-amberol wax screw fine
fireside-feed cyl gear carriage
met-opera stage mic tower
dictation-cylinder wave wax page
blue-amberol shell blue tip
diamond-disc screw tip depth
kinetophone-1913 film gear cyl
transcontinental line amp line
magnavox-park mic coil horn
wente-condenser diaphragm gap holes
livery-stable stage horn wax
superheterodyne tower mix filter
gennett-lateral lateral tip pickup
abbey-recording hall mic tip
kdka-baseball wave pickup tower
london-2lo mic tower phones
phonofilm rays density cell
nightingale wave coil line
orthophonic pickup fold horn
electric-cut mic amp tip
rice-kellogg wave coil cone
vitaphone disc gear film
negative-feedback mix amp loop
neumann-bottle gap grid line
radio-transcription master disc tower
photophone-film mirror area cell
blattnerphone strip head reel
blumlein stereo axes groove
program-transcription rpm grooves disc
rca-ribbon rays ribbon rear
armstrong-fm wave fm detect
orchestra-lines stage lines hall
talking-books wave disc phones
magnetophon strip head reel
beecham-tape stage reels wave
reeves-pcm samples bits pcm
dt48 coil diaphragm phones
uniphase rays delay diaphragm
unidyne-55 wave holes cone
fantasound tracks am cones
ac-bias bias head wave
stereo-tape stereo tracks stereo
v-discs mic disc stack
rrg-r26 reel strip head
altec-a4 filter cones hall
mullin-demo mic reels cone
point-transistor emitter wafer collector
ampex-200a head read phones
columbia-lp tip grooves disc
les-paul-lover wave am master
rca-45 stack spindle arm
neumann-u47 gap rear polar
sony-g-type mic reels cone
rca-lp rpm tip wave
kdka-election page mic tower
jazz-singer wave disc film
pfleumer-paper page strip head
lacquer-disc master tip disc`
const ink='#322e2a',red='#a33220',paper='#f8f5ed',metal='#c9a570',teal='#2d686a'
const rep=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
const c=(x,y,r,fill=paper)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'"/>'
const path=(d,s=ink,f='none',w=2.4)=>'<path d="'+d+'" stroke="'+s+'" fill="'+f+'" stroke-width="'+w+'"/>'
const rect=(x,y,w,h,f=paper)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+f+'"/>'
const group=(transform,s)=>'<g transform="'+transform+'">'+s+'</g>'
const rotate=(a,s)=>group('rotate('+a+')',s)
const small=(x,y,k,s)=>group('translate('+x+' '+y+') scale('+k+')',s)
function wave(k){
 let d='',v=0
 for(let i=-54;i<=54;i++){
  v+=k==='fm'?.47+.31*Math.cos(i/12):k==='am'?.75:.16
  const y=k==='pcm'?(Math.sin(.24*i)>0?21:-21):Math.sin(v)*(k==='am'?17+11*Math.sin(.085*i):22)+(k==='bias'?9*Math.sin(i*1.8):0)
  d+=(i===-54?'M':'L')+i+' '+y.toFixed(1)
 }
 return path('M-57 0H57','#918979','none',1)+path(d,red)
}
const cone=path('M-42 -13H-22L36 -45V45L-22 13H-42Z',ink,metal)+path('M-20 -14V14M36 -45Q18 0 36 45')+path('M43 -21Q55 0 43 21',teal)
const reel=c(0,0,50,teal)+c(0,0,43,metal)+rep(6,i=>rotate(i*60,c(0,28,10,ink)))+c(0,0,12)+c(0,0,4,red)
const grid=rep(9,i=>path('M-24 '+(-32+i*8)+'h48',teal,'none',2))
function glyph(k){
 switch(k){
 case 'master':case 'disc':case 'arm':case 'grooves':
   return c(0,0,51,k==='master'?metal:ink)+rep(k==='grooves'?14:7,i=>'<circle r="'+(19+i*(k==='grooves'?2:4))+'" stroke="#eee5d7" stroke-width=".7" fill="none"/>')+c(0,0,16,red)+c(0,0,3)+(k==='arm'?path('M49 -35L28 33L11 28',metal,'none',9):'')
 case 'spindle':case 'stack':return rect(-6,-50,12,98,metal)+rep(k==='stack'?4:1,i=>rect(-50,-29+i*13,100,7,ink))+rect(-52,39,104,9,teal)
 case 'press':return rect(-46,-42,92,16,metal)+rect(-46,26,92,16,metal)+rect(-50,-4,100,8,ink)+path('M0 -26V-9M-6 -15L0 -9L6 -15M0 26V9M-6 15L0 9L6 15',red)
 case 'wax':case 'shell':case 'cyl':case 'blue':case 'fine':
   return path('M-40 -32H40A13 32 0 0 1 40 32H-40Z',ink,k==='wax'?metal:k==='blue'?'#406289':k==='shell'?paper:ink)+rep(k==='fine'?24:11,i=>path('M'+(-36+78*i/(k==='fine'?24:11))+' -31a13 31 0 0 1 0 62','#ac9c81','none',1))+small(-40,0,1,group('scale(.42 1)',c(0,0,32,metal)+c(0,0,23,ink)))
 case 'gear':return rep(12,i=>rotate(i*30,rect(-6,-50,12,16,metal)))+c(0,0,40,metal)+c(0,0,28)+c(0,0,9,teal)
 case 'screw':case 'carriage':return rect(-55,-9,110,18,metal)+rep(14,i=>path('M'+(-53+7.6*i)+' 9l7 -18'))+(k==='carriage'?rect(-19,-21,38,42,teal):path('M-44 -30H44l-9 -6m9 6l-9 6',red))
 case 'tower':return path('M-27 45L0 -36L27 45M-20 23L11 -3H-11L20 23ZM-43 45H43')+c(0,-32,5,red)+rep(3,i=>path('M'+(14+11*i)+' -50q18 19 0 38M-'+(14+11*i)+' -50q-18 19 0 38',teal))
 case 'filament':case 'grid':case 'plate':
   return path('M-23 38V20C-79 -76 79 -76 23 20V38Z',ink,paper)+rect(-24,32,48,13,ink)+path('M-12 32V8L-22 -15L-12 -23L-4 10V32',red,'none',4)+rect(16,-22,6,48,teal)+(k==='grid'?small(7,0,.66,group('scale(.33 1)',grid)):k==='plate'?path('M-4 0H14L7 -6M14 0L7 6',red):'')
 case 'head':case 'read':return path('M-3 23H-35V-36H35V23H3V9H19V-20H-19V9H-3Z',ink,teal)+rep(7,i=>path('M'+(-17+i*5)+' -42v28',metal,'none',4))+rect(-53,27,106,7,ink)+path(k==='read'?'M0 40V26':'M0 20V40',red,'none',4)
 case 'reels':return small(-29,0,.54,reel)+small(29,0,.54,reel)+path('M-29 -27H29',red)
 case 'reel':return reel
 case 'strip':return rect(-55,-15,110,30,metal)+rect(-55,-22,110,7,ink)+rep(11,i=>path('M'+(-49+i*10)+' 8v-16',i%3?teal:red,'none',5))
 case 'tip':case 'depth':case 'groove':return path('M-56 7H-28L0 36L28 7H56V48H-56Z',ink,metal)+path('M-9 -48L-8 12L0 24L8 12L9 -48Z',ink,teal)+c(0,13,9,red)
 case 'lateral':return rep(3,i=>small(0,23*i-23,.89,wave('wave')))
 case 'pickup':return c(0,0,37,metal)+c(0,0,28)+path('M-35 -33L0 0L39 45',red,'none',6)+c(0,0,6,ink)
 case 'mic':return rect(-26,-43,52,64,metal)+grid.replaceAll(' -32',' -34')+path('M-37 0V27H37V0M0 27V46M-25 46H25',ink,'none',5)
 case 'diaphragm':case 'gap':case 'holes':return path('M-10 -45Q16 0 -10 45',red,'none',5)+rect(19,-44,10,88,teal)+rep(6,i=>c(24,-35+i*14,2))+(k==='gap'?path('M2 0H18L13 -5M18 0L13 5'):small(-35,0,.42,wave('wave')))
 case 'coil':return rect(-51,-10,102,20,metal)+rep(10,i=>path('M'+(-40+i*9)+' -27a6 27 0 1 1 -.1 0',red))
 case 'ribbon':return rect(-44,-37,29,74,teal)+rect(15,-37,29,74,metal)+rep(10,i=>path('M-8 '+(-42+i*9)+'l16 4l-16 5',red,'none',3))
 case 'phones':return path('M-43 20V-3A43 43 0 0 1 43 -3V20',ink,'none',7)+rect(-48,-7,20,50,teal)+rect(28,-7,20,50,teal)
 case 'horn':return path('M-51 -7Q17 -7 39 -45V45Q17 7 -51 7Z',ink,metal)+group('translate(39 0) scale(.26 1)',c(0,0,45,ink))
 case 'cone':return cone
 case 'cones':return small(-23,-17,.59,cone)+small(22,20,.59,cone)
 case 'doors':return rect(-46,-39,92,85,ink)+rect(-35,-25,70,58,teal)+path('M-35 -25L-56 -37V45L-35 33ZM35 -25L56 -37V45L35 33Z',ink,metal)
 case 'fold':return path('M-49 -33H37V-4H-37V33H46',ink,'none',16)+path('M-49 -33H37V-4H-37V33H46',metal,'none',9)
 case 'mix':case 'axes':return c(0,0,38)+path('M-30 -30L30 30M-30 30L30 -30',red,'none',5)
 case 'loop':return path('M-55 -22H46V31H-32V-21M-40 -11L-32 -21L-24 -11',teal,'none',4)+rect(-18,-40,44,34,metal)
 case 'amp':return path('M-51 0H51M-30 -39L38 0L-30 39Z',ink,metal)
 case 'delay':return path('M-50 0H-30V-26H-9V27H9V-26H30V0H50',teal,'none',6)
 case 'line':case 'lines':return rep(k==='line'?2:3,i=>path('M-50 '+(-22+i*22)+'q50 26 100 0',i===1?teal:red))+path('M-50 -38V45M50 -38V45',ink,'none',6)
 case 'rear':return rotate(180,glyph('rays'))
 case 'rays':return rep(4,i=>path('M'+(-40+i*21)+' -32q30 32 0 64',teal,'none',3))
 case 'stage':case 'hall':return path('M-53 43V-15L0 -46L53 -15V43Z',ink,paper)+rep(4,i=>rect(-39+22*i,-10,11,53,metal))
 case 'film':return c(-24,-26,22,metal)+c(22,-26,22,metal)+rect(-44,-3,64,43,teal)+path('M20 10L49 -1V38L20 26Z',ink,metal)
 case 'area':case 'density':case 'tracks':return rect(-54,-37,108,74,paper)+rep(26,i=>rect(-51+i*4,-27,3,k==='area'?26+22*Math.sin(i*.57):54,k==='density'?'hsl(25,12%,'+(50+39*Math.cos(i*.6))+'%)':teal).replace('<rect','<rect stroke-width="0"'))+(k==='tracks'?rect(-54,-3,108,6,metal):'')
 case 'mirror':return rotate(-35,rect(-7,-43,14,86,teal))+path('M-56 0H0L18 -52',red,'none',4)
 case 'cell':return c(0,0,40,metal)+c(0,0,30,ink)+rect(-4,-28,8,56,paper)
 case 'rpm':return c(0,0,45)+rep(9,i=>rotate(-120+i*30,path('M0 -43V-34')))+path('M0 0L27 -24',red,'none',4)+c(0,0,6,ink)
 case 'stereo':return small(0,-18,.86,wave('wave'))+small(0,18,.86,wave('am'))
 case 'samples':return rep(13,i=>path('M'+(-49+i*8)+' 0v'+(33*Math.sin(.88*i)),teal,'none',4))
 case 'bits':return rep(12,i=>rect((i%4)*23-45,Math.floor(i/4)*23-32,18,18,(i*7)%5>1?ink:paper))
 case 'emitter':case 'collector':case 'wafer':return rect(-48,4,96,29,teal)+path('M-37 -38L-7 4M37 -38L7 4',metal,'none',6)+c(k==='emitter'?-7:7,4,6,red)
 case 'polar':return c(0,0,44)+path('M0 0C-58 44 -53 -44 0 -44C53 -44 58 44 0 0Z',red,metal)
 case 'page':return rect(-33,-44,66,88)+rep(6,i=>path('M-24 '+(-28+i*11)+'h45',teal))
 case 'filter':return path('M-53 35H-32Q-25 -29 -11 -29H11Q25 -29 32 35H53',teal,'none',4)
 case 'detect':return path('M-55 0H55M-12 -28V28L19 0Z M19 -27V27',ink,metal)
 case 'wave':case 'am':case 'fm':case 'pcm':case 'bias':return wave(k)
 default:throw Error(k)
 }
}
module.exports=()=>{
 for(const line of components.split('\n')){
  const [slug,...parts]=line.split(' '),i=stories.findIndex(s=>s.slug===slug)
  const {stages}=stories[i]
  const s='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 354" width="720" height="354"><title>'+stages.join(' · ')+'</title><rect width="720" height="354" fill="#eee9df"/><g stroke="'+ink+'" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" font-family="Arial,sans-serif">'+
    '<text x="30" y="44" font-size="20" stroke="none" fill="'+red+'">'+records[i][0]+'　 /　 '+records[i][3]+'</text>'+path('M30 65H690M30 268H690','#bcb3a6','none',1)+
    parts.map((k,j)=>group('translate('+(133+j*227)+' 166)',small(0,0,1.42,glyph(k))+'<text y="153" text-anchor="middle" font-size="22" fill="'+ink+'" stroke="none">'+stages[j]+'</text>')).join('')+
    path('M246 85V249M474 85V249','#bcb3a6','none',1)+'</g></svg>'
  fs.writeFileSync('media/path-'+slug+'.svg',s+'\n')
 }
}
