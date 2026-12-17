// All positions are functions of absolute time, so scrubbing and playback agree.
const tau=Math.PI*2, sin=t=>Math.sin(t*tau),cos=t=>Math.cos(t*tau)
const clamp=t=>Math.max(0,Math.min(1,t)), ramp=(t,a,b)=>clamp((t-a)/(b-a))
const id=+document.querySelector('#mechanism').dataset.study
const kind=document.querySelector('#mechanism').dataset.kind
const has=(...ids)=>ids.includes(id)
const returning=has(4,19,53,136), coin=has(29,51,63), weight=has(22,54)
const pos=t=>returning?t<1/3?3*t:t<2/3?2-3*t:t*3-2:
 coin?ramp(t,.25,.76)-ramp(t,.81,1):has(37,42,48)?ramp(t,id===42?.62:.29,1):
 id===94?ramp(t,0,.33)*.72-.22*ramp(t,.6,.72)+.5*ramp(t,.72,1):
 has(91,92)?Math.min(.38,t)*1.4+Math.max(0,t-.38)*.7:
 has(8,31,32,49)?t+.055*sin(2*t):id===64?(.92*t+.08*Math.min(1/3,Math.max(0,t-1/3))+.027*Math.max(0,t-2/3))/.956:
 id===144?(t+.35*Math.min(1/3,Math.max(0,t-1/3)))/1.1167:t
