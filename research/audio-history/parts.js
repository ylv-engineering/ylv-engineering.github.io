// Units use the viewer's geometry, material and lighting conventions. Each
// module faces the viewer, sits at y=0 and fits a four-unit-wide mounting.
const tau=Math.PI*2,sin=t=>Math.sin(tau*t),cos=t=>Math.cos(tau*t)
export function library(api){
 const {T,V,mesh,box,solid,ball,ring,group,finish,wood,brass,rim,bronze,iron,red,tin,soot}=api
 const honey=finish(0xbd8b51),paper=finish(0xe7d4aa),copper=finish(0xb86434),blue=finish(0x23677b),glass=finish(0xa7c5c7)
 Object.assign(glass,{transparent:true,opacity:.26,depthWrite:false})
 const many=(n,build)=>Array.from({length:n},(_,i)=>build(i))
 const wire=(parent,pts,m=bronze,r=.032)=>mesh(parent,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(a=>V(...a))),Math.max(40,2*pts.length),r,7,false),m)
 function drum(parent,x,y,z,r,h,m,axis='y'){
  const d=group(parent,x,y,z)
  d.rotation.order='ZXY'
  if(axis==='x')d.rotation.z=-Math.PI/2
  if(axis==='z')d.rotation.x=Math.PI/2
  solid(d,r,h,0,m)
  return d
 }
 function unit(parent,kind){
  const root=group(parent),moves=[]
  const block=(x,y,z,w,h,d,m)=>box(root,x,y,z,w,h,d,m)
  const cyl=(x,y,z,r,h,m,axis)=>drum(root,x,y,z,r,h,m,axis)
  const post=(x,h,z=0)=>{cyl(x,h/2,z,.069,h,brass);cyl(x,.24,z,.22,.13,bronze)}
  function deck(w=3.66,d=2.32){
   block(0,.09,0,w,.18,d,wood);block(0,.2,0,w-.08,.05,d-.08,bronze)
   for(const a of [-1,1])for(const b of [-1,1])cyl(a*(w/2-.21),.24,b*(d/2-.2),.055,.032,rim)
  }
  function dial(x,y,z,r=.62){
   const shell=cyl(x,y,z,r,.24,iron,'z')
   solid(shell,r*.9,.05,.129,paper);ring(shell,r*.97,.046,.14,brass)
   const needle=group(root,x,y-r*.48,z+.18)
   box(needle,0,r*.49,0,.04,r,.04,red)
   ball(needle,0,0,0,.072,soot)
   for(let j=-5;j<=5;j++)ball(shell,r*.77*sin(j*.038),.165,-r*.77*cos(j*.038),.031,iron)
   moves.push((t,a)=>needle.rotation.z=-a*.76)
  }
  function tube(x,y,z,h=1.85){
   cyl(x,y+.18,z,.44,.36,iron)
   const bulb=cyl(x,y+h*.5+.22,z,.4,h-.35,glass)
   ball(bulb,0,(h-.35)/2,0,.4,glass)
   for(const i of [-1,1])cyl(x+.135*i,y+h*.49,z,.023,h*.87,copper)
   for(let i=0;i<7;i++)ring(bulb,.256,.025,i*.094-.21,brass)
   const filament=cyl(x,y+h*.55,z,.06,h*.57,red)
   moves.push((t,a)=>filament.scale.x=1+.65*a)
  }
  function cones(x,y,z,r){
   const g=cyl(x,y,z,r,.13,soot,'z')
   ring(g,r,.051,.06,brass)
   mesh(g,new T.CylinderGeometry(r*.93,r*.2,.31,48,1,true),iron,0,.18,0)
   ball(g,0,.22,0,r*.23,tin)
   moves.push((t,a)=>g.position.z=z+.093*a)
  }
  function horn(){
   const g=group(root,-.97,1,0)
   g.rotation.z=-.96
   mesh(g,new T.LatheGeometry(many(27,i=>new T.Vector2(.14+.91*(i/26)**2.5,i*.09)),56),brass)
   ring(g,1.05,.055,2.34,rim)
   solid(g,.14,.16,.03,soot)
   post(-.97,1)
   return g
  }
  function disc(x,y,z,r,m){
   const g=cyl(x,y,z,r,.16,m)
   for(let i=1;i<7;i++)ring(g,r*(.32+i*.105),.012,.087,bronze)
   solid(g,r*.31,.028,.093,red);solid(g,.064,.16,.156,brass)
   ball(g,r*.84,.109,0,.049,rim)
   return g
  }
  function bobbin(x,y,r=.61){
   const g=cyl(x,y,0,r,.45,bronze,'z')
   for(const i of [-1,1])solid(g,r*1.13,.044,.25*i,tin)
   solid(g,.19,.66,0,brass)
   for(let i=0;i<3;i++)ball(g,.38*cos(i/3),.274,.38*sin(i/3),.11,soot).scale.y=.15
   return g
  }
  function microphone(x,r){
   post(x,1.83);const g=cyl(x,2,0,r,.45,iron,'z')
   ring(g,r,.055,.22,brass)
   const plate=solid(g,r*.9,.038,.248,tin)
   for(let j=-3;j<=3;j++)box(g,0,.31,j*r*.21,1.74*r*Math.sqrt(1-(j*.21)**2),.05,.035,bronze)
   moves.push((t,a)=>plate.position.y=.235+.052*a)
  }
  // A relief profile and a pinna distinguish a person from a transducer.
  function ear(parent,x,y,size){
   const g=group(parent,x,y,.36)
   g.scale.setScalar(size)
   const outline=[[0,-.83],[-.29,-.62],[-.38,-.2],[-.52,.34],[-.35,.8],[.13,.91],[.47,.61],[.47,.08],[.26,-.52],[0,-.83]]
   wire(g,outline.map(([a,b])=>[a,b,0]),brass,.118)
   wire(g,[[-.36,.21,.01],[-.12,.49,.04],[.17,.4,.07],[.13,.05,.08],[-.07,-.28,.09]],rim,.079)
   ball(g,-.17,-.12,.04,.146,bronze)
  }
  if(kind!=='mouth'&&kind!=='listener')deck()
  switch(kind){
   case 'mouth':{
    const face=new T.Shape()
    face.moveTo(-1.58,.18)
    face.lineTo(-1.4,1.13)
    face.bezierCurveTo(-2,1.95,-1.69,3.43,-.53,3.43)
    face.bezierCurveTo(.36,3.43,.63,2.98,.61,2.41)
    for(const [x,y] of [[.95,1.99],[.63,1.93],[.71,1.75],[.39,1.62],[.7,1.49],[.65,1.13],[.09,1.04],[.03,.18]])face.lineTo(x,y)
    mesh(root,new T.ExtrudeGeometry(face,{depth:.34,bevelSize:.033,bevelThickness:.055,bevelSegments:3}),honey,0,0,-.15)
    ball(root,.36,2.38,.24,.073,iron)
    ear(root,-.93,1.97,.43)
    const lip=ball(root,.65,1.48,.085,.118,bronze)
    moves.push((t,a)=>lip.position.y=1.48+.063*a)
    break
   }
   case 'listener':{
    ear(root,.32,1.68,1.48)
    const receiver=cyl(-1.08,1.62,0,.63,.5,iron,'x')
    const film=solid(receiver,.61,.055,.31,rim)
    moves.push((t,a)=>film.position.y=.31+.075*a)
    break
   }
   case 'sound':case 'horn':{
    const bell=kind==='horn'?horn():null
    if(!bell){
     post(-1.06,1.64)
     const head=cyl(-1.05,1.64,0,1,.26,brass,'x')
     solid(head,.89,.059,.15,tin)
     ring(head,.98,.053,.15,rim)
     moves.push((t,a)=>head.position.x=-1.06+.097*a)
    }
    const waves=many(3,()=>{const g=group(bell||root);g.rotation.z=bell?0:-Math.PI/2;ring(g,1,.021,0,red);return g})
    moves.push((t,a,level)=>waves.forEach((g,i)=>{
     const f=(t*5+i/3)%1
     if(bell)g.position.set(0,2.35+f*.78,0)
     else g.position.set(-.71+2.48*f,1.64,0)
     g.scale.setScalar((kind==='horn'?1:.45)+f*.56);g.visible=!!level
    }))
    break
   }
   case 'mic':microphone(0,1);break
   case 'bottle':{
    post(0,1);cyl(0,1.31,0,.56,1.58,iron);cyl(0,2.23,0,.149,.51,tin)
    for(const h of [.56,2.05])cyl(0,h,0,.59,.085,brass)
    const top=cyl(0,2.73,0,.67,.41,tin,'z')
    ring(top,.67,.056,.21,brass)
    for(let i=-4;i<=4;i++)box(top,0,.24,i*.12,1.22-.027*i*i,.04,.04,iron)
    moves.push((t,a)=>top.position.z=.038*a);break
   }
   case 'ear':case 'phones':case 'tubes':{
    const count=kind==='tubes'?3:1
    for(let j=0;j<count;j++){
     const g=group(root,(j-(count-1)/2)*1.17,.215,0)
     if(count>1)g.scale.setScalar(.47)
     wire(g,[[-1,1.01,0],[-1.24,2.05,0],[-.94,2.85,0],[0,3.12,0],[.94,2.85,0],[1.24,2.05,0],[1,1.01,0]],iron,.095)
     for(const side of [-1,1]){
      const cup=drum(g,side*1.08,.95,0,.81,.51,iron,'x')
      ring(cup,.76,.06,.265*side,brass);ring(cup,.62,.17,-.31*side,soot)
      solid(cup,.44,.06,.27*side,tin)
      const plate=solid(cup,.54,.039,-side*.3,brass)
      moves.push((t,a)=>plate.position.y=-side*(.3+.083*a))
     }
    }
    break
   }
   case 'wax':case 'crank':case 'spring':case 'motor':case 'alternator':{
    const r=kind==='wax'?.77:.89
    for(const x of [-1.29,1.29])post(x,1.39)
    const g=cyl(0,1.32,0,r,2.11,kind==='wax'?honey:iron,'x')
    solid(g,.104,3.12,0,tin)
    many(17,i=>ring(g,r,.024,i*.114-.91,kind==='wax'?bronze:copper))
    for(const s of [-1,1])solid(g,r,.058,s*1.05,brass)
    if(kind==='alternator'||kind==='motor'){
     for(const s of [-1,1])block(0,1.31,s*.97,2.11,1.18,.25,iron)
     dial(-.79,1.32,1.14,.5)
    }else if(kind==='spring')wire(g,many(161,i=>[(.06+i*.004)*cos(i/40),1.105,(.06+i*.004)*sin(i/40)]),soot,.045)
    else {box(g,0,1.56,.36,.093,.1,.81,bronze);drum(g,0,1.7,.72,.104,.38,wood)}
    moves.push(t=>g.rotation.y=t*tau*3);break
   }
   case 'disc':case 'stack':case 'plate':case 'lathe':{
    cyl(0,.59,0,1.19,.73,wood)
    const g=disc(0,1.07,0,1.48,kind==='plate'?blue:soot)
    if(kind==='stack')many(3,i=>disc(0,1.29+.21*i,0,1.48,soot))
    if(kind==='lathe'){
     for(const x of [-1.48,1.48])post(x,2.2,-.58)
     cyl(0,2.16,-.58,.065,3.17,brass,'x')
     const head=group(root,0,1.91,-.58)
     box(head,0,0,.27,.62,.59,.99,iron);solid(head,.049,.52,-.51,red).position.z=.59
     moves.push(t=>head.position.x=1.32-t)
    }
    moves.push(t=>g.rotation.y=t*tau*3);break
   }
   case 'strip':case 'movie':case 'film':case 'tape':{
    const film=kind==='movie'||kind==='film'
    const g=[-1,1].map(s=>{post(s,1.95);return bobbin(s,1.94,.79)})
    block(0,1.14,0,2.14,.064,.56,film?soot:paper)
    const marks=many(11,()=>block(0,1.19,0,.092,.043,.21,film?paper:bronze))
    block(0,.67,0,.67,.84,.68,iron)
    moves.push(t=>{g.forEach(o=>o.rotation.y=-t*tau*3);marks.forEach((o,i)=>o.position.x=((i/11+3*t)%1)*2-1)})
    break
   }
   case 'book':case 'screen':{
    const m=kind==='book'?wood:iron
    block(0,1.37,0,3.34,2.29,.27,m);block(0,1.37,.16,3.09,2.09,.09,paper)
    if(kind==='book')many(9,i=>block(0,.56+.19*i,.215,2.45-.25*cos(i/5),.028,.04,bronze))
    else {block(0,.84,.22,2.9,.04,.03,bronze);cones(0,.38,.28,.31)}
    const tick=block(0,1.21,.25,.058,1.86,.049,red)
    moves.push(t=>tick.position.x=2.8*(t*3%1)-1.4);break
   }
   case 'weight':case 'coin':{
    if(kind==='coin'){
     block(0,.69,0,1.83,.93,1.33,wood);block(0,1.18,0,1.32,.049,.2,soot)
     const coin=cyl(0,2,0,.49,.11,brass,'z');ring(coin,.41,.027,.064,rim)
     moves.push(t=>coin.position.y=2.51-1.87*(t*3%1))
    }else{
     post(-.96,3);cyl(-.26,2.97,0,.073,1.58,brass,'x')
     const w=cyl(.33,1.88,0,.38,.83,brass),line=block(.33,2.72,0,.044,1,.044,iron)
     moves.push(t=>{w.position.y=2.32-1.52*t;line.position.y=(2.97+w.position.y)/2;line.scale.y=2.97-w.position.y})
    }
    break
   }
   case 'meter':case 'filters':case 'code':{
    block(0,1.39,0,3.39,2.28,1.22,wood)
    if(kind==='meter')dial(0,1.39,.67,.96)
    else many(kind==='filters'?3:6,i=>{
     const bar=block((i-(kind==='filters'?1:2.5))*(kind==='filters'?.84:.46),1.22,.72,kind==='filters'?.54:.23,1,.15,[rim,tin,red][i%3])
     moves.push(t=>{bar.scale.y=.17+(kind==='code'?Number(sin(t*4+i*.36)>0):.85+.68*cos(t*(i+2)))*1.29;bar.position.y=.41+.5*bar.scale.y})
    })
    break
   }
   case 'lamp':case 'valve':case 'amp':case 'battery':{
    if(kind==='lamp')tube(0,.25,0,2.59)
    else if(kind==='battery')for(const s of [-1,1]){
      cyl(s*.52,1.05,0,.47,1.63,iron);cyl(s*.52,1.89,0,.44,.087,brass);cyl(s*.52,2,0,.13,.19,tin)
    }
    else{
     block(0,.49,0,3.38,.55,2.09,iron)
     tube(-1,.77,0);tube(0,.77,0,1.47);tube(1,.77,0)
     dial(0,.51,1.04,.35)
     for(const x of [-1.21,1.21])cyl(x,.49,1,.18,.32,brass,'z')
    }
    break
   }
   case 'aerial':case 'theremin':{
    if(kind==='aerial'){
     for(const a of [-.71,.71])wire(root,[[a,.2,0],[0,3.44,0]],iron,.07)
     for(let i=0;i<6;i++)wire(root,[[-.6+i*.083,.66+.44*i,0],[.53-i*.083,1.06+.44*i,0]],brass)
     ball(root,0,3.44,0,.13,red)
    }else{
     block(0,.93,0,2.61,1.42,1.6,wood);cyl(1.04,2.57,0,.043,1.99,tin)
     for(const i of [-1,0,1])cyl(i*.74,.94,.84,.19,.23,brass,'z')
     wire(root,[[-1.26,1.24,-.5],[-2,1.24,-.56],[-2,1.24,.56],[-1.26,1.24,.5]],tin,.058)
    }
    const arcs=many(3,()=>{const o=group(root,kind==='aerial'?0:1.03,2.94,0);ring(o,1,.032,0,red);return o})
    moves.push(t=>arcs.forEach((g,i)=>g.scale.setScalar(.14+((t*3+i/3)%1)*1.17)));break
   }
   case 'radio':case 'speaker':case 'array':case 'stereo':{
    const count=kind==='array'?3:kind==='stereo'?2:1
    for(let i=0;i<count;i++){
     const x=(i-(count-1)/2)*3.52/count
     block(x,1.47,0,3.13/count,2.48,1.59,wood)
     block(x,1.47,.81,2.94/count,2.27,.05,iron)
     if(kind==='radio'){dial(0,1.78,.86,.69);for(const a of [-1,1])cyl(a,.79,.92,.218,.22,brass,'z')}
     else {cones(x,count===1?1.47:1.06,.89,count===1?1:.97/count*1.51);if(count>1)cones(x,2.12,.89,.31)}
    }
    break
   }
   case 'telephone':{
    post(0,2.62);cyl(0,.42,0,.99,.36,iron)
    const cup=cyl(0,2.5,.29,.63,.58,brass,'z')
    solid(cup,.44,.044,.33,soot)
    wire(root,[[0,1.9,0],[.95,1.9,0],[1.02,1.57,0]],bronze,.076)
    cyl(1,1.14,0,.32,.91,iron);break
   }
   case 'keys':case 'pipes':{
    many(11,i=>{
     const x=(i-5)*.278
     cyl(x,1.67-.071*i,-.56,.123,2.82-.142*i,brass)
     const key=block(x,.54,.45,.253,.14,1.19,paper)
     if(i%4!==0)block(x+.139,.71,.17,.152,.14,.68,iron)
     moves.push(t=>key.position.y=.53-.123*Number(Math.floor(22*t)%11===i))
    });break
   }
   case 'crystal':{
    post(-1,2.42);cyl(0,.46,0,.82,.39,brass)
    mesh(root,new T.DodecahedronGeometry(.63),iron,0,.95,0)
    wire(root,[[-1,2.38,0],[.36,2.26,0],[.18,1.39,0]],copper,.058)
    cyl(-1,2.55,0,.18,.28,soot);dial(1.11,.81,0,.53);break
   }
   case 'guitar':{
    const g=group(root,0,1.44);g.rotation.z=.51
    drum(g,-1,0,0,.94,.41,tin,'z');box(g,.53,0,0,3.17,.57,.22,wood)
    box(g,-1.15,0,.32,.25,1.01,.19,iron)
    for(let j=0;j<6;j++){
     const s=box(g,.29,(j-2.5)*.068,.49,3.59,.021,.023,brass)
     moves.push((t,a)=>s.position.z=.49+.049*a)
    }
    break
   }
   default:throw Error('Unknown system component '+kind)
  }
  return {root,update(t,level){for(const move of moves)move(t,sin(t*7)*level,level)}}
 }
 return {unit,wire,drum}
}
