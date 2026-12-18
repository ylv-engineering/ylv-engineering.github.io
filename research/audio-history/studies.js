import {library} from './parts.js'
// Illustrated transfers. The same normalized time drives the
// moving geometry, the reading cursor and the two explanatory traces.
import {bench,signals,feedback} from './workbench.js'
import {display} from './viewer.js'
const host=document.getElementById('mechanism')
const slug=host.dataset.model
const tau=Math.PI*2, sin=x=>Math.sin(x*tau), cos=x=>Math.cos(x*tau)
const clamp=x=>Math.max(0,Math.min(1,x))
const notes=[[0,0,2],[2,2,1],[4,3,1],[1,4,2],[3,6,1],[5,7,1],[0,8,2],[4,8,2],[2,10,1],[5,11,1],[0,12,3],[2,12,3],[4,12,3]]
const playing=(t,start,len)=>t*16>=start&&t*16<start+len
const setting=host.querySelector('.setting select')
let driving=true
const balance=t=>Math.min(1,t/.84)
const strength=t=>1-balance(t)
function sample(t){
 if(host.dataset.kind)return signals(t)
 const a=sin(6*t),b=cos(2*t), pulse=.5+.46*a
 if(setting){
   const grains=slug==='hunnings-granules'
   const current=setting.value==='open'?0:setting.value==='fixed'?(grains?.76+.045*a:.76):
     grains?.13+.46*pulse+.16*Number(pulse>.34)+.16*Number(pulse>.67):1/(2-.84*a)
   return [pulse,current]
 }
 switch(slug){
   case 'audion-grid':return [pulse,Math.pow(Math.max(0,1.2*pulse-.16),1.5)]
   case 'wente-condenser':return [1-pulse,(1/(1.2-.52*pulse)-.81)*1.44]
   case 'rice-kellogg':return [pulse,pulse]
   case 'rca-ribbon':return [pulse,t<1/3?pulse:t<2/3?.5:1-pulse]
   case 'magnetophon':return [.49/Math.sqrt(1.89-1.64*t),.49/Math.sqrt(.25+1.64*t)]
   case 'columbia-lp':return [1-2.26*t/2.7,1-2.26*t/2.7]
   case 'reeves-pcm':{
     const value=x=>.5+.37*sin(3*x)+.09*cos(7*x)
     return [value(t),Math.round(7*value(Math.floor(t*32)/32))/7]
   }
   case 'hughes-audiometer':return [balance(t),strength(t)]
   case 'chalk-receiver':return [pulse,driving?1-pulse:0]
   case 'interrupted-light':{const f=Number(cos(12*t)>.815);return [f,f]}
   case 'ader-opera':return [Math.cos(t*Math.PI/2),Math.sin(t*Math.PI/2)]
   case 'pain-organ':{const n=notes.filter(([,s,l])=>playing(t,s,l)).length/3;return [n,n]}
   case 'edison-effect':{const bias=.5-.48*cos(t);return [bias,2*Math.max(0,bias-.5)]}
   case 'metallic-line':return [.5+.24*a+.22*sin(19*t),pulse]
   case 'volta-bench':return [pulse,driving?1-pulse:0]
   case 'photographic-speech':return [1-pulse,10**(-1.45*(1-pulse))]
   case 'upright-graphophones':return [1-.7*t,.3/(1-.7*t)]
   case 'volta-electrotype':return [pulse,driving?1-pulse:0]
   case 'floating-stylus':return [.5+.42*b,.5+.42*b]
   default:return [pulse,pulse]
 }
}
const get=s=>host.querySelector(s)
const seek=get('.demo-bar input'), play=get('.demo-start'),steps=[...host.querySelectorAll('.demo-steps button')]
const copies=[...host.querySelectorAll('#step-copy li')]
const plots=[...host.querySelectorAll('.traces svg')]
const frames=1800
function trace(){
 plots.forEach((svg,i)=>{
 svg.querySelector('path').setAttribute('d',Array.from({length:601},(_,k)=>(k?'L':'M')+(k/2)+','+(49-44*sample(k/600)[i]).toFixed(2)).join(''))
})
}
let readout
if(slug==='negative-feedback'){
 const row=document.createElement('label')
 row.className='setting'
 row.innerHTML='<input id="return-path" type="checkbox" checked> Return half the output <output></output>'
 get('.demo-steps').before(row)
 const toggle=row.querySelector('input')
 toggle.onchange=()=>{trace();set(+seek.value)}
}
if(['hughes-audiometer','chalk-receiver'].includes(slug)){
 const row=document.createElement('div')
 row.className='setting'
 readout=document.createElement('output')
 if(slug==='chalk-receiver'){
  const button=document.createElement('button')
  button.type='button'
  button.textContent='Stop drum'
  button.onclick=()=>{
   driving=!driving
   button.textContent=driving?'Stop drum':'Turn drum'
   trace();set(+seek.value)
  }
  row.append(button)
 }
 row.append(readout)
 get('.demo-steps').before(row)
}
trace()
if(setting){
 const row=get('.setting')
 row.hidden=false
 setting.onchange=()=>{
   row.querySelector('span').textContent=setting.value==='open'?'No current':setting.value==='fixed'?
    slug==='hunnings-granules'?'Small changes in current':'Steady current':'Changing current'
   trace()
   set(+seek.value)
 }
 setting.onchange()
}
function set(n){
 const t=n/frames, phase=Math.min(2,Math.floor(t*3))
 seek.value=n
 steps.forEach((el,j)=>{
  el.setAttribute('aria-pressed',String(phase===j))
  copies[j].hidden=j!==phase
 })
 const [u,v]=sample(t)
 if(slug==='negative-feedback'){
  const f=feedback(t)
  get('.setting output').textContent='Input '+f.input.toFixed(2)+' · Error '+f.error.toFixed(2)+' · Output '+f.output.toFixed(2)
 }
 host.frame3D={t,u,v,phase,silent:slug==='chalk-receiver'&&!driving,level:slug==='hughes-audiometer'?v:undefined}
 if(readout)readout.textContent=slug==='hughes-audiometer'?'Travel '+Math.round(100*u)+'% · '+(v<.001?'Balanced · zero net pickup':'Relative signal '+Math.round(v*100)+'%'):slug==='chalk-receiver'?(driving?'Sliding · drag '+Math.round(v*100)+'%':'Stopped · no sliding power'):''
 host.render3D?.(host.frame3D)
 plots.forEach((p,i)=>{
   const x=300*t, line=p.querySelector('line'),circle=p.querySelector('circle')
   line.setAttribute('x1',x);line.setAttribute('x2',x)
   circle.setAttribute('cx',x);circle.setAttribute('cy',49-44*(i?v:u))
 })
}
let raf=0
function stop(){
 cancelAnimationFrame(raf);raf=0;play.textContent='▶ Animate'
}
play.onclick=()=>{
 if(raf)return stop()
 const start=performance.now()-(+seek.value%frames)*10
 play.textContent='Ⅱ Pause'
 function tick(now){
   const n=Math.min(frames,Math.max(0,Math.round((now-start)/10)))
   set(n)
   if(n<frames)raf=requestAnimationFrame(tick)
   else stop()
 }
 raf=requestAnimationFrame(tick)
}
seek.oninput=()=>{stop();set(+seek.value)}
const guided=host.dataset.kind||setting||get('.demo-drawings img')?.src.endsWith('.svg')
steps.forEach((el,i)=>el.onclick=()=>{
 stop()
 set(600*i+(guided?0:i===2?300:120))
 if(guided){get('.view-tools button').click();play.click()}
})
get('.demo-reset').onclick=()=>{stop();set(0)}
host.classList.add('ready')
for(const el of host.querySelectorAll('.demo-steps,.demo-bar,.traces,.demo-drawings'))el.hidden=false
host.addEventListener('flatview',()=>get('.demo-drawings').hidden=false)
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()})
set(slug==='interrupted-light'?0:60)

