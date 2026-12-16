// Interactive interpretation of the disc in Cros's 1877 letter.
// The two surfaces use one polar curve. A positive y is above the disc.
import * as T from './vendor/three-160.min.js'

const host=document.getElementById('mechanism')
const get=s=>host.querySelector(s)
const canvas=get('.stage3 canvas'), panel=get('.cros-view')
const stage=get('.stage3'), flat=get('.demo-drawings')
const V=(...a)=>new T.Vector3(...a), tau=2*Math.PI
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b))
const smooth=x=>T.MathUtils.smoothstep(x,0,1)
const stroke=u=>.141*Math.sin(16*tau*u)
const feed=u=>3-2*u
const radius=u=>feed(u)+stroke(u)
const turns=3, slices=512, count=turns*slices

function mount(){
  const settings={antialias:true,alpha:true}
  const context=canvas.getContext('webgl2',settings)||canvas.getContext('webgl',settings)
  if(!context)return fallback()
  const renderer=new T.WebGLRenderer({canvas,context,...settings})
  renderer.setPixelRatio(Math.min(2,window.devicePixelRatio||1))
  renderer.shadowMap.enabled=true
  renderer.shadowMap.type=T.PCFSoftShadowMap
  const scene=new T.Scene()
  const camera=new T.OrthographicCamera(-6,6,3,-3,.1,80)
  const group=(parent,x=0,y=0,z=0)=>{
    const obj=new T.Group()
    parent.add(obj)
    obj.position.set(x,y,z)
    return obj
  }
  function mesh(parent,geo,mat,x=0,y=0,z=0,shadow=true){
    const obj=new T.Mesh(geo,mat)
    parent.add(obj)
    obj.position.set(x,y,z)
    obj.receiveShadow=true
    obj.castShadow=shadow
    return obj
  }
  const finish=(color,shine=32,specular=0x43423e)=>new T.MeshPhongMaterial({color,shininess:shine,specular,side:T.DoubleSide})
  const brass=finish(0xc1904a,43,0xffe4ae), rim=finish(0xe7b66b,60,0xffedbf)
  const bronze=finish(0x78502e,36,0xd2a468), iron=finish(0x363b3a,33)
  const wood=finish(0x633622,16,0x38291c), soot=finish(0x202323,11,0x111312)
  const tin=finish(0xb3b4b1,30), floor=finish(0x171412,10,0x292724)
  const red=finish(0xd13220,44), clear=new T.MeshBasicMaterial({color:0xffe2a2,side:T.DoubleSide})
  const solid=(parent,r,h,y,m,rb=r,n=96)=>mesh(parent,new T.CylinderGeometry(r,rb,h,n),m,0,y,0)
  const ring=(parent,r,t,y,m)=> {
    const obj=mesh(parent,new T.TorusGeometry(r,t,12,120),m,0,y)
    obj.rotation.x=Math.PI/2
    return obj
  }
  const box=(parent,x,y,z,w,h,d,m)=>mesh(parent,new T.BoxGeometry(w,h,d),m,x,y,z)
  const ball=(parent,x,y,z,r,m)=>mesh(parent,new T.SphereGeometry(r,24,16),m,x,y,z)
  function shaft(parent,x,y,length,r,m){
    const rod=solid(parent,r,length,y,m,r,32)
    rod.position.x=x
    rod.rotation.z=Math.PI/2
    return rod
  }
  const sun=new T.DirectionalLight(0xfff2dc,1.78)
  sun.position.set(-4,9,5)
  sun.castShadow=true
  Object.assign(sun.shadow.camera,{left:-8,right:8,top:6,bottom:-6,near:.2,far:24})
  sun.shadow.mapSize.set(1536,1536)
  sun.shadow.bias=-.00025
  sun.shadow.normalBias=.008
  scene.add(sun,new T.HemisphereLight(0xfffdf6,0xdac5af,1.42))
  const back=new T.DirectionalLight(0xdce7f6,1.16)
  back.position.set(3,5,-5)
  scene.add(back)
  const ground=mesh(scene,new T.PlaneGeometry(50,50),new T.ShadowMaterial({opacity:.14}),0,-.84,0,false)
  ground.rotation.x=-Math.PI/2
  // The drum translates while the membrane's rim stays in place.
  const carriage=group(scene), spindle=group(carriage)
  solid(carriage,3.23,.12,-.77,iron,3.29)
  solid(carriage,3.26,.27,-.58,wood)
  ring(carriage,3.24,.022,-.66,brass)
  solid(spindle,3.32,.115,-.405,brass,3.28)
  solid(spindle,3.29,.23,-.245,iron)
  ring(spindle,3.28,.023,-.2,rim)
  solid(spindle,3.3,.03,-.143,brass)
  mesh(spindle,new T.CylinderGeometry(3.3,3.3,.105,128,1,true),brass,0,-.083)
  mesh(spindle,new T.RingGeometry(3.222,3.3,128),brass,0,-.028).rotation.x=-Math.PI/2
  ring(spindle,3.265,.028,-.035,rim)
  const tickGeo=new T.BoxGeometry(.019,.011,.05)
  const ticks=new T.InstancedMesh(tickGeo,brass,96)
  for(let i=0;i<96;i++){
    const a=tau*i/96, m=new T.Matrix4().makeRotationY(a)
    m.setPosition(3.256*Math.sin(a),-.003,3.256*Math.cos(a))
    ticks.setMatrixAt(i,m)
  }
  spindle.add(ticks)
  const face=group(spindle)
  solid(face,3.225,.045,-.023,soot)
  solid(spindle,.43,.08,.04,bronze)
  solid(spindle,.355,.07,.113,brass,.405)
  solid(spindle,.145,.19,.205,iron)
  solid(spindle,.13,.035,.31,rim)
  box(spindle,0,.331,0,.18,.008,.028,iron)
  // A fine line of soot is cleared progressively by the point.
  const pos=(u,offset,y)=>{
    const a=tau*turns*u, r=radius(u)+offset
    return [r*Math.cos(a),y,r*Math.sin(a)]
  }
  function surface(parent,rows,mat){
    const geo=new T.BufferGeometry(),verts=[],indices=[]
    rows.forEach(([a,b],i)=>{
      verts.push(...a,...b)
      if(i) {
        const j=2*i
        indices.push(j-2,j-1,j, j,j-1,j+1)
      }
    })
    geo.setAttribute('position',new T.Float32BufferAttribute(verts,3))
    geo.setIndex(indices)
    geo.computeVertexNormals()
    const obj=mesh(parent,geo,mat,0,0,0,false)
    return obj.geometry
  }
  const trace=surface(face,Array.from({length:count+1},(_,i)=>[pos(i/count,-.025,.004),pos(i/count,.025,.004)]),clear)
  // The metal surface has two real sloped walls and a narrow, recessed floor.
  // Each radial section joins successive turns with a flat land.
  const plate=group(spindle)
  const sections=[]
  for(let j=0;j<=slices;j++){
    const a=tau*j/slices
    const pt=(r,y)=>[r*Math.cos(a),y,r*Math.sin(a)]
    const row=[pt(3.23,0)]
    for(let k=0;k<turns;k++){
      const u=(j/slices+k)/turns, r=radius(u)
      const fade=smooth(Math.min(u,1-u)*240)
      row.push(pt(r+.094,0),pt(r+.02,-.108*fade),pt(r-.02,-.108*fade),pt(r-.094,0))
    }
    row.push(pt(.36,0))
    sections.push(row)
  }
  const flanks=[tin,finish(0x8a8070),floor,finish(0x4a4035)]
  for(let i=0;i<4*turns+1;i++)surface(plate,sections.map(row=>[row[i],row[i+1]]),flanks[i%4])
  // A vertical clamped membrane gives a horizontal displacement at its centre.
  const head=group(scene), centre=1.64, housing=group(head,1.42,centre)
  housing.rotation.z=-Math.PI/2
  ring(housing,1.035,.105,0,brass)
  ring(housing,1.01,.039,-.087,rim)
  ring(housing,1.01,.039,.087,bronze)
  for(let j=0;j<12;j++){
    const a=tau*j/12
    ball(housing,1.048*Math.cos(a),-.094,1.048*Math.sin(a),.043,iron)
  }
  const membraneGeo=new T.RingGeometry(.001,.986,80,15)
  const membrane=mesh(housing,membraneGeo,finish(0xc59554,15,0x9a784e))
  membrane.rotation.x=-Math.PI/2
  const points=membraneGeo.getAttribute('position')
  const shape=Array.from({length:points.count},(_,i)=>Math.max(0,1-(points.getX(i)**2+points.getY(i)**2)/(.986**2)))
  const link=group(head)
  shaft(link,.71,centre,1.42,.047,brass)
  shaft(link,1.405,centre,.15,.17,bronze)
  shaft(link,1.32,centre,.06,.126,rim)
  ball(link,0,centre,0,.113,brass)
  solid(link,.061,.99,1.115,iron,.052,32)
  solid(link,.109,.24,.641,brass,.084,32)
  solid(link,.084,.09,.52,bronze,.084,32)
  solid(link,.071,.34,.31,rim,.04,32)
  const point=group(link)
  solid(point,.055,.16,.081,red,.012,32)
  const mount=group(scene,1.42,0,-3.16)
  solid(mount,.24,.12,-.77,iron,.28)
  solid(mount,.155,.29,-.575,bronze,.218)
  solid(mount,.082,2.13,.62,brass)
  solid(mount,.13,.17,1.64,bronze)
  box(mount,0,1.64,1.06,.12,.13,2.12,brass)
  const pulses=Array.from({length:3},()=>{
    const mat=new T.MeshBasicMaterial({color:0xb13020,transparent:true,depthWrite:false})
    const arc=mesh(head,new T.TorusGeometry(1,.018,8,60),mat,0,centre,0,false)
    arc.rotation.y=Math.PI/2
    return arc
  })
  // Independent of the stylus, this fixed guide makes the lateral stroke visible.
  const guide=group(scene)
  for(const sign of [-1,1]){
    const arrow=new T.ArrowHelper(V(sign,0,0),V(sign*.21,.29,0),.28,0xbe3524,.085,.075)
    guide.add(arrow)
  }
  const arrows=group(scene)
  for(const x of [-1.85,-.8,.25]){
    const a=new T.ArrowHelper(V(0,-1,0),V(x,1.1,1.5),.9,0xb43021,.18,.14)
    arrows.add(a)
  }

  const views=[...panel.querySelectorAll('.view-tools button')]
  const cues=[
    'Sound moves the diaphragm  →  The point draws a line',
    'A fragile line in soot  →  The same curve in hard metal',
    'The groove steers the point  →  The diaphragm moves air'
  ]
  const tags=Array.from({length:3},()=>{
    const label=document.createElement('span')
    get('.labels3').append(label)
    const path=document.createElementNS('http://www.w3.org/2000/svg','path')
    get('.leaders').append(path)
    return {label,path}
  })
  let previousDetail=false, view=0, az=-.42, el=.59, zoom=1, width=0, height=0, current=-1
  function labelAt(i,text,xyz,x,y){
    const {label,path}=tags[i]
    const v=xyz?.project(camera)
    const visible=v&&Math.abs(v.x)<.98&&Math.abs(v.y)<.98&&zoom<=1.3
    label.hidden=!visible
    path.style.display=visible?'':'none'
    if(!visible)return
    if(label.textContent!==text)label.textContent=text
    label.style.left=100*x+'%'
    label.style.top=100*y+'%'
    const dx=width*(v.x+1)*.5,dy=height*(1-v.y)*.5
    path.setAttribute('d',`M${width*x},${height*y}L${dx},${dy}h.1`)
  }
  function render({u,phase,transfer}){
    if(view===3||!width)return
    const copy=phase===1, read=phase===2, near=view===1, top=view===2
    const lift=copy?smooth(Math.min(transfer,1-transfer)*7):0
    const rise=copy?1.78*smooth(transfer*4)*(1-smooth((transfer-.76)*5)):0
    const sideways=copy?0:stroke(u)
    guide.visible=near&&!copy
    if(current!==phase||near!==previousDetail){
      get('.cros-cue').textContent=near&&!copy?
        (read?'Watch the walls guide the point sideways. Its height stays constant.':'Watch the red point sweep sideways as the soot passes underneath.'):cues[phase]
      previousDetail=near
      current=phase
    }
    const offset=-feed(u)
    carriage.position.x=offset
    spindle.rotation.y=copy?0:tau*turns*u
    face.visible=!read&&(!copy||transfer<.96)
    face.position.y=rise+(copy ? .008 : 0)
    plate.visible=read||copy
    trace.setDrawRange(0,6*Math.round(count*(phase===0?u:1)))
    arrows.visible=copy&&rise>1.3
    arrows.position.x=offset+.8
    arrows.position.z=.8
    arrows.position.y=.13*Math.cos(transfer*tau*3)
    mount.visible=head.visible=lift<.99
    head.position.y=2.5*lift
    link.position.x=sideways
    point.scale.y=read?1.64:1
    point.position.y=read?-.102:0
    for(let i=0;i<shape.length;i++)points.setZ(i,shape[i]*sideways)
    points.needsUpdate=true
    membraneGeo.computeVertexNormals()
    pulses.forEach((arc,i)=>{
      const f=(i+16*u%1)/3
      arc.visible=!copy
      arc.position.x=1.65+(read?f:1-f)*1.32
      arc.scale.setScalar(.32+.72*(read?f:1-f))
      arc.material.opacity=.87*Math.sin(Math.PI*f)
    })
    const aspect=width/height, compact=aspect<1.23
    const target=near&&!copy?V(0,.33,0):copy?V(offset,.64,0):V(-1.46,.62,0)
    const span=near&&!copy?Math.max(2.15,3.45/aspect):
      copy?Math.max(6.9,8.8/aspect):Math.max(top?8.18:7.25,11.05/aspect)
    const half=span/(2*zoom)
    Object.assign(camera,{left:-half*aspect,right:half*aspect,top:half,bottom:-half})
    camera.position.set(Math.sin(az)*Math.cos(el),Math.sin(el),Math.cos(az)*Math.cos(el))
    camera.position.multiplyScalar(20).add(target)
    camera.lookAt(target)
    camera.updateProjectionMatrix()
    renderer.render(scene,camera)
    const upper=compact ? .11 : .105, lower=compact ? .83 : .87
    if(copy){
      labelAt(0,'Soot trace',face.visible?V(offset-1.6,rise,.1):null,.2,upper)
      labelAt(1,'Metal groove',V(offset+.9,-.04,2.18),.72,lower)
      labelAt(2,'',null)
    }else if(near){
      labelAt(0,read?'Follower':'Point',V(sideways,.11,0),.25,upper)
      labelAt(1,read?'Groove wall':'Soot',V(sideways-.077,-.02,.02),.28,lower)
      labelAt(2,'',null)
    }else{
      labelAt(0,'Diaphragm',V(1.42+sideways,centre+.47,.32),compact ? .8 : .78,upper)
      labelAt(1,read?'Follower':'Point',V(sideways,.085,0),.65,lower)
      labelAt(2,read?'Grooved disc':'Soot layer',V(offset-1.4,.01,.5),compact ? .18 : .2,upper)
    }
  }
  const refresh=()=>render(host.frame3D)
  function resize(){
    if(!stage.clientWidth)return
    width=stage.clientWidth
    height=stage.clientHeight
    renderer.setSize(width,height,false)
    refresh()
  }
  function preset(index){
    view=index
    zoom=1
    az=[-.42,-.33,0,0][view]
    el=[.59,.48,1.553,0][view]
    views.forEach((button,i)=>button.setAttribute('aria-pressed',i===view))
    stage.hidden=view===3
    flat.hidden=view!==3
    if(view===3)host.dispatchEvent(new Event("flatview"))
    get('.cros-cue').hidden=view===3
    resize()
  }
  views.forEach((button,i)=>button.onclick=()=>preset(i))
  function adjust(yaw,pitch,scale=1){
    az+=yaw
    el=clamp(el+pitch,.1,1.558)
    zoom=clamp(zoom*scale,.68,3.6)
    refresh()
  }
  const [plus,minus,home]=panel.querySelectorAll('.orbit-tools button')
  plus.onclick=()=>adjust(0,0,1.23)
  minus.onclick=()=>adjust(0,0,1/1.23)
  home.onclick=()=>preset(view)
  let drag
  canvas.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0)return
    canvas.setPointerCapture(e.pointerId)
    drag=[e.clientX,e.clientY]
  }
  canvas.onpointermove=e=>{
    if(!drag||!canvas.hasPointerCapture(e.pointerId))return
    adjust((drag[0]-e.clientX)*.01,(e.clientY-drag[1])*.009)
    drag=[e.clientX,e.clientY]
  }
  canvas.onlostpointercapture=()=>{drag=null}
  canvas.onkeydown=e=>{
    const keys={ArrowLeft:[-.14,0],ArrowRight:[.14,0],ArrowUp:[0,.12],ArrowDown:[0,-.12],'+':[0,0,1.23],'=':[0,0,1.23],'-':[0,0,1/1.23]}
    if(e.key==='Home')preset(view)
    else if(Object.hasOwn(keys,e.key))adjust(...keys[e.key])
    else return
    e.preventDefault()
  }
  const observer=new ResizeObserver(resize)
  observer.observe(stage)
  canvas.addEventListener('webglcontextlost',()=>{
    observer.disconnect()
    fallback()
  })
  host.render3D=render
  panel.hidden=false
  preset(0)
}
function fallback(){
  host.render3D=null
  panel.hidden=true
  flat.hidden=false
  host.dispatchEvent(new Event("flatview"))
}
if(host?.frame3D){
  try{mount()}catch(error){fallback();console.warn('Using the flat drawings.',error)}
}