const wave=t=>.73*sin(6*t)+.22*sin(15*t)
const polar=t=>id===142?.5+.5*ramp(t,.32,.7)+.5*(1-ramp(t,.32,.7))*cos(t/2):.5+.5*cos(t/2)
const trip=t=>[t<.33?1:t<.66?.17:.85,t<.33?.19:t<.66?1:-.85]
const gain=t=>id===127?1-.8*ramp(t,.66,.84):1
const shift=t=>id===97?Math.min(.8,t):has(39,40)?t*.91:Math.max(0,t-.1*ramp(t,.62,.69))
const clearance=t=>1-ramp(t,.19,.43)+ramp(t,.66,.91)
const carrier=t=>sin(32*t)*(.54+.44*sin(4*t))
const deviation=t=>sin(22*t-1.04*cos(3*t))
const envelopes=t=>[.5+.46*sin(t*2),.5+.46*cos(t*3),.5+.44*sin(t*5)]
function electrical(t){
 const a=wave(t),b=sin(t*4)
 switch(id){
  case 85:case 150:return [carrier(t),t<.67?Math.max(0,carrier(t)):.31+.26*b]
  case 88:return [b,carrier(t)]
  case 98:return [a,a*(t<.34?.24:t<.67?.92:.39)]
  case 102:return [sin(t*19),t<.66?sin(t*19)*sin(t*16):.8*cos(t*3)]
  case 110:return [.27*a,a]
  case 113:return [a*.28,a*(.78+.21*sin(2*t)*(1-ramp(t,.4,.7)))]
  case 114:return [a*.8,a*(.5+.42*ramp(t,.2,.49))]
  case 121:return [sin(t*3),deviation(t)]
  case 140:return [a,.55*a+.4*sin(t*12)*ramp(t,.25,.49)]
  case 151:return [sin(22*t),cos(t*1.5+6*t*t)]
  case 154:{
   const [l,m,h]=envelopes(t)
   return [.52*l*sin(t*6)+.31*m*sin(t*15)+.17*h*sin(t*25),.52*l*cos(t*6)+.31*m*sin(15*t+.4)+.17*h*cos(25*t)]
  }
 }
}
export function signals(t){
 const p=pos(t),a=sin(6*t),b=wave(t),v=x=>.5+.46*x
 switch(kind){
 case 'cyl':return [(has(91,92)?t:p)*(has(26,27,31,37,45)?7:10)%1,p]
 case 'disc':return [p,1-p*.85]
 case 'sync':return [id===97?Math.min(.8,t):t,shift(t)]
 case 'press':return [t,clearance(t)]
 case 'signal':return electrical(t).map(v)
 case 'vent':return trip(t).map(s=>v(s*a))
 case 'music':return [t,v(Math.exp(-4*(t*12%1))*sin(t*48))]
 case 'wheel':return [v(sin(12*t)),v(.6*sin(12*t)+.4*sin(24*t)*ramp(t,.4,.8))]
 case 'polar':return [t,polar(t)]
 case 'contact':case 'string':return [v(a),v(id===69?a:cos(t*6))]
 case 'optical':return [v(b),v(id===107?-b:b)]
 case 'stereo':return [v(a*(t<.33||t>.66)),v(cos(t*6)*(t>.33))]
 case 'phones':return [v(a),v(a*gain(t))]
 case 'route':return [v(b),v(has(104,158)?.65*b+.34*wave(t-.048):wave(t-.018))]
 case 'reel':return [p,v(id===131?.48*b+.48*sin(47*t):id===134?sin(6*t+6*t*t):b)]
 case 'transistor':return [v(.38*b),v(b)]
 default:return [v(b),v(wave(t-.02))]
 }
}
export function bench(tools){
 const {base,group,mesh,T,solid,ring,box,ball,brass,rim,bronze,wood,iron,red,tin,soot,blue,copper,paper,ink,honey,pane,wire,post,drum,disk,spiral,stand,coil,sound,controls}=tools
 const y=2,range=(n,f)=>Array.from({length:n},(_,i)=>f(i)),spin=(g,t)=>g.rotation.y=-tau*t
 const panel=(x,h,z,w,d,m)=>box(base,x,h,z,w,.12,d,m)
 const link=(a,b,m=brass,r=.055)=>wire(base,[a,b],m,r)
 const run=(points,update,focus=[0,2,0],settings={})=>{
  const cues=Array.from(document.querySelectorAll('#step-copy li b'),(el,i)=>'0'+(i+1)+' · '+el.textContent.replace(/\.$/,''))
  controls(points,cues,update,focus,{az:.3,el:.38,...settings})
 }
 function flare(x,h,length,wide=.97,narrow=.17){
  const g=group(base,x,h,0);g.rotation.z=-Math.PI/2
  const profile=range(29,i=>new T.Vector2(narrow+(wide-narrow)*(i/28)**2,length*i/28))
  mesh(g,new T.LatheGeometry(profile,64),brass);ring(g,wide,.045,length,rim)
  return g
 }
 if(kind==='phones'){
  const bey=id===127
  // Axial section. The front half of each cylindrical housing is removed.
  function half(x,r,w,m){
   const g=group(base,x,y,0);g.rotation.z=-Math.PI/2
   mesh(g,new T.CylinderGeometry(r,r,w,64,1,true,Math.PI/2,Math.PI),m)
   for(const j of [-1,1])box(g,j*r,0,0,.11,w,.12,m)
   return g
  }
  half(-1.68,1.67,3.35,iron)
  drum(-3.31,y,0,1.67,.23,iron,'x')
  drum(-2.25,y,0,.49,1.97,iron,'x')
  half(-1.88,1.08,1.84,bronze);half(-1.87,.84,1.86,blue)
  const plate=drum(-.36,y,0,1.31,.079,tin,'x')
  const pack=group(base,-.36,y)
  for(let j=0;j<11;j++){
    const turn=group(pack,-.57-.068*j);turn.rotation.z=-Math.PI/2
    ring(turn,.65,.032,0,copper)
  }
  if(!bey)pack.position.x=-.84
  else{
   const former=drum(-.31,0,0,.62,.59,paper,'x',pack)
   // Thin hollow former joins the winding to the diaphragm.
   former.children[0].geometry=new T.CylinderGeometry(.62,.62,.59,48,1,true)
  }
  half(.81,1.5,1.68,soot)
  const ear=drum(1.78,y,0,1.62,.2,honey,'x')
  const dots=range(45,i=>ball(base,0,y+(i%5-2)*.44,0,.048,blue))
  const drain=range(5,i=>ball(base,1.9,.54,0,.058,red))
  const out=sound(2.13,y)
  run([['Pole',-1.55,y,0],[bey?'Voice coil':'Fixed coil',-1.2,2.67,.2],[bey?'Pad seal':'Air',1.62,1,0]],({t,u})=>{
   const x=.42*(u-.5),leak=bey?ramp(t,.66,.84):0
   plate.position.x=-.36+x
   if(bey)pack.position.x=plate.position.x
   ear.position.x=1.78+.4*leak
   dots.forEach((o,i)=>{const f=Math.floor(i/5)/9;o.position.x=-.18+f*1.78+(1-f)*x*gain(t);o.position.y=y+(i%5-2)*.44-.22*f*leak})
   drain.forEach((d,i)=>{d.visible=leak>.65;d.position.y=1.1-1.07*((t*6+i/5)%1)})
   out(t,gain(t))
  },[-.75,2,.1],{az:.16,el:.14,scale:3.5})
 }else if(kind==='cyl'){
  const small=has(26,27,31,37,45),grand=has(58,60,61,62,63)
  const r=grand?1.28:small?.69:.9, w=small?1.15:grand?3:has(56,59)?2.7:3.55,h=r+.72
  const cx=weight?.56:-.28,l=cx-w/2
  if(has(37,42,48,50,53,57,58,61))box(base,cx,.26,0,w+1.31,.52,2.13,wood)
  for(const x of [l-.32,l+w+.32])post(x,h+.06)
  const rotor=drum(cx,h,0,.105,w+1.84,iron,'x')
  const roll=drum(0,0,0,r,w,has(4,8,22,26,27)?tin:id===95?blue:small?honey:bronze,'y',rotor)
  for(const a of [-1,1])solid(roll,r*.88,.045,a*w/2,has(95,60)?paper:brass)
  ring(roll,r*.5,.034,w/2+.03,iron)
  const count=small?7:10
  const path=range(count*42+1,i=>{
   const a=i/42
   const z=has(91,92)?pos(a/count):a/count
   return [r*cos(a),w*(z-.5),r*sin(a)]
  })
  const cut=wire(roll,path,small?bronze:rim,.013)
  const grip=group(base,cx,h+r+.52,-.65)
  for(const x of [l-.39,l+w+.39])post(x,h+r+.42,-.65,bronze,.048)
  if(id===37||id===45){ring(grip,.28,.047,.11,brass);box(grip,0,.14,0,.71,.15,.21,bronze)}
  const slot=has(34,43,44,53,56,57)
  const spare=slot&&drum(-3.17,.48,.67,.46,.25,tin,'z')
  if(slot){ring(spare,.46,.051,.13,iron);box(base,-3.17,.19,.67,1.13,.33,.89,wood)}
  if(has(43,44,56,57,59,62))box(base,cx,.12,0,w+1.43,.22,2.03,id===57?wood:iron)
  if(has(57,61)){for(const side of [-1,1])box(base,cx+side*(w/2+.57),.54,0,.16,.96,2.36,wood)}
  if(has(41,36,45,50,34)){
   wire(base,[[-2.6,.2,1],[-1.26,.27,1.42],[1,.13,1.63],[2.75,.34,.87]],ink,.067)
   drum(2.75,.34,.87,.27,.22,iron)
  }
  if(id===60)ring(roll,.59,.043,w/2+.099,red)
  ball(roll,0,w/2+.055,r*.71,.093,red)
  box(rotor,0,w/2+.85,.36,.12,.12,.81,bronze)
  solid(rotor,.1,.46,w/2+1.05,wood).position.z=.73
  const carriage=group(base,l,h+r+.06)
  solid(carriage,.04,.38,.15,red,.015)
  const head=drum(0,.59,0,.35,.23,iron,'x',carriage)
  ring(head,.34,.038,.13,brass);solid(head,.28,.02,.128,tin)
  link([l-.39,h+r+.37,-.65],[l+w+.39,h+r+.37,-.65])
  box(carriage,0,.37,-.31,.19,.11,.72,brass)
  if(has(41,48,58,45,56,59)){
   const horn=flare(0,0,id===58?1.95:1.21,id===58?.95:.62)
   carriage.add(horn);horn.position.set(.13,.59,0);horn.rotation.z=-1.18
  }
  const masses=range(weight?(id===54?3:1):0,i=>{
   const x=-3.54+i*.44
   drum(x,h,0,.27,.36,brass,'x')
   return [drum(x,h,0,.193,.41,bronze),box(base,x,h,.2,.035,1,.035,ink)]
  })
  if(weight)drum(-1.95,h,0,.08,3.65,tin,'x')
  const token=coin&&drum(-3.28,3,0,.26,.081,brass,'z')
  if(coin){box(base,-3.28,.8,0,.88,1.6,1,wood);panel(-3.28,1.64,0,.68,.15,iron)}
  const motor=has(37,42,41,48,50,51,57)&&drum(-3.1,.93,0,.68,.66,iron,'z')
  if(motor){ring(motor,.49,.035,.35,brass);ball(motor,.32,.38,0,.1,red);link([-3.1,1,0],[l-.33,h,0],bronze,.08)}
  run([[weight?'Weight':coin?'Coin':motor?'Drive':'Surface',weight||coin||motor?-3:l,weight?h:coin?1.7:motor?1:h,.3],['Head',cx,h+r+.55,0],['Shaft',l+w+.68,h,0]],({t,u,v,phase})=>{
    const moving=has(33,46,61)?ramp(t,.76,1)+(id===46?1-ramp(t,0,.26):0):0
    const lift=returning&&phase===1||coin&&(t<.25||t>.76)||has(34,44,56,95,43,50,59,62)&&t>.7||moving>0||id===48&&t<.36
    const turn=has(91,92)?t*10:v*count
    rotor.rotation.y=tau*(turn+.5);roll.position.y=moving*1.62
    if(has(4,19,25,28,33,35,53,94)){
     const fraction=returning&&phase>0?1:v
     cut.geometry.setDrawRange(0,Math.floor(cut.geometry.index.count*fraction/3)*3)
    }
    if(spare)spare.position.y=.48+.57*ramp(t,.68,.91)
    if(id===26)roll.position.x=.14
    carriage.position.set(l+w*v,h+r+.045+(lift?.51:.048*wave(t))+(id===26?.14*sin(turn):0),0)
    if(motor)spin(motor,t<.28?-t*4:turn*.48)
    if(token)token.position.y=3.4-2.25*ramp(t,.13,.27)
    masses.forEach(([mass,line])=>{mass.position.y=h-.14-t*1.08;line.scale.y=h-mass.position.y;line.position.y=(mass.position.y+h)*.5})
  },[cx,h+r,0],{az:.55,y:2.03,scale:5.3})
 }else if(kind==='disc'){
  const changer=has(141,155),slide=id===21
  const table=group(base),platter=disk(0,.77,0,2.52,iron,table)
  post(0,.68)
  const record=disk(0,1,0,2.38,soot,table)
  spiral(record,2.38,has(119,123)?17:10,bronze,.092,has(103,24)?.036:0)
  solid(record,.56,.028,.102,id===141?red:honey)
  const carrier=id===155&&drum(0,2.39,0,2.49,.13,bronze)
  const arm=group(base,2.18,1.25,0)
  box(arm,0,.65,-.94,.17,.14,2,tin)
  drum(0,.53,0,.386,.217,brass,'z',arm)
  solid(arm,.051,.35,.028,red,.018)
  link([-.15,1.92,-1.94],[3.36,1.92,-1.94])
  post(3.26,1.94,-1.94)
  const stack=changer&&[2.86,3.18].map(h=>disk(0,h,0,2.36,ink))
  if(changer)drum(0,2,0,.111,3.54,tin)
  if(id===36)for(const z of [-1,0,1])wire(arm,[[0,.52,.12],[.4,.84,.76],[1,.43,1.42+z*.6],[1.33,.6,1.75+z*.65]],iron,.047)
  if(id===18){box(arm,0,.01,0,.04,.3,.046,red)}
  run([['Groove',-1.33,1,.76],[changer?'Stack':'Spindle',0,changer?3.2:1.2,0],['Pickup',2,1.38,0]],({t,u,v,phase})=>{
   const changed=has(24,38,115,148),swap=changed&&phase===1,drop=changer?ramp(t,.29,.49):1
   const travel=changer?ramp(t,.58,.97):changed?(phase===0?t*3:phase===1?2-3*t:t*3-2):u
   const radius=2.26-1.7*travel
   spin(record,travel*(has(119,123)?17:10));spin(platter,travel*10)
   record.position.y=1+(1-drop)*1.52
   table.position.x=slide?2.26-radius:0
   const lift=swap||changer&&t<.55||id===52&&t<.36
   arm.position.set((slide?2.26:radius)+(has(103,24)?.082*wave(t):0)+(changer?1.17*(1-ramp(t,.49,.58)):0),1.25+(lift?.66:has(18,86,96)?.096*wave(t):0),0)
   if(id===155){const side=1-ramp(t,.05,.26)+ramp(t,.81,1);carrier.position.x=-1.54*side;record.position.x=carrier.position.x
    carrier.position.y=.61;record.position.y=.8+.51*(ramp(t,.29,.44)-ramp(t,.73,.81))
    arm.position.y+=.31;arm.position.y+=.55*ramp(t,.68,.73);arm.position.x+=2.85*ramp(t,.67,.74)}
  },[1.34,1.46,0],{el:.66,y:1.14})
 }else if(kind==='press'){
  const doc=id===65,negative=group(base),bottom=group(base)
  for(const [g,m] of [[negative,brass],[bottom,id===12?tin:soot]]){
   box(g,0,0,0,5.6,.32,2.22,m)
   for(let j=-2;j<=2;j++)wire(g,range(90,i=>[(i-45)*.06,g===negative?-.167:.167,j*.39+.091*sin(i/18)]),g===negative?rim:bronze,.044)
  }
  if(doc){
   disk(-2.38,.63,0,1.45,bronze);negative.visible=bottom.visible=false
  }else{for(const x of [-3.22,3.22])post(x,3.66);panel(0,.47,0,7,2.72,wood)}
  const pages=doc&&[0,1].map(i=>panel(.47+2.4*i,.62,0,2,2.93,paper))
  run(doc?[['April',-2.38,.73,0],['May',.47,.68,0],['June',2.87,.68,0]]:[['Tool',-2.34,2.51,0],['Relief',0,1,0],['Copy',2.22,.6,0]],({t,v})=>{
    bottom.position.y=.72;negative.position.y=1.14+2.1*v
    if(doc)pages.forEach((g,i)=>{g.position.z=-4*(1-ramp(t,.29+i*.31,.49+i*.31));g.visible=t>.29+i*.31})
  },[0,1.77,0],{el:doc?.86:.37})
 }
 else if(kind==='reel'){
  const steel=has(55,81,117,84,157),thin=has(55,81,157),r=thin?.82:1.19
  const reels=[-2.75,2.75].map(x=>{
   const d=drum(x,2.1,0,r,.66,steel?iron:bronze,'z')
   for(const j of [-1,1])solid(d,r+.11,.068,j*.36,pane)
   solid(d,.29,.93,0,tin)
   for(let j=0;j<3;j++)box(d,r*.55*cos(j/3),.42,r*.55*sin(j/3),r,.044,.09,brass).rotation.y=-tau*j/3
   post(x,2.1,-.47)
   return d
  })
  const h=2.1-r
  box(base,0,h,0,5.5,.043,thin?.048:.47,id===147?paper:steel?tin:soot)
  const heads=(has(125,132,138,143,81)?[-.83,.83]:[0])
  for(const x of heads){box(base,x,h+.68,0,.6,1.27,.56,iron);box(base,x,h+.17,.31,.44,.26,.085,brass)
   for(let i=0;i<7;i++)box(base,x,h+.47+.091*i,0,.68,.067,.65,copper)
   if(id===20)drum(x,h-.35,0,.32,.59,brass,'z')
  }
  const traverse=drum(1.64,h+.17,0,.15,.21,rim,'z')
  const marks=range(id===134?70:43,i=>ball(base,0,0,0,.071,red))
  run([['Supply',-2.74,2,.37],[id===20?'Cutter':'Head',0,h+1,.2],['Take-up',2.75,2,.37]],({t,u})=>{
   reels.forEach((g,i)=>spin(g,-u*(3+(i?.44:-.44)*(1-u))))
   traverse.position.z=id===157?.39*sin(2*t):0
   marks.forEach((o,i)=>{
    const f=(i/marks.length+2*u)%1,x=f*5.5-2.75
    const val=wave(x*.37-4*u)+ (id===131&&Math.abs(x)<.75?.65*sin(x*3-32*t):0)
    o.position.set(x,h,id===132?(i%2?.17:-.17):thin?0:.21)
    o.material=id===132?i%2?blue:red:val>0?red:rim
    o.visible=x>heads[0]||has(84,117,134,136)
    o.scale.y=.46+Math.abs(val)*1.12
   })
  },[0,h+.55,0],{az:id===157?.84:.23,el:id===132?.93:.28,y:1.9})
 }else if(kind==='signal'){
  // Oscilloscope strips. The red trace is computed from the same samples as the plots.
  const filters=id===154&&range(3,i=>{
    const x=-2.5+2.5*i
    const led=box(base,x,2,.32,1.93,.23,.14,[blue,rim,red][i])
    return led
  })
  const bands=range(2,j=>{
    const h=2.86-1.72*j
    box(base,0,h,-.12,7.82,1.59,.12,ink)
    for(let i=-5;i<=5;i++)box(base,i*.7,h,0,.012,1.4,.01,bronze)
    box(base,0,h,0,7.45,.016,.012,tin)
    const p=new T.BufferAttribute(new Float32Array(303*3),3),g=new T.BufferGeometry()
    g.setAttribute('position',p)
    const graph=new T.Line(g,new T.LineBasicMaterial({color:j?0xff7049:0x79dbee}))
    graph.frustumCulled=false;base.add(graph)
    return {p,h,tip:ball(base,3.7,h,.08,.067,j?red:blue)}
  })
  run([['Input',-3.3,2.86,0],['Time',0,3.64,0],['Output',3.3,1.14,0]],({t})=>{
    if(filters)filters.forEach((led,i)=>led.scale.x=.09+.9*envelopes(t)[i])
    bands.forEach(({p,h,tip},j)=>{
      for(let i=0;i<=302;i++){
        const time=t+(i-302)/900
        p.setXYZ(i,(i/302-.5)*7.4,h+.71*electrical(time)[j],.056)
      }
      tip.position.y=h+.71*electrical(t)[j];p.needsUpdate=true
    })
  },[2.1,2,0],{az:.04,el:.12,y:1.86})
 }else if(kind==='sync'||kind==='optical'){
  const sync=kind==='sync'
  const film=group(base,sync?-2.16:0,2)
  box(film,0,0,0,2.77,3.78,.062,ink)
  const strips=range(48,i=>{
   const row=group(film)
   box(row,-.41,0,.05,1.43,.085,.048,i%12===0?soot:paper)
   if(i%3===0)for(const x of [-1.29,1.29])box(row,x,0,.05,.11,.113,.036,tin)
   if(i%12===5)ball(row,-.41+.42*sin(i/48),0,.12,.29,bronze)
   if(!sync)box(row,.81,0,.08,id===107?.6:.41+.34*wave(i/24),.083,.037,id===107?tools.finish(new T.Color().setScalar(.52+.46*wave(i/24))):paper)
   return row
  })
  box(film,0,0,.23,2.84,.049,.033,red)
  const spinner=sync&&(has(39,40,97)?drum(2,1.83,0,.83,2.74,bronze,'x'):disk(2,1,0,1.86,soot))
  if(sync){ball(spinner,has(39,40,97)?.82:1.55,has(39,40,97)?1.36:.14,0,.114,red);post(2,1);if(has(112,146))spiral(spinner,1.79,8,brass)}
  const cell=!sync&&drum(3,2,0,.55,.27,blue,'x')
  const ray=!sync&&box(base,1.98,2,.23,2.3,.088,.1,rim)
  const cursors=sync&&[-2.15,2].map(x=>{box(base,x,.37,1,3.54,.05,.045,brass);return ball(base,x,.37,1,.12,red)})
  run(sync?[['Frames',-3,1.8,0],['Start',0,.37,1],['Sound',2,1.85,0]]:[['Film',-1,2,0],['Slit',.77,2,.2],['Cell',3,2,0]],({t,u,v})=>{
    strips.forEach((g,i)=>g.position.y=3.76*(.5-((i/48+(sync?u:t)*3)%1)))
    if(sync){spin(spinner,v*4);cursors.forEach((g,i)=>g.position.x=(i?2:-2.15)+3.54*((i?v:u)-.5))}
    else{ray.scale.y=.5+v*3;cell.scale.x=cell.scale.z=.65+v}
  },[sync?-2:1,2,0],{az:.15,el:.23})
 }else if(kind==='horn'||kind==='vent'){
  const port=kind==='vent'
  const h=port?2.64:2,x=port?1.32:-1.03
  const head=stand(x,h,1.01,iron),plate=drum(x+.12,h,0,.85,.09,tin,'x')
  const motor=coil(x-.55,h,.46,1.1)
  if(!port){
   const horn=flare(-.73,h,4.31,1.52)
   if(id===135){
    horn.scale.set(.72,.86,.72)
    horn.position.y=1.33
    flare(-.42,3.36,3.4,.73)
    drum(-.61,3.36,0,.4,.48,iron,'x')
    link([-1.6,h,0],[-.81,3.36,0],red)
    head.position.y=plate.position.y=motor.position.y=1.33
   }
   if(id===156)for(const j of [-1,1])wire(base,[[-.87,2+j*.53,0],[-.64,2+j*.18,0],[-.29,2+j*.15,0]],bronze,.042)
   if(has(87,109)){horn.scale.y=.73;panel(0,3.68,0,6,3.32,wood);box(base,-3,1.85,0,.16,3.6,3.3,wood)}
  }else{
   for(const h of [.12,3.98])panel(-.69,h,0,4.2,2.7,wood)
   box(base,-2.77,2,0,.14,3.9,2.7,wood)
   box(base,-.67,2,-1.34,4.28,3.84,.13,wood)
   box(base,1.35,2,0,.14,3.8,2.68,pane)
   drum(.51,.89,0,.43,1.91,pane,'x')
  }
  const vent=port&&drum(1,.89,0,.338,.69,blue,'x')
  const door=id===87&&group(base,2.45,1.87,-1.55)
  if(door)box(door,0,0,1.52,.13,3.37,3.06,wood)
  const dots=range(18,i=>ball(base,0,2,0,.061,red))
  const out=sound(port?1.64:2.69,h)
  run([['Drive',x-.59,h,.3],['Diaphragm',x,h+.83,.1],[port?'Vent':'Mouth',port?1:2.68,port?.89:h,.36]],({t,u,v})=>{
   plate.position.x=x+.2+.34*(u-.5);motor.position.x=x-.58+.27*(u-.5)
   if(vent)vent.position.x=.99+(v-.5)*1.36
   if(door)door.rotation.y=1.5*ramp(t,.64,1)
   dots.forEach((o,i)=>{
    let f=(i/18+3*t)%1
    if(id===101)f=1-f
    o.position.set(port?1.68+f*1.46:-.73+f*(has(87,109)?3.15:4.31),port?.89+.21*sin(i/6):(id===135?(t<.67?1.33:3.36):h)+(.06+f*f)*sin(i/6)*(id===135?.6:1),.01)
    if(id===135)o.position.x*=.79
    if(port)o.position.x+=.58*(v-.5)
   })
   out(t,has(101,135)?0:Math.abs(u-.5)*2)
  },[x,h,0],{az:.52,el:.25})
 }else if(kind==='route'||kind==='polar'){
  const directional=kind==='polar',multi=has(122,130),feedback=has(104,158)
  const left=directional?0:-3.3,right=directional?0:3.32
  const source=group(base,left,2)
  box(source,0,0,0,.56,.89,.62,bronze)
  const cone=drum(.3,0,0,.43,.24,red,'x',source)
  if(directional){
   stand(0,2,.8,iron)
   const plate=drum(-.13,2,0,.715,.082,tin,'x')
   const plot=wire(base,range(121,i=>{const a=i/120,r=1.63*(1+cos(a));return [-r*cos(a),.14,r*sin(a)]}),blue)
   const dots=range(9,()=>ball(base,0,2,0,.065,red))
   run([['Front',-1.47,1.94,0],['Capsule',0,2.73,0],['Rear',1.37,1.92,0]],({t,v})=>{
    const angle=t*Math.PI
    source.position.set(-3.4*Math.cos(angle),2,3.4*Math.sin(angle));source.rotation.y=angle
    if(id===142)plot.visible=t<.55
    dots.forEach((o,i)=>o.position.copy(source.position).multiplyScalar((i/9+1-t*4%1)%1).setY(2))
    plate.position.x=-.21+.21*wave(t)*v
   },[0,2,0],{el:.71})
  }else{
   const routes=range(multi||has(93,106,145)?3:feedback?2:1,i=>{
    const h=multi||has(93,106,145)?.79+1.21*i:2
    const a=[left,2,0],b=[right,h,0]
    const pts=feedback&&i?[a,[0,3.76,-1],b]:[a,[0,multi?h:2,0],b]
    wire(base,pts,i===1?copper:brass,.038)
    if(!i||!feedback)drum(right,h,0,.54,.33,iron,'x')
    return {path:new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),dots:range(7,()=>ball(base,0,2,0,.072,i===1?blue:red)),diaphragm:drum(right+.23,h,0,.427,.084,tin,'x')}
   })
   post(0,1.48);post(left,1.55);post(right,1.61)
   run([['Source',left,2,0],[feedback?'Long path':'Link',0,feedback?3.74:2,0],['Output',right,2,0]],({t,u,v})=>{
    cone.position.x=.4+.25*(u-.5)
    routes.forEach(({path,dots,diaphragm},i)=>{
     const a=multi?Math.max(.14,1-Math.abs(i-2*t)):feedback&&i?.45:1
     diaphragm.position.x=right+.27+.37*(v-.5)*a
     dots.forEach((d,j)=>{const f=(j/7+t*(i&&feedback?2:3))%1;d.position.copy(path.getPointAt(i&&id===158?1-f:f));d.scale.setScalar(a*(1.31+.54*wave(t-f*.12)))})
    })
   })
  }
 }else if(kind==='wheel'||kind==='music'){
  const organ=kind==='wheel'
  const gears=range(organ?2:1,j=>{
    const g=disk(organ?-1.55:0,1.1+j*1.22,0,organ?1.21:2.4,brass)
    const n=organ?12*(j+1):12
    for(let i=0;i<n;i++){
      const r=organ?1.27:.9+.25*(i%6)
      box(g,cos(i/n)*r,.12,sin(i/n)*r,.14,.23,.138,bronze)
    }
    if(organ)coil(.61,1.18+j*1.22,.31,1.23)
    return g
  })
  const keys=range(6,i=>box(base,2,organ?1.1+i*.24:1.36,organ?0:.9+i*.25,3.22,.083,.13,tin))
  post(organ?-1.55:0,2.35)
  const star=!organ&&drum(0,1.64,1.61,.29,1.54,iron,'z')
  if(star)for(let i=0;i<6;i++)box(star,.31*cos(i/6),0,.31*sin(i/6),.1,1.55,.11,rim)
  run([[organ?'Wheels':'Lugs',-1.56,1.36,0],[organ?'Pickup':'Wheel',.39,1.9,organ?0:1.6],['Output',3,1.35,1]],({t,v})=>{
    gears.forEach(g=>spin(g,t))
    if(star)spin(star,2*t)
    keys.forEach((k,i)=>k.rotation.z=organ?.07*(v-.5):i===Math.floor(t*12)%6?.15*(v-.5):0)
  },[0,1.67,organ?0:1.6],{el:.67})
 }else if(kind==='transistor'){
  box(base,0,1,0,6,.88,2.1,iron)
  for(const j of [-1,1]){link([j*2.5,3.27,0],[j*.38,1.42,0],brass,.093);box(base,j*2.55,3.27,0,1,.29,1,bronze)}
  const dots=range(18,i=>ball(base,0,0,0,.064,red))
  run([['Emitter',-2,2.75,0],['Contacts',0,1.61,0],['Collector',2,2.75,0]],({t,v})=>dots.forEach((o,i)=>{
    const z=(i/18+t*4)%1;o.position.set(5*z-2.5,1.28+4.8*Math.max(0,Math.abs(z-.5)-.09),.17)
    o.scale.setScalar(.4+v)
  }),[0,1.64,0])
 }else{
  const string=kind==='string',stereo=kind==='stereo',blake=id===69
  const rod=group(base,0,2.1)
  if(blake){stand(-2.08,2,.97,bronze);drum(1,2,0,.44,1.04,iron,'x');box(base,1.47,1.29,0,.093,2.58,.43,brass);link([-2,2,0],[-.1,2,0])}
  else if(stereo){for(const j of [-1,1])box(base,j*.91,1.13,0,2.75,.2,2.4,brass).rotation.z=j*.785}
  else {for(const j of [-1,1])coil(j*1.51,2,.61,1.95);if(string)for(const j of [-1,1])post(j*3.55,2.14)}
  const dot=ball(rod,0,0,0,.19,red)
  const line=string&&range(43,i=>ball(base,(i-21)/6,2,0,.09,tin))
  if(!string)box(rod,0,0,0,.114,2.14,.14,iron)
  run([[blake?'Plate':stereo?'Left':'Field',-1.83,2,0],[string?'String':blake?'Contact':'Point',0,2,0],[blake?'Mass':stereo?'Right':'Coil',1.59,2,0]],({u,v})=>{
    rod.position.x=stereo?.57*(u-v):string?0:(u-.5)*.53
    rod.position.y=stereo?1.9+.57*(u+v-1):string?2+.55*(u-.5):2
    if(line)line.forEach((g,i)=>g.position.y=2+.55*(u-.5)*sin(i/84))
    if(blake)dot.scale.x=1.86-u
    if(id===159)rod.rotation.z=(u-.5)*.76
  })
 }
}
