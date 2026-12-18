// Original sectional model. +X points forward, +Y up. Both sides of
// the head are modelled so the view can be turned through a full circle.
export function portrait(api,parent,speaking){
 const {T,mesh,group,finish,ball,V}=api
 const pi=Math.PI,tau=2*pi,{sin,cos,abs,exp}=Math
 const g=group(parent,speaking?-.23:.12,0)
 g.scale.x=speaking?1:-1
 const porcelain=finish(0xd8c3a2,16,0x242122),hair=finish(0x473733,24,0x383432),
 strand=finish(0x605049,18,0x282525),shade=finish(0x43312c,9),lip=finish(0xa98164,12),
 coat=finish(speaking?0x294e59:0x574038,18),trim=finish(0xc69a58,32),
 ear=speaking?porcelain:finish(0xe7b36d,23),hollow=finish(0x995e42,16)
 const ell=(p,x,y,z,a,b,c,m)=>{
  const v=ball(p,x,y,z,1,m);v.scale.set(a,b,c);return v
 }
 function line(p,pts,m,r){
  const path=new T.CatmullRomCurve3(pts.map(q=>V(...q)))
  return mesh(p,new T.TubeGeometry(path,32,r,8,false),m)
 }
 // Cross sections give rear and front extent and half breadth. Smooth
 // the contour while keeping the bridge and tip narrow in the frontal view.
 function loft(rows,m,shape){
  const curve=[1,2,3].map(i=>new T.CatmullRomCurve3(rows.map(r=>V(r[0],r[i],0)),false,'catmullrom',.4))
  const pos=[],idx=[],cols=64
  for(let j=0;j<=4*(rows.length-1);j++){
   const u=j/(4*(rows.length-1)),[b,f,w]=curve.map(c=>c.getPoint(u))
   for(let i=0;i<cols;i++){
    const a=i*tau/cols,z=w.y*sin(a),x=(b.y+f.y+(f.y-b.y)*cos(a))/2
    pos.push(...(shape?shape(x,b.x,z,a):[x,b.x,z]))
    const n=j*cols+i,k=j*cols+(i+1)%cols
    if(j)idx.push(n-cols,n,k,k,k-cols,n-cols)
   }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setIndex(idx);geo.computeVertexNormals()
  return mesh(g,geo,m)
 }
 loft([[.03,-1.18,.72,1.35],[.18,-1.19,.73,1.36],[.36,-1.12,.62,1.24],[.53,-.98,.48,.75],[.71,-.9,.39,.61],[.77,-.9,.39,.6],[.78,-.29,-.28,.001]],coat)
 loft([[.03,-1.18,.72,1.36],[.085,-1.2,.74,1.37],[.12,-1.19,.73,1.36]],trim)
 loft([[.65,-.86,.35,.53],[.81,-.83,.32,.53],[1.08,-.79,.26,.49],[1.38,-.86,.26,.56],[1.95,-.98,.21,.6]],porcelain)
 loft([[.71,-.91,.395,.609],[.77,-.91,.395,.609]],trim)
 const bell=(z,c,w)=>exp(-((z-c)**2)/(w*w))
 const face=loft([[1.01,.42,.44,.01],[1.045,.13,.68,.28],[1.14,-.25,.81,.44],
  [1.3,-.64,.823,.56],[1.39,-.83,.795,.61],[1.52,-1,.832,.68],
  [1.66,-1.13,.847,.74],[1.86,-1.23,.842,.8],[2.11,-1.28,.83,.83],
  [2.25,-1.29,.811,.84],[2.43,-1.27,.865,.85],[2.64,-1.21,.84,.81],
  [2.88,-1.13,.77,.756],[3.12,-.96,.6,.63],[3.31,-.67,.35,.43],[3.405,-.18,-.16,.01]],porcelain,
  (x,y,z,a)=>{
   const d=abs(z),front=Math.max(0,cos(a))
   x+=front*(.126*bell(d,.42,.28)*bell(y,2,.22)-.11*bell(d,.326,.172)*bell(y,2.232,.106)
    +.061*bell(d,.32,.25)*bell(y,2.39,.074)+.093*bell(d,0,.18)*bell(y,1.29,.12)
    +.105*bell(d,0,.154)*bell(y,2.06,.245))
   return [x,y,z]
  })
 loft([[1.79,.81,.88,.04],[1.84,.76,1.09,.128],[1.91,.73,1.173,.145],[1.986,.72,1.15,.135],[2.226,.72,.965,.11],[2.43,.76,.895,.08]],porcelain)
 const jaw=group(g)
 ell(g,.838,1.582,0,.084,.058,.254,shade)
 ell(g,.843,1.645,0,.115,.048,.252,lip)
 ell(jaw,.837,1.534,0,.112,.054,.235,lip)
 for(const s of [-1,1]){
  ell(g,.911,1.87,.138*s,.106,.078,.092,porcelain)
  ell(g,.952,1.815,.147*s,.054,.019,.042,shade)
  line(g,[[.8,2.211,.19*s],[.735,2.232,.335*s],[.647,2.222,.462*s],[.61,2.245,.512*s]],shade,.018)
  line(g,[[.875,2.397,.14*s],[.846,2.446,.292*s],[.784,2.437,.434*s],[.683,2.388,.55*s]],hair,.031)
  // The pinna sits just behind the hinge of the jaw.
  const p=group(g,-.42,1.995,.787*s)
  p.scale.set(1,1,s)
  ell(p,0,0,0,.205,.34,.12,ear)
  ell(p,.015,.012,.108,.123,.225,.036,hollow)
  line(p,[[.118,.029,.119],[.177,.18,.083],[.106,.32,.089],[-.076,.35,.097],[-.211,.23,.098],[-.202,.04,.116],[-.097,-.17,.106],[-.045,-.26,.089]],ear,.049)
  line(p,[[-.086,.206,.147],[.032,.155,.154],[-.072,.012,.159],[-.04,-.12,.143],[.039,-.185,.123]],ear,.033)
  ell(p,.074,-.03,.144,.048,.079,.028,shade)
  ell(p,.149,-.068,.159,.058,.071,.047,ear)
  ell(p,.04,-.234,.076,.111,.109,.07,ear)
 }
 // Swept hair follows the temple and clears both ears.
 loft([[1.28,-.86,-.81,.06],[1.49,-1.12,-.69,.42],[1.96,-1.345,-.55,.72],[2.33,-1.355,-.205,.863],
 [2.65,-1.32,.227,.908],[2.88,-1.25,.785,.878],[3.1,-1.12,.87,.795],[3.34,-.918,.69,.63],[3.52,-.45,.37,.39],[3.568,-.033,-.031,.01]],hair)
 for(const s of [-1,1]){
  for(let j=0;j<5;j++){
   const d=j*.066
   line(g,[[.55-.087*j,3.2+d,.575*s],[.104-.088*j,2.97+d,.854*s],[-.47,2.75+d,.902*s],[-.94,2.5+d,.764*s],[-1.21,2.22+d,.512*s]],strand,.014)
  }
 }
 const verts=face.geometry.attributes.position,rest=verts.array.slice()
 return {root:parent,anchor:()=>g.localToWorld(V(speaking?.948:-.385,speaking?1.58:2,.916*(speaking?0:1))),
  update(t,level){
   if(!speaking)return
   const gap=level*.076*(.5+.5*sin(t*9*tau))*(.7+.3*cos(t*4*tau))
   jaw.position.y=-gap
   for(let i=0;i<verts.count;i++){
    const x=rest[3*i],y=rest[3*i+1]
    verts.setY(i,y-gap*Math.max(0,Math.min(1,(1.606-y)*10))*Math.max(0,(x+.52)/1.44))
   }
   verts.needsUpdate=true
  }}
}
