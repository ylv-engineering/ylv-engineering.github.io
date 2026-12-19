import {assemblyView,systemKey} from './assembly.js'
import * as T from './vendor/three-160.min.js'

const localize=window.historyLabel || (text => text)
const host=document.getElementById('mechanism')
const get=s=>host.querySelector(s)
const canvas=get('.stage3 canvas'), panel=get('.cros-view')
const stage=get('.stage3'), flat=get('.demo-drawings')
const V=(...a)=>new T.Vector3(...a), tau=2*Math.PI
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b))
const smooth=x=>T.MathUtils.smoothstep(x,0,1)

export function display(create){
  if(!host?.frame3D)return
  systemKey(host)
  try{mountViewer(create)}catch(error){fallback();console.warn('Using the flat drawings.',error)}
}
function mountViewer(create){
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

  const api={host,T,V,tau,scene,group,mesh,finish,solid,ring,box,ball,shaft,ground,
    brass,rim,bronze,iron,wood,soot,tin,floor,red,clear,smooth,clamp}
  const covers=[]
  api.cover=(part,name='Housing')=>{
    part.visible=false
    covers.push({part,name})
    return part
  }
  const mechanism=group(scene)
  const model=create({...api,scene:mechanism})
  const assembly=assemblyView(api)
  let overview=true
  const switcher=document.createElement('div')
  switcher.className='system-switch'
  switcher.setAttribute('role','group')
  switcher.setAttribute('aria-label','Model scope')
  switcher.innerHTML='<button type="button" data-mode="system">Full system</button><button type="button" data-mode="detail">Mechanism</button>'
  panel.prepend(switcher)
  // Keep the section in the instrument's coordinates as the camera orbits.
  const section=document.createElement('div')
  section.className='section-tools'
  section.innerHTML='<button type="button" aria-pressed="false">Cutaway</button><label hidden>Depth <input type="range" min="-100" max="100" step="1" value="0" aria-label="Section depth"></label><output hidden></output>'
  const slice=section.querySelector('button'),depth=section.querySelector('input'),position=section.querySelector('output')
  const plane=new T.Plane(V(0,0,-1),0)
  const bounds=new T.Box3().setFromObject(mechanism)
  const spanZ=Math.max(.6,Math.min(4,Math.max(Math.abs(bounds.min.z),Math.abs(bounds.max.z))))
  function cut(on){
   slice.setAttribute('aria-pressed',String(on))
   depth.parentNode.hidden=position.hidden=!on
   plane.constant=spanZ*Number(depth.value)/100
   position.textContent=depth.value==='0'?'Centre':Math.abs(+depth.value)+'% '+localize(+depth.value<0?'back':'front')
   renderer.clippingPlanes=on?[plane]:[]
  }
  slice.onclick=()=>{cut(slice.getAttribute('aria-pressed')!=='true');refresh()}
  depth.oninput=()=>{cut(true);refresh()}
  for(const {part,name} of covers){
   const b=document.createElement('button')
   b.type='button';b.setAttribute('aria-pressed','false')
   b.textContent=localize('Fit')+' '+localize(name)
   b.onclick=()=>{
    part.visible=!part.visible
    b.setAttribute('aria-pressed',String(part.visible))
    b.textContent=localize(part.visible?'Remove':'Fit')+' '+localize(name)
    refresh()
   }
   section.prepend(b)
  }
  panel.querySelector('.view-tools').after(section)
  const views=[...panel.querySelectorAll('.view-tools button')]
  const flatIndex=views.length-1
  const tags=Array.from({length:model.labelCount||3},()=>{
    const label=document.createElement('span')
    get('.labels3').append(label)
    const path=document.createElementNS('http://www.w3.org/2000/svg','path')
    get('.leaders').append(path)
    return {label,path}
  })
  let view=0, az=-.42, el=.59, zoom=1, width=0, height=0
  function labelAt(i,text,xyz,x,y){
    const {label,path}=tags[i]
    const behind=xyz&&renderer.clippingPlanes.length&&plane.distanceToPoint(xyz)<-.025
    const v=behind?null:xyz?.project(camera)
    const visible=v&&Math.abs(v.x)<.98&&Math.abs(v.y)<.98&&zoom<=1.3
    label.hidden=!visible
    path.style.display=visible?'':'none'
    if(!visible)return
    const shown=localize(text)
    if(label.textContent!==shown)label.textContent=shown
    label.style.left=100*x+'%'
    label.style.top=100*y+'%'
    const dx=width*(v.x+1)*.5,dy=height*(1-v.y)*.5
    if(overview&&(text==='Voice'||text==='Listener'))path.style.display='none'
    path.setAttribute('d',`M${width*x},${height*y}L${dx},${dy}h.1`)
  }

  function render(frame){
    if(view===flatIndex||!width)return
    const aspect=width/height, compact=aspect<1.23
    ground.visible=true
    const detail=model.update(frame,view,aspect,compact)
    assembly.root.visible=overview
    const {target,span,cue,labels}=overview?assembly.update(frame,aspect,detail):detail
    if(overview)ground.visible=aspect>=1.45
    const caption=localize(cue)
    if(get('.cros-cue').textContent!==caption)get('.cros-cue').textContent=caption
    const half=span/(2*zoom)
    Object.assign(camera,{left:-half*aspect,right:half*aspect,top:half,bottom:-half})
    camera.position.set(Math.sin(az)*Math.cos(el),Math.sin(el),Math.cos(az)*Math.cos(el))
    camera.position.multiplyScalar(20).add(target)
    camera.lookAt(target)
    camera.updateProjectionMatrix()
    renderer.render(scene,camera)
    if(overview)for(let i=2;i<tags.length;i++)labelAt(i,'',null)
    labels(labelAt)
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
    if(index!==0)overview=false
    switcher.querySelectorAll('button').forEach((button,i)=>button.setAttribute('aria-pressed',String(overview===(i===0))))
    get('.view-tools').hidden=overview
    section.hidden=overview||index===flatIndex
    if(section.hidden){
     cut(false)
     for(const b of section.querySelectorAll('button[aria-pressed=true]'))b.click()
    }
    stage.classList.toggle('system-view',overview)
    view=index
    zoom=1
    const orientation=overview?[.105,.29]:model.angles[view]||[0,0]
    az=orientation[0]
    el=orientation[1]
    views.forEach((button,i)=>button.setAttribute('aria-pressed',i===view))
    stage.hidden=view===flatIndex
    flat.hidden=view!==flatIndex
    if(view===flatIndex)host.dispatchEvent(new Event("flatview"))
    get('.cros-cue').hidden=view===flatIndex
    resize()
  }
  switcher.querySelectorAll('button').forEach((button,i)=>button.onclick=()=>{
    overview=i===0
    preset(0)
  })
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