display(build)

function build(api){
 const {scene,T,V,group,mesh,finish,solid,ring,box,ball,shaft,ground,
  brass,rim,bronze,wood,iron,red,tin,soot}=api
 const blue=finish(0x286c87), copper=finish(0xb66435), honey=finish(0xe1b76f),
 green=finish(0x657739), paper=finish(0xeedabb), ink=finish(0x373430)
 const pane=finish(0x6b9696);pane.transparent=true;pane.opacity=.29;pane.depthWrite=false
 const beam=finish(0xffbd3d);beam.transparent=true;beam.opacity=.54;beam.depthWrite=false
 const base=group(scene)
 const vector=a=>V(...a)
 const parts=library(api)
 const wire=(parent,pts,m=bronze,r=.037)=>parts.wire(parent,pts,m,r)
 const post=(x,h,z=0,m=brass,w=.115)=>{
  const p=group(base,x,0,z)
  solid(p,.365,.16,.08,bronze)
  solid(p,w,h,h/2,m,w*1.32)
  solid(p,w*1.55,.105,h-.06,rim)
  return p
 }
 const drum=(x,y,z,r,h,m,axis='y',parent=base)=>parts.drum(parent,x,y,z,r,h,m,axis)
 function disk(x,y,z,r,m,parent=base){
  const g=drum(x,y,z,r,.16,m,'y',parent)
  ring(g,r,.04,0,brass)
  solid(g,.265,.08,.12,brass)
  solid(g,.095,.15,.18,iron)
  ball(g,r-.11,.105,0,.052,paper)
  return g
 }
 function spiral(g,r,n,material,y=.091,variation=0){
   const pts=[]
   for(let i=0;i<=n*90;i++){
    const a=i/90,d=r-.12-(r-.56)*a/n+variation*sin(a*8)
    pts.push([d*cos(a),y,d*sin(a)])
   }
   return wire(g,pts,material,.024)
 }
 function stand(x,y,r,m){
   post(x,y-.15)
   const d=drum(x,y,0,r,.18,m,'x')
   ring(d,r,.067,.08,brass)
   ring(d,r,.041,-.09,bronze)
   return d
 }
 function coil(x,y,r,width,m=copper){
  const g=drum(x,y,0,r*.9,width,iron,'x')
  for(let i=0;i<16;i++)ring(g,r,width/31,width*((i+.5)/16-.5),m)
  for(const i of [-1,1])solid(g,r+.06,.062,i*width*.5,bronze)
  return g
 }
 function sound(x,y,z=0,dir=1){
  const parts=Array.from({length:3},()=>{
   const w=drum(x,y,z,.01,.001,blue,'x')
   const m=new T.MeshBasicMaterial({color:0xa42d1e,transparent:true})
   const o=ring(w,1,.019,0,m);o.castShadow=false
   return [w,m]
  })
  return (t,strength=1)=>parts.forEach(([w,m],i)=>{
   const k=(i+12*t)%3/3
   w.position.x=x+dir*k*1.48
   w.scale.setScalar(.36+.49*k)
   m.opacity=(.35+.55*sin(k*.5))*strength
  })
 }
 const cam={az:.43,el:.46,y:1.78,width:10.6,scale:4.7}
 let tags=[],focus=[0,2,0],run=()=>{},cues=[]
 function controls(points,words,update,close,settings={}){
  tags=points; cues=words;run=update;focus=close;Object.assign(cam,settings)
 }
 if(setting){
   const grains=slug==='hunnings-granules',button=slug==='carbon-button'
   const y=1.94,x=-2
   ground.position.y=-.34
   box(base,0,-.16,0,9.4,.3,3.1,wood)
   box(base,0,-.03,0,9.36,.05,3.04,bronze)
   // The diaphragm edge stays clamped. Bow its centre in the direction of the load.
   post(x,.89)
   const bezel=group(base,x,y)
   bezel.rotation.z=-Math.PI/2
   ring(bezel,1.12,.083,0,brass)
   const plate=mesh(bezel,new T.CircleGeometry(1.12,80),tin)
   plate.rotation.x=-Math.PI/2
   const face=plate.geometry.attributes.position
   const waves=sound(-3.68,y)
   const fixed=group(base)
   const material=button?'Carbon button':grains?'Carbon grains':'Metal ball'
   const buttonDisc=button&&drum(-1.56,y,0,.59,.86,soot,'x',fixed)
   const nodes=[],routes=[]
   if(grains||button){
     const jacket=api.cover(group(base,-1.51,y),'capsule')
     jacket.rotation.z=-Math.PI/2
     mesh(jacket,new T.CylinderGeometry(1.15,1.15,1.03,84,1,true),bronze)
     for(const d of [-.52,.52])ring(jacket,1.14,.064,d,rim)
     for(let j=0;j<12;j++)ball(jacket,1.061*cos(j/12),-.55,1.061*sin(j/12),.055,tin)
     mesh(jacket,new T.LatheGeometry([new T.Vector2(1.12,-.53),new T.Vector2(.64,-.61),new T.Vector2(.45,-.81),new T.Vector2(.56,-.97)],60),iron)
   }
   if(button||grains){
     stand(-.99,y,grains?1.1:.76,brass)
     if(grains){
       // Three example chains in a section through the filling. A route
       // lights only when the two ends span the conducting plates.
       for(let j=-3;j<=3;j++)for(let i=0;i<4;i++)for(let k=0;k<=1;k++){
         const p=ball(base,0,y+.245*j,-.24*k,.127,(i+j+k)%2?ink:soot)
         nodes.push({p,i,j})
       }
       for(let j=-1;j<=1;j++){
         const g=group(base,0,y+.49*j,.17)
         wire(g,[[0,0,0],[.125,.018,0],[.375,-.035,0],[.625,.035,0],[.875,-.018,0],[1,0,0]],red,.028)
         for(let i=0;i<4;i++)ball(g,(i+.5)/4,0,0,.04,rim)
         routes.push(g)
       }
     }
   }else{
     post(-.54,y)
     ball(fixed,-1.7,y,0,.3,brass)
     shaft(fixed,-.82,y,1.65,.105,iron)
     for(let i=0;i<12;i++)drum(-1.15+i*.092,y,0,.15,.05,brass,'x',fixed)
     drum(.02,y,0,.38,.14,wood,'x',fixed)
   }
   const patch=drum(x,y,0,.25,.068,red,'x')

   const out=sound(3.21,y)
   const cell=group(base,-.22,0,1.03)
   solid(cell,.34,1.18,.59,paper)
   for(const h of [.04,1.17])solid(cell,.35,.07,h,bronze)
   solid(cell,.113,.14,1.26,soot)
   coil(2.56,y,.36,.66)
   post(2.53,1.62)
   const ear=drum(3.04,y,0,.75,.095,tin,'x')
   ring(ear,.75,.056,0,brass)
   // Edison couples a local and a line circuit through adjacent windings.
   if(button){
     post(1.14,1.3)
     shaft(base,1.14,1.56,1.24,.23,iron)
     coil(.88,1.56,.34,.47)
     coil(1.4,1.56,.34,.47,blue)
   }
   const paths=[]
   function lead(pts,secondary=false){
     const tube=wire(base,pts,secondary?blue:red,.031)
     const dot=ball(base,0,0,0,.086,secondary?blue:rim)
     paths.push({curve:tube.geometry.parameters.path,dot,secondary})
   }
   lead([[-.22,1.33,1.03],[-1.24,.5,1.26],[x,.42,.67],[x,.85,0]])
   lead([[button||grains?-.99:-.54,1.28,0],[.08,.67,-.66],button?[.88,1.35,-.2]:[2.43,1.7,-.2]])
   lead([button?[.88,1.35,.22]:[2.71,1.7,.18],[1.13,.24,1.05],[.09,.15,1.04]])
   if(button){
     lead([[1.4,1.41,-.26],[1.94,1.04,-.54],[2.43,1.71,-.22]],true)
     lead([[2.68,1.71,.22],[2.03,.73,.54],[1.4,1.41,.26]],true)
   }
   return {angles:[[.16,.17],[.21,.12],[0,1.54]],update({t,u,v,phase},view,aspect){
     const close=view===1
     const open=setting.value==='open',locked=setting.value==='fixed'
     const dx=(u-.5)*(locked?.018:grains||button||open?.32:.065)
     const gap=open?.32:0
     face.setZ(0,dx)
     face.needsUpdate=true
     waves(t*2,close?.12:1)
     patch.visible=!open&&!grains&&!button
     patch.position.x=x+dx+.036
     patch.scale.x=patch.scale.z=.48+v*1.14
     if(button){
       const width=.92-dx-gap
       buttonDisc.position.x=-1.08-width/2
       buttonDisc.scale.y=width/.86
     }else if(grains){
       for(const {p,i,j} of nodes){
         const chain=(j+2)/2
         const cut=!locked&&((chain===1&&u<=.34)||(chain===2&&u<=.67))
         const d=dx+gap+(cut?.145:0)
         p.position.x=-1.08-(3.5-i)*(.92-d)/4-(cut&&i<2?.145:0)
         p.scale.x=(.92-d)/.99
         p.position.y=y+j*.245+.026*(u-.5)*(i%2?1:-1)
       }
       routes.forEach((g,i)=>{
         g.visible=!open&&(locked||i===0||u>(i===1?.34:.67))
         g.position.x=x+dx
         g.scale.x=.92-dx
         g.scale.y=.68+v
       })
     }else fixed.position.x=gap
     const silent=open||locked&&!grains
     const signal=silent?0:button?cos(6*t)*.48/(2-.84*sin(6*t))**2:v-(locked?.76:.5)
     ear.position.x=3.04+.31*signal
     out(t*2,silent?0:locked?.14:1)
     for(const {curve,dot,secondary} of paths){
       dot.visible=!open&&(!secondary||!silent)
       dot.position.copy(curve.getPointAt(secondary?.5+.46*cos(t*6):(6*t)%1))
       dot.scale.setScalar(.46+1.28*(secondary?Math.abs(signal):v))
     }
     const cue=open?'Air still moves the plate. The gap interrupts the circuit.':
       locked?grains?'Packed grains pass a nearly steady current. The receiver barely moves.':'A steady current holds the receiver still.':
       ['Red rings show sound arriving at the silver diaphragm.',
        grains?'Red lines trace conducting paths. Watch them appear and disappear.':button?'The black carbon button shortens as the diaphragm moves right.':'The red patch shows where the metal surfaces conduct.',
        button?'Changes in the red loop induce a signal in the blue loop.':'A changing magnetic pull moves the receiver plate and launches sound.'][phase]
     return {target:V(close?-1.62:0,close?y:1.65,0),
       span:close?Math.max(2.78,3.85/aspect):Math.max(5,10.6/aspect),cue,
       labels(mark){
         if(close){
           mark(0,'Diaphragm',V(x,2.65,.26),.19,.13)
           mark(1,material,V(grains?-1.44:button?-1.54:-1.74+gap,y,.27),.76,.14)
           mark(2,open?'Gap':grains?'Current paths':button?'Backing plate':'Screw',V(open?-1.84:grains?-1.48:button?-1:-.55,grains?1.49:y,.12),.56,.8)
         }else{
           mark(0,button?'Local circuit':material,V(-1.47,y,.15),.2,.14)
           mark(1,button?'Two coils':'Battery',button?V(1.12,1.59,0):V(-.22,1.04,1.28),.46,.78)
           mark(2,silent?'Silent':'Receiver',V(3.02,y,.16),.79,.14)
         }
       }}
   }}
 }
 if(host.dataset.kind){
   bench({...api,base,blue,copper,honey,paper,ink,pane,wire,post,drum,disk,spiral,stand,coil,sound,controls})
 }else if(slug==='wente-condenser'){
   const waves=sound(-3,2),rimGroup=group(base,-1,2)
   rimGroup.rotation.z=-Math.PI/2
   ring(rimGroup,1.32,.085,0,brass)
   const face=mesh(rimGroup,new T.CircleGeometry(1.32,96),tin)
   face.rotation.x=-Math.PI/2
   const vertices=face.geometry.attributes.position
   stand(.04,2,1.36,brass)
   for(let j=-3;j<=3;j++)for(let k=-3;k<=3;k++)if(j*j+k*k<12)drum(-.063,2+j*.34,k*.34,.071,.026,iron,'x')
   const gap=shaft(base,-.55,2,1,.042,red)
   const meter=group(base,2.58,1.75)
   post(2.58,1.38)
   drum(0,0,0,.97,.25,bronze,'z',meter)
   drum(0,0,.14,.88,.04,paper,'z',meter)
   const needle=group(meter,0,-.32,.21)
   box(needle,0,.44,0,.048,.93,.04,red)
   for(let i=-4;i<=4;i++)ball(meter,.77*Math.sin(i*.23),.77*Math.cos(i*.23)-.2,.18,.032,iron)
   wire(base,[[.1,1,0],[.67,.36,.55],[1.63,.3,.35],[2.43,1,0]])
   controls([['Membrane',-1,1.1,.51],['Air gap',-.55,2,0],['Capacitance',2.58,1.62,.18]],
    ['The membrane flexes. Its edge stays fixed.','The red line becomes shorter as capacitance rises.','A wider gap gives a lower meter reading.'],
    ({t,u,v})=>{
      const dx=.52*(.5-u)
      waves(t*2)
      vertices.setZ(0,dx);vertices.needsUpdate=true
      gap.scale.y=.94-dx;gap.position.x=-.53+dx/2
      needle.rotation.z=(.5-v)*1.95
    },[-.52,2,0],{az:-.22,el:.19,scale:3.75})
 }else if(slug==='rice-kellogg'){
   const driver=group(base),waves=sound(1.8,2)
   const frame=api.cover(group(base,1.32,2),'basket')
   frame.rotation.z=-Math.PI/2
   ring(frame,1.77,.089,0,iron)
   for(let j=0;j<8;j++)wire(frame,[[1.76*cos(j/8),0,1.76*sin(j/8)],[1.69*cos(j/8),-.55,1.69*sin(j/8)],[.94*cos(j/8),-2.38,.94*sin(j/8)]],iron,.079)
   post(-1.9,1.98)
   box(base,-2,2,0,.42,2.53,1.16,iron)
   for(const sign of [-1,1])box(base,-1.31,2+sign*.98,0,1.33,.52,1.16,bronze)
   shaft(base,-1.16,2,1.47,.41,iron)
   const former=drum(-.74,2,0,.48,1.28,ink,'x',driver)
   for(let j=0;j<15;j++)ring(former,.52,.042,-.61+j*.063,copper)
   const cone=group(driver,.57,2)
   cone.rotation.z=-Math.PI/2
   mesh(cone,new T.CylinderGeometry(1.6,.49,1.5,80,1,true),paper)
   ring(cone,1.6,.09,.75,iron)
   solid(cone,.49,.1,-.75,soot)
   const force=new T.ArrowHelper(V(1,0,0),V(-.67,3.62,0),1,0xb12f1b,.24,.16)
   base.add(force)
   controls([['Magnet',-2,1.2,.46],['Voice coil',-.68,2,.53],['Paper cone',1.21,1.43,1]],
    ['The magnet stays fixed as the current reverses.','The arrow shows the direction of force.','The cone and coil move together.'],
    ({t,u})=>{driver.position.x=(u-.5)*.61;waves(t*2);force.setDirection(V(u>.5?1:-1,0,0));force.setLength(.14+2.9*Math.abs(u-.5))},
    [-.68,2,0],{az:.31,el:.18,scale:3.59})
 }else if(slug==='audion-grid'){
   const bulb=group(base)
   solid(bulb,1.68,.32,.23,bronze)
   const envelope=api.cover(solid(bulb,1.61,3.32,2.03,pane),'glass')
   envelope.material.opacity=.12
   ring(bulb,1.62,.06,3.69,rim)
   wire(base,[[-1.2,.36,0],[-1.2,3.06,0],[-.94,3.05,0],[-.94,.36,0]],red,.062)
   box(base,1.28,2,0,.12,2.72,1.36,iron)
   for(let i=0;i<13;i++)box(base,-.16,.65+i*.215,0,.045,.045,2.41,blue)
   const stream=Array.from({length:60},()=>ball(base,0,0,0,.054,honey))
   controls([['Filament',-1.05,1.47,0],['Grid',-.16,2.87,.64],['Plate',1.26,1.48,.46]],
    ['The filament supplies electrons.','Grid voltage changes how many get through.','The plate collects the transmitted electrons.'],
    ({t,v})=>stream.forEach((o,i)=>{
      const f=(i*.37+t*17)%1,pass=i%10<Math.round(10*v)
      o.position.set(-.96+(pass?2.16*f:.74*Math.sin(f*Math.PI)),.89+i%8*.31,(i%3-1)*.38)
      o.visible=pass||f<.5
    }),[0,2,0],{az:.39,el:.26,scale:3.61})
 }else if(slug==='rca-ribbon'){
   for(const s of [-1,1]){
     post(0,.87,s*.85)
     box(base,0,2,s*.92,.77,2.33,1.21,s===1?pane:iron)
   }
   const cage=api.cover(group(base,0,2),'grille')
   for(let i=-10;i<=10;i++)ring(cage,1.59,.035,i*.16,iron)
   for(let i=0;i<12;i++)box(cage,1.58*cos(i/12),0,1.58*sin(i/12),.042,3.28,.042,bronze)
   for(const h of [-1.72,1.72])solid(cage,1.62,.19,h,iron)
   const foil=group(base)
   for(let j=0;j<26;j++)box(foil,0,.7+j*.1,0,.044,.128,.49,blue).rotation.z=j%2?.52:-.52
   const front=sound(-2.4,2),rear=sound(2.4,2,0,-1)
   const side=group(base,0,2,0)
   side.rotation.y=Math.PI/2
   const arcs=Array.from({length:3},()=>drum(-3,0,0,.001,.001,blue,'x',side))
   arcs.forEach(g=>ring(g,.65,.022,0,red))
   controls([['Front',-1.63,2,0],['Ribbon',0,2,.2],['Rear',1.63,2,0]],
    ['Pressure pushes the ribbon across the gap.','Equal pressure on both faces leaves the ribbon at rest.','The same wave from behind reverses the motion.'],
    ({t,v,phase})=>{
     foil.position.x=.56*(v-.5)
     front(t*2,phase===0?1:0);rear(t*2,phase===2?1:0)
     side.visible=phase===1;arcs.forEach((g,i)=>g.position.x=-3.6+1.9*((i+16*t)%3)/3)
    },[0,2,0],{az:.98,el:.54,scale:4.2})
 }else if(slug==='magnetophon'){
   const reels=[-2.52,2.52].map(x=>{
     const reel=group(base,x,1.27,0)
     post(x,1.16)
     solid(reel,1.53,.08,0,bronze)
     const tape=solid(reel,1,.49,.28,ink)
     solid(reel,.44,.62,.34,rim)
     for(let i=0;i<3;i++)ball(reel,.28*cos(i/3),.65,.28*sin(i/3),.07,iron)
     return {reel,tape}
   })
   for(const x of [-1.17,1.17]){const p=group(base,x,1.32,1.46);solid(p,.18,.57,.29,brass)}
   const roller=group(base,1.17,1.32,1.99)
   solid(roller,.34,.6,.3,soot)
   ball(roller,.18,.62,0,.059,brass)
   box(base,0,1.6,1.33,.69,.87,.54,tin)
   box(base,0,1.6,1.59,.08,.86,.1,red)
   box(base,0,1.55,1.65,2.34,.45,.024,copper)
   const spans=reels.map(()=>box(base,0,1.55,0,1,.45,.027,copper))
   const marks=Array.from({length:12},()=>box(base,0,1.55,1.67,.042,.42,.025,paper))
   controls([['Supply',-2.52,1.8,.6],['Head gap',0,1.93,1.61],['Take-up',2.52,1.8,.6]],
    ['A shrinking supply pack turns faster.','The capstan pulls the marked section past the head at a steady rate.','A growing take-up pack turns more slowly.'],
    ({t})=>{
      reels.forEach(({reel,tape},i)=>{
       const r=Math.sqrt(.25+1.64*(i?t:1-t))
       tape.scale.set(r,1,r);reel.rotation.y=(i?1:-1)*28*r
       const a=Math.atan2(1.35,1.65)-Math.acos(r/Math.hypot(1.35,1.65))
       const tx=(i?1:-1)*(2.52-r*Math.sin(a)),tz=r*Math.cos(a)
       const x=i?1.17:-1.17
       spans[i].position.set((x+tx)/2,1.55,(tz+1.65)/2)
       spans[i].scale.x=Math.hypot(tx-x,1.65-tz)
       spans[i].rotation.y=Math.atan2(1.65-tz,tx-x)
      })
      roller.rotation.y=-67.53*t
      marks.forEach((o,i)=>o.position.x=-1.17+(i+117.75*t)%12*.195)
    },[.36,1.63,1.58],{az:.06,el:.86,scale:3.2})
 }else if(slug==='columbia-lp'){
   const platter=disk(0,.89,0,2.82,ink)
   spiral(platter,2.82,8,tin)
   const head=group(base)
   box(head,0,1.54,0,.49,.43,.71,bronze)
   box(head,0,1.18,0,.056,.35,.064,red)
   solid(platter,.40,.023,.105,red)
   controls([['Outer groove',-2.57,.99,0],['Stylus',2.7,1.4,0],['Label',0,1.03,.37]],
    ['The brass pickup starts on the long outer turns.','The stylus travels inward as the record turns.','Near the label each second occupies less vinyl.'],
    ({t})=>{platter.rotation.y=t*8*tau;head.position.x=2.7-2.26*t;tags[1][1]=head.position.x},
    [1.49,1.26,0],{az:.04,el:1.03,scale:3.61,y:1.1})
 }else if(slug==='reeves-pcm'){
   const h=u=>.32+u*3.06
   for(let i=0;i<8;i++)box(base,-.57,h(i/7),-.6,6.75,.022,.042,tin)
   const pts=Array.from({length:241},(_,i)=>[-3.8+6.4*i/240,h(sample(i/240)[0]),-.37])
   wire(base,pts,red,.032)
   const bars=Array.from({length:33},(_,i)=>{
      const value=sample(i/32)[1]
      return box(base,-3.8+.2*i,h(value)/2,.06,.135,h(value),.23,honey)
   })
   const dot=ball(base,0,0,0,.119,red)
   box(base,3.5,1.79,0,.93,3.49,.44,iron)
   const leds=[4,2,1].map((_,i)=>ball(base,3.5,2.85-i*.96,.31,.26,red))
   controls([['Input',-3.8,2,-.37],['Rounded level',0,3,.12],['4 · 2 · 1',3.5,1.84,.24]],
    ['The marker follows the original signal.','The columns can end only at one of eight heights.','Each lit lamp represents a binary weight.'],
    ({t,u,v})=>{
      dot.position.set(-3.8+6.4*t,h(u),-.37);tags[0][1]=dot.position.x;tags[0][2]=h(u)
      bars.forEach((g,i)=>{g.material=i===Math.floor(t*32)?blue:honey})
      leds.forEach((o,i)=>o.material=(Math.round(v*7)&(4>>i))?red:soot)
      tags[2][0]='Code '+Math.round(v*7).toString(2).padStart(3,'0')
    },[0,1.8,0],{az:.08,el:.14,scale:4.6})
 }else if(slug==='hughes-audiometer'){
  for(const s of [-1,1]){post(s*3.3,1.57);coil(s*3.3,1.57,s===-1?1.17:.68,s===-1?1.12:.52)}
  shaft(base,0,1.57,7.7,.115,iron)
  const pickup=coil(0,1.57,.89,.92,brass)
  box(base,0,.35,1.18,6.54,.16,.51,paper)
  for(let i=-30;i<=30;i++)box(base,i*.104,.44,1.15,.022,.012,i%5?.16:.38,ink)
  const pointer=box(base,0,.62,1.15,.075,.38,.22,red)
  box(pickup,.69,0,0,1.4,.067,.073,red)
  const pickupWires=[-1,1].map(j=>{
   const end=ball(base,3.94,.48,.8+j*.16,.082,brass)
   return [j,end,box(base,0,0,0,.04,1,.04,blue)]
  })
  const earpiece=drum(3.94,.48,.8,.4,.42,iron,'x')
  const film=solid(earpiece,.385,.044,.25,tin)
  wire(base,[[-3.32,1.39,.3],[-3.88,.12,1.38],[-1.72,.18,-1.21],[2.49,.13,-1.24],[3.32,1.26,.11]],red)
  controls([['Strong coil',-3.29,2.59,0],['Pickup',0,2,0],['Weak coil',3.3,2.07,0]],
   ['A changing current induces a voltage.','The fixed coils act in opposition.','The red pointer marks coil position. At balance the receiver stops.'],
   ({t,u,v})=>{
     const x=tags[1][1]=pickup.position.x=pointer.position.x=-2.15+u*3.56
     film.position.y=.25+.1*v*sin(t*9)
     for(const [j,end,lead] of pickupWires){
       const a=V(x+.36*j,1.37,.77),b=end.position
       lead.position.lerpVectors(a,b,.5)
       lead.scale.y=a.distanceTo(b)
       lead.quaternion.setFromUnitVectors(V(0,1,0),b.clone().sub(a).normalize())
     }
   },[.62,1.49,.27],{scale:5.3,az:.27,y:1.4})
 }else if(slug==='chalk-receiver'){
  // A transverse axle makes the surface tangent parallel to the diaphragm axis.
  const shell=api.cover(group(base),'cover')
  box(shell,-.46,1.79,1.18,5.02,3.33,.11,wood)
  box(shell,-.46,3.46,0,5.15,.13,2.5,bronze)
  for(const y of [.4,3.21])for(const x of [-2.7,1.83])drum(x,y,1.26,.061,.05,brass,'z',shell)
  // US 221957, a moisture roller below the chalk and a spring preload above.
  box(base,-1.27,.17,0,1.4,.26,1.75,blue)
  const roller=drum(-1.27,.31,0,.18,1.32,ink,'z')
  box(base,-.45,3.26,-.48,3.84,.093,.27,bronze)
  wire(base,[[-1.27,3.26,-.48],[-1.27,3.26,0],[-1.27,2.68,0]],tin,.033)
  for(let j=0;j<6;j++)ring(base,.123,.026,2.73+j*.077,brass).position.x=-1.27
  post(1.39,3.31,-.48)
  const roll=drum(-1.27,1.49,0,1,1.63,paper,'z')
  solid(roll,.12,3.21,0,iron)
  for(let j=0;j<18;j++)box(roll,cos(j/18),0,sin(j/18),.026,1.59,.026,tin)
  for(const k of [-1,1]){solid(roll,1.025,.092,.84*k,brass);post(-1.27,1.44,1.04*k)}
  box(roll,.57,1.42,0,1.3,.14,.15,bronze)
  solid(roll,.105,.57,1.68,wood).position.x=1.14
  const rimStand=stand(2.1,2.58,1,brass)
  const film=solid(rimStand,.95,.06,.13,tin)
  const arm=group(base,-1.27,2.59)
  box(arm,1.74,0,0,3.5,.068,.24,iron)
  ball(arm,0,0,0,.114,red)
  const arrow=new T.ArrowHelper(V(1,0,0),V(-1.88,2.99,.27),1.3,0x9b361a,.19,.13)
  base.add(arrow)
  box(base,-3.91,.75,.4,.39,1.47,.55,wood)
  for(const h of [.72,1.15])drum(-3.91,h,.64,.11,.26,brass,'z')
  wire(base,[[-3.91,1.15,.72],[-3.37,3.22,-.2],[-.01,2.61,0]],red)
  wire(base,[[-1.27,1.49,-1.54],[-2.76,.48,-1.55],[-3.91,.72,.72]],blue)
  const wave=sound(2.49,2.58)
  controls([['Crank',-1.27,1.49,1.46],['Contact',-1.27,2.58,0],['Diaphragm',2.1,3,.22]],
  ['The top of the chalk drum slides to the right.','More current reduces the drag in this example.','The spring and the centre of the diaphragm move together.'],
  ({t,v})=>{
   if(driving){roll.rotation.y=-t*tau*3;roller.rotation.y=t*tau*3/.18}
   arrow.visible=driving
   const stroke=driving?.24*(v-.5):0
   arm.position.x=-1.27+stroke;film.position.y=.13+stroke
   wave(t,Number(driving))
  },[-1.27,2.25,0],{az:.4,el:.31,y:1.84})
 }else if(slug==='photophone'||slug==='interrupted-light'||slug==='volta-bench'){
  const mirror=slug==='photophone',wheel=slug==='interrupted-light'
  const y=2.22
  const source=stand(-2.65,y,mirror?1:wheel?1.45:.68,mirror?tin:wheel?wood:pane)
  const gate=stand(2.83,y,1.26,mirror?brass:wheel?ink:iron)
  const ray=drum(.045,y,0,.105,5.17,beam,'x')
  if(mirror){
   // Hollow collector, open toward the transmitting mirror.
   mesh(gate,new T.LatheGeometry(Array.from({length:32},(_,i)=>{
     const r=1.26*i/31
     return new T.Vector2(r,-.09-.61*r*r)
   }),80),brass)
   ring(gate,1.26,.052,-1.06,rim)
   solid(gate,.17,.86,-1.44,iron)
   solid(gate,.26,.32,-1.97,soot)
   wire(base,[[.85,y,0],[1,.28,.21],[3.25,.11,.78],[3.66,1.86,0]],red)
   wire(base,[[-3.13,3.97,-1.06],[-2.75,2.67,-.42],[-2.52,y,0]],rim,.092)
   // The centre flexes while the circular rim remains clamped.
   const surface=new T.RingGeometry(.001,.967,64,14)
   const reflector=mesh(source,surface,tin,0,.104,0)
   reflector.rotation.x=-Math.PI/2
   const positions=surface.attributes.position
   const flex=Array.from({length:positions.count},(_,i)=>Math.max(0,1-(positions.getX(i)**2+positions.getY(i)**2)/.967**2))
   source.children[0].visible=false
   const wave=sound(-4.39,y)
   controls([['Mirror',-2.66,2.9,0],['Beam',-.7,y,0],['Selenium',.85,y,0]],
    ['Sound flexes the mirror.','The collector receives a changing fraction of the beam.','The selenium cell changes resistance.'],
    ({t,u})=>{
     for(let i=0;i<flex.length;i++)positions.setZ(i,(u-.5)*.462*flex[i])
     positions.needsUpdate=true
     surface.computeVertexNormals()
     ray.scale.x=ray.scale.z=2.68-1.82*u;beam.opacity=.18+.77*u;wave(t)},[-2.58,y,0],{az:-.44,el:.37,y:2})
  }else if(wheel){
   source.children[0].visible=false
   const shape=new T.Shape()
   shape.absarc(0,0,1.45,0,tau,false)
   for(let i=0;i<12;i++){const hole=new T.Path();hole.absarc(1.09*cos(i/12),1.09*sin(i/12),.17,0,tau,true);shape.holes.push(hole)}
   const rotor=mesh(source,new T.ExtrudeGeometry(shape,{depth:.075,bevelEnabled:false,curveSegments:24}),bronze)
   rotor.rotation.x=-Math.PI/2;solid(source,.21,.38,0,brass)
   ray.position.z=1.09
   drum(-3.62,y,1.09,.14,1.74,rim,'x')
   const wave=sound(3.04,y)
   controls([['Wheel',-2.65,3.2,0],['Pulses',-.11,y,1.09],['Target',2.86,y,.6]],
    ['A hole passes the light.','The surface absorbs a pulse.','Each flash produces a pressure change.'],
    ({t,u})=>{source.rotation.y=t*tau;ray.visible=!!u;gate.position.x=2.83+.055*u;wave(t,.4+.6*u)},[-2.65,y,1.05],{az:-.79,y:2,scale:4})
  }else{
   post(-.42,3.91,-.76)
   box(base,-.42,3.89,-.36,.16,.17,.92,brass)
   const stream=group(base,-.42,0,0)
   solid(stream,.085,3.86,1.93,blue)
   solid(stream,.61,.16,.09,bronze)
   for(let i of [-1,1])box(base,.1,y+.56*i,0,.13,1.02,1.12,iron)
   for(let i=0;i<6;i++)ring(gate,.37+.145*i,.023,-.108,blue)
   const lamp=group(base,-3.76,y)
   ball(lamp,0,0,0,.31,rim);post(-3.76,y)
   shaft(base,-3.25,y,1,.08,honey)
   controls([['Light',-3.69,y,0],['Liquid jet',-.42,2.83,0],['Plate',2.77,2.83,0]],
    ['The lens directs light across the stream.','More coverage means less transmitted light.','Rotation maps time onto the emulsion.'],
    ({t,u,v})=>{stream.rotation.x=(u-.5)*.145;beam.opacity=.14+.75*v;gate.rotation.y=t*tau*2},[-.22,y,0],{az:-.56,y:2.04})
  }
 }else if(slug==='ader-opera'){
  box(base,0,.2,-.89,7.36,.32,1.51,wood)

  for(let i=0;i<10;i++){
   const x=-3.38+i*.75
   const m=drum(x,.73,-.22,.22,.13,ink,'z')
   ring(m,.223,.03,.075,brass)
   box(base,x,.4,-.22,.076,.64,.1,brass)
  }
  const voice=group(base,0,1.26,-.93)
  solid(voice,.36,1.28,0,red,.5)
  ball(voice,0,.95,0,.34,bronze)
  ring(voice,.4,.064,.55,rim)
  const ears=[]
  for(const sign of [-1,1]){
    let x=sign===-1?-3.38:.37
    wire(base,[[x,.62,-.24],[x,.15,.38],[sign*2.9,.11,1.55],[sign*1.73,.47,1.49]],sign<0?blue:red,.056)
    const ear=drum(sign*1.56,.49,1.36,.59,.67,iron)
    ring(ear,.586,.061,.35,brass);solid(ear,.4,.22,.46,bronze)
    ears.push(solid(ear,.31,.12,.59,sign<0?blue:red))
  }
  controls([['Pickup 1',-3.38,.75,-.2],['Source',0,2.18,-.93],['Pickup 6',.37,.75,-.2]],
   ['The left ear has the stronger signal.','Separate lines carry separate perspectives.','The balance moves to the right ear.'],
   ({t,u,v})=>{tags[1][1]=voice.position.x=-3.38+3.75*t;ears[0].position.y=.58+.46*u;ears[1].position.y=.58+.46*v},[-1.4,1.05,-.52],{az:-.22,el:.64,y:1.2,scale:5.7})

 }else if(slug==='edison-effect'){
  const lamp=group(base,-1.48,0)
  solid(lamp,1.02,.25,.13,bronze)
  for(let i=0;i<6;i++)solid(lamp,.74+i*.019,.095,.32+i*.09,i%2?bronze:brass)
  const globe=ball(lamp,0,2.47,0,1.56,pane)
  globe.scale.y=1.23
  const hot=new T.MeshBasicMaterial({color:0xec6432})
  wire(lamp,[[-.42,.7,-.3],[-.66,2.99,-.3],[-.51,3.49,.02],[-.58,2.91,.4],[-.3,.7,.4]],hot,.062)
  box(lamp,.63,2.49,0,.125,1.54,.72,brass)
  wire(lamp,[[.63,2.32,0],[.45,.87,0],[.63,.2,.88],[2.43,.16,1.08],[3.11,1.9,.13]],red)
  const electrons=Array.from({length:13},()=>ball(lamp,0,0,0,.059,blue))
  const meter=drum(2.14,1.6,0,1.15,.52,bronze,'z')
  post(2.14,1.56);solid(meter,1.04,.08,.27,paper);ring(meter,1.065,.069,.31,brass)
  const needle=group(base,2.14,1.41,.37)
  box(needle,0,.52,0,.048,1.07,.045,red)
  ball(needle,0,0,0,.135,ink)
  for(let i=-5;i<=5;i++){
    const tick=group(base,2.14,1.41,.34)
    tick.rotation.z=i*.16;box(tick,0,1.06,0,.032,.151,.024,iron)
  }
  controls([['Filament',-2,3,0],['Collector',-.85,2.68,0],['Current',2.16,1.62,.37]],
   ['Heat frees electrons from the filament.','Positive bias draws electrons to the plate.','Reversing the field suppresses collection.'],
   ({t,v})=>{needle.rotation.z=.77-1.54*v;electrons.forEach((e,i)=>{
     const p=(t*12+i*.228)%1
     e.position.set(-.57+(v>0?1.16*p:.44*sin(p*.5)),2+.19*(i%6),.24)
   })},[-1.48,2.46,0],{y:2.1,scale:4.4})
 }else if(slug==='metallic-line'){
   for(const x of [-3.54,3.54]){
    post(x,2.44,0,wood,.17)
    box(base,x,2.25,0,.34,.21,2.72,bronze)
    for(const z of [-.92,.92]){const p=group(base,x,2.49,z);solid(p,.19,.36,0,paper);ring(p,.176,.031,.095,tin)}
   }
   const pair=[]
   for(const s of [-1,1]){
    wire(base,[[-3.54,2.62,s*.92],[0,2.15,s*.92],[3.54,2.62,s*.92]],copper,.054)
    pair.push(ball(base,0,2,.92*s,.17,s>0?red:blue))
   }
   coil(0,.92,.58,1.82)
   controls([['Return',-2.6,2.44,-.92],['Interference',0,.92,0],['Signal',2.92,2.52,.92]],
   ['The signal changes the voltage difference.','Shared pickup moves both markers together.','Only the difference reaches the receiver.'],
   ({t})=>pair.forEach((p,i)=>p.position.y=2.15+.41*sin(19*t)+(i?1:-1)*.38*sin(6*t)),[0,2,0],{el:.55,az:.41,y:1.55})
 }else if(slug==='pain-organ'){
  const word=group(base,0,0,0)
  box(base,0,.66,0,4.38,1.24,2.88,wood)
  box(base,0,1.32,0,4.49,.14,3,brass)
  for(const x of [-3.1,3.1]){
   drum(x,.94,0,.71,2.81,paper,'z')
   for(const s of [-1,1]){drum(x,.94,1.46*s,.78,.091,bronze,'z');drum(x,.94,1.57*s,.15,.29,brass,'z')}
  }
  box(base,0,1.64,0,6.2,.046,2.67,paper)
  const slots=notes.map(([lane,start,len])=>box(word,.35*(start+len/2),1.679,(lane-2.5)*.411,len*.35-.041,.021,.237,ink))
  box(base,0,1.87,0,1.12,.34,2.89,pane)
  const pipes=[]
  for(let i=0;i<6;i++){
   const z=(i-2.5)*.411
   const p=box(base,0,1.737,z,.151,.08,.29,copper)
   const reed=box(base,(i-2.5)*.625,1.34,1.496,.4,1.7-.141*i,.082,brass)
   reed.position.y=.52+.065*i
   pipes.push([p,reed])
  }
  controls([['Feed',-3,1.6,0],['Wind chest',0,1.88,0],['Reeds',1,.75,1.5]],
  ['The roll advances over six ports.','The highlighted port admits air.','Simultaneous openings play a chord.'],
  ({t})=>{
    word.position.x=-5.6*t
    slots.forEach((el,i)=>el.visible=Math.abs(el.position.x+word.position.x)+notes[i][2]*.175<3.12)
    pipes.forEach(([p,r],i)=>p.material=r.material=notes.some(([k,s,l])=>i===k&&playing(t,s,l))?red:brass)
  },[0,1.68,0],{az:.24,el:.8,y:1.1,scale:4.5})
 }else if(slug==='volta-air'||slug==='water-jet'||slug==='volta-graphophone'||slug==='parlor-1586'){
  const air=slug==='volta-air',water=slug==='water-jet',parlor=slug==='parlor-1586'
  const y=1.47,r=1.014
  const roll=drum(0,y,0,r,4.33,parlor?tin:air?bronze:honey,'x')
  for(const k of [-1,1]){
   post(3.18*k,y)
   shaft(base,3.18*k,y,.64,.236,brass)
   solid(roll,r+.049,.12,k*2.19,bronze)
   solid(roll,.77,.08,k*2.27,iron)
   ring(roll,.89,.046,k*2.25,brass)
  }
  solid(roll,.117,8.22,0,tin)
  box(roll,.47,4.1,0,1.04,.143,.149,bronze)
  solid(roll,.115,.58,4.38,wood).position.x=.96
  const path=[]
  for(let i=0;i<=1080;i++){
   const a=i/90
   const radius=r+.026+.055*sin(a*3)
   path.push([-radius*cos(a),.35*(a-6),radius*sin(a)])
  }
  wire(roll,path,air?tin:parlor?iron:bronze,.071)
  const standX=water?1.4:0
  post(standX,3.79,-1.22)
  box(base,standX,3.77,-.61,.15,.155,1.28,brass)
  const tool=group(base,0,2.64)
  const jet=[]
  let pipe,link
  if(air||water){
    pipe=group(base,0,4.35)
    solid(pipe,.26,.67,0,brass,.137)
    solid(pipe,.105,.21,-.415,iron)
    wire(base,[[0,water?4.56:3.83,0],[-.2,4.71,-.3],[-1.6,4.23,-1.18],[-2,1.82,-1.3],[-2.92,.24,-1.25]],ink,.085)
    for(let i=0;i<20;i++)jet.push(ball(base,0,0,0,.056,blue))
    if(water){
     link=group(base,1.4,3.21)
     box(link,-.7,0,0,1.62,.117,.137,bronze)
     ball(link,0,0,0,.161,rim)
     box(base,1.4,3.47,0,.119,.53,.125,iron)
     solid(tool,.419,.102,.619,brass)
     solid(tool,.075,.535,.29,bronze)
     solid(tool,.083,.16,-.015,red,.014)
    }else pipe.position.y-=.76
  }else{
    solid(tool,.8,.196,1.16,brass)
    ring(tool,.779,.049,1.27,rim)
    solid(tool,.076,1.08,.58,iron)
    solid(tool,.103,.218,.035,red,.013)
    if(!parlor)wire(tool,[[0,0,.03],[.04,.04,.15],[.22,.28,.24],[.28,.379,.16],[.215,.29,.06]],honey,.034)
    if(parlor){const fly=drum(-3.76,y,0,1.21,.32,wood,'x');ring(fly,1.21,.06,-.15,rim)}
  }
  const labels=air?['Nozzle','Air gap','Groove']:water?['Stream','Target','Pivot']:['Wax','Cutting point','Feed']
  controls([[labels[0],water||air?0:-1.43,water?3.72:air?3.43:2.27,0],[labels[1],0,water?3.27:2.68,0],[labels[2],water?1.4:2,water?3.21:1.9,0]],
   air?['Air approaches the moving track.','A shallow section restricts flow.','A deeper section lets more air out.']:water?['Follow the disturbance down the jet.','The change in force tilts the lever.','A point cuts the soft surface.']:['A wax layer receives the cut.','The point removes a shaving.','A screw advances the track.'],
   ({t,u})=>{
    const a=2*t+1/6
    roll.rotation.y=-tau*a
    roll.position.x=-.35*a
    const surface=y+r+.026+.071+.055*sin(a*3)
    tool.position.y=surface+.069
    if(water)link.rotation.z=(3.21-tool.position.y-.619)/1.4
    for(let i=0;i<jet.length;i++){
     const p=(i/20+10*t)%1
     const start=pipe.position.y-.519, stop=water?tool.position.y+.68:surface
     jet[i].position.set(water?.055*sin(t*6-p):.24*(i%2?1:-1)*p**3,start+(stop-start)*p,0)
     jet[i].scale.setScalar(.58+.53*u)
    }
   },[0,water?3.29:2.77,0],{az:parlor?-.57:.4,el:.338,y:2.24,scale:water?2.65:1.89,width:11.42})
 }else if(slug==='upright-graphophones'){
  post(0,2.45,-.54)
  const face=drum(0,2.46,0,2.14,.16,wood,'z')
  ring(face,2.14,.067,.078,brass)
  solid(face,.26,.42,0,brass)
  spiral(face,2.12,13,honey,.091)
  const truck=group(base)
  box(base,0,.23,.83,7.36,.24,.43,bronze)
  box(truck,0,1.37,.83,.19,2.32,.22,brass)
  drum(0,2.46,.62,.41,.43,brass,'z',truck)
  drum(0,2.46,.26,.07,.34,red,'z',truck)
  const pinion=drum(0,2.46,-.55,.47,.36,iron,'x',truck)
  ball(pinion,.36,.21,0,.09,rim)
  box(truck,0,1.25,-.75,.21,2.47,.18,bronze)
  controls([['Disc',-1,3.66,0],['Head',1,2.46,.7],['Rail',2.93,.23,.83]],
   ['The outer radius travels a long way per turn.','The drive contact moves inwards.','Angular speed rises. Surface speed stays steady.'],
   ({t,u})=>{tags[1][1]=truck.position.x=2*u;pinion.rotation.y=-t*7*tau;face.rotation.y=-Math.log(u)*7*tau*.47/1.4},[1.23,2.45,0],{az:.52,el:.29,y:2.17,scale:3.71})
 }else if(slug==='volta-dubbing'){
  const plates=[]
  for(const x of [-2.22,2.22]){
   post(x,.81)
   const d=disk(x,.91,0,1.72,x<0?copper:tin)
   spiral(d,1.62,7,x<0?rim:iron)
   plates.push(d)
  }
  post(0,2.41,.91)
  const arm=group(base,0,2.47,.91)
  box(arm,0,0,0,4.68,.142,.22,brass)
  ball(arm,0,0,0,.206,bronze)
  for(const s of [-1,1]){
    const p=group(arm,2.22*s)
    solid(p,.074,1.32,-.61,iron)
    solid(p,.128,.22,-1.354,s<0?brass:red,.027)
  }
  controls([['Copper',-2.22,1.04,.91],['Pivot',0,2.47,.91],['Copy',2.22,1.04,.91]],
    ['The reader traces a raised pattern.','The linkage reverses vertical motion.','Both carriers turn together.'],
    ({t,u})=>{plates.forEach(d=>d.rotation.y=tau*3*t);arm.rotation.z=(.5-u)*.084},[.12,1.57,.91],{az:.23,el:.54,y:1.38,scale:5.43})
 }else if(slug==='volta-electrotype'||slug==='composite-disc'){
   const copy=slug==='composite-disc'
   post(0,.56)
   const original=disk(0,.65,0,2.39,copy?wood:honey)
   spiral(original,2.27,7,bronze,.085,.06)
   const top=disk(0,2.27,0,2.39,copy?tin:copper)
   spiral(top,2.27,7,copy?iron:rim,-.1,.06)
   if(copy){solid(top,2.36,.34,-.32,paper);spiral(top,2.27,8,iron);top.position.x=.8}
   else ring(top,2.3,.032,.085,rim)
   controls([['Original',-1.96,.65,.14],['Negative',0,2.6,.36],['Ridge',1.54,2.42,.86]],
    ['The track moves sideways.','The deposit takes the inverse shape.','Rotate underneath to see the raised copy.'],
    ({t})=>{
      const f=clamp((.38-t)*3)+clamp((t-.63)*3)
      tags[1][2]=tags[2][2]=top.position.y=1.004+1.92*f
      top.rotation.z=.21*f;top.position.x=.63*f
    },[.42,1.7,1.54],{az:-.54,el:.49,y:1.68,width:9.4,scale:4.18})
 }else if(slug==='tainter-home-journal'){
   const book=group(base,-1.34,.05,0)
   book.rotation.y=-.12
   box(book,0,.37,0,4.68,.51,3.32,paper)
   for(let y of [.07,.665])box(book,0,y,0,4.82,.111,3.44,wood)
   for(let side of [-1,1]){
    const page=group(book,side*1.121,.801)
    page.rotation.z=side*.082
    box(page,0,0,0,2.25,.066,3.3,paper)
    for(let j=0;j<10;j++)box(page,-.036,.038,-1.24+j*.253,1.68-.21*sin(j*.4),.009,.036,bronze)
   }
   const item=disk(2.08,.28,.26,1.58,copper);spiral(item,1.54,6,bronze)
   const pen=group(book,-.4,1.13,.24)
   pen.rotation.y=-.69
   shaft(pen,0,0,2.97,.084,iron);shaft(pen,1.41,0,.37,.085,rim)
   cam.el=.83;cam.y=.88
 }else{
   const optical=['glass-disc-1884','photographic-speech'].includes(slug)
   const density=slug==='photographic-speech',floating=slug==='floating-stylus',voice=slug==='bell-voice'
   post(0,.74)
   const disc=disk(0,.88,0,2.48,optical?pane:voice?paper:floating?honey:green)
   if(voice){solid(disc,2.23,.07,.102,honey);solid(disc,.72,.089,.14,paper)}
   post(3.2,2.94,0)
   const head=group(base)
   box(head,1.17,2.87,0,2.63,.155,.21,brass)
   if(optical){
     const shape=new T.BufferGeometry(),vertices=[],colors=[],idx=[]
     for(let j=0;j<=1200;j++){
       const a=6*j/1200,r=2.32-.278*a,p=.5+.46*sin(3*a)
       const w=density?.105:.018+.098*p
       const c=new T.Color(0x233330).lerp(new T.Color(0xe6f4da),density?10**(-1.45*p):.96)
       for(const k of [-1,1]){vertices.push((r+k*w)*cos(a),.103,(r+k*w)*sin(a));colors.push(c.r,c.g,c.b)}
       const b=2*j
       if(j)idx.push(b-2,b-1,b,b,b-1,b+1)
     }
     shape.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
     shape.setAttribute('color',new T.Float32BufferAttribute(colors,3));shape.setIndex(idx)
     mesh(disc,shape,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}))
     solid(head,.282,.66,2.46,bronze);solid(head,.29,.12,2.17,rim)
     box(head,0,1.56,0,.26,1.11,.058,rim)
     box(head,0,.55,0,.323,.64,.066,beam)
     solid(head,.287,.16,.184,iron)
   }else spiral(disc,2.41,7,voice?bronze:ink,voice?.15:.093)
   const tip=group(head)
   if(!optical){
     solid(tip,.549,.19,2.25,brass)
     ring(tip,.542,.051,2.35,rim)
     solid(tip,.07,1.07,1.7,iron)
     solid(tip,.137,.23,1.098,red,.026)
     solid(tip,.137,.42,2.61,bronze)
     if(floating){box(head,.07,2.67,0,1.15,.055,.29,tin);ball(head,.69,2.69,0,.14,ink)}
   }
   controls([[optical?'Glass':'Track',-1.64,.98,.43],[optical?'Slit':floating?'Suspension':'Probe',1.66,2.18,0],[optical?'Sensor':'Feed',2.89,optical?.26:2.81,0]],
    optical?['A narrow window samples the moving image.',density?'Darker areas transmit less light.':'Greater clear width passes more light.','The blue and red traces compare the image and the reader.']:floating?['Follow the average feed.','The head shifts from side to side.','Faster changes in depth carry sound.']:['The turn spacing sets the feed.','Watch the profile under the probe.','Changes in height give a waveform.'],
    ({t,u,v})=>{
      const a=density?5-2*t:1+2*t
      disc.rotation.y=tau*a
      tags[1][1]=head.position.x=optical?2.32-.278*a:2.29-1.85*a/7
      if(optical){tags[2][1]=head.position.x;beam.opacity=.15+.85*v}
      else{
        disc.position.x=floating?.18*cos(a):0
        tip.position.x=disc.position.x
        tip.position.y=-.115*(floating?sin(12*t):u-.5)
      }
    },[1.72,1.43,0],{az:voice?-.84:floating?.36:density?-.37:.59,el:density?.94:optical?.67:voice?.5:.58,y:1.43,scale:3.34})
 }
 ground.position.y=-.38
 box(base,0,-.23,0,8.68,.28,4.14,wood)
 box(base,0,-.083,0,8.62,.048,4.09,bronze)
 box(base,0,-.037,0,8.54,.057,4,wood)
 for(const x of [-4,4])for(const z of [-1.77,1.77]){const p=group(base,x,.01,z);solid(p,.071,.03,0,rim);box(p,0,.018,0,.095,.013,.022,bronze)}
 function opticalAngle(){return ['glass-disc-1884','photographic-speech','pain-organ'].includes(slug)?1.18:.24}
 cam.width=Math.max(11.5,cam.width)
 return {angles:[[cam.az,cam.el],[slug==='interrupted-light'?-1.09:cam.az*.38,slug==='volta-electrotype'?-.24:opticalAngle()],[0,1.54]],
  update(frame,view,aspect,compact){
   run(frame)
   const close=view===1
   const span=close?Math.max(cam.scale,cam.scale*1.35/aspect):Math.max(6.25,cam.width/aspect)
   return {target:close?vector(focus):V(0,view===2?0:cam.y,0),span,cue:cues[frame.phase]||'',labels(mark){
     for(let i=0;i<3;i++){
      const tag=tags[i]
      mark(i,tag?.[0]||'',tag&&!close?vector(tag.slice(1)):null,[.18,.5,.82][i],i===1?.12:.8)
     }
   }}
  }}
}
