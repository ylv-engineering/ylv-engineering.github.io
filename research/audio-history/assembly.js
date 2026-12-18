import {systems} from './systems.js'
import {library} from './parts.js'

// End units, transfer indicators and the working mechanism share one camera,
// playback clock and material library. Moving markers indicate direction,
// not propagation speed. The central mechanism owns its own local axes.
export function assemblyView(api){
 const {host,group,scene,mesh,T,V,finish,ball}=api
 const spec=systems[host.dataset.model]
 const {unit}=library(api)
 const root=group(scene),left=unit(root,spec.left),right=unit(root,spec.right)
 const sides=[left,right],colors=[finish(0x23647a),finish(0xb33b23)]
 const paths=sides.map((_,i)=>{
   const g=group(root)
   const arrow=mesh(g,new T.ConeGeometry(.18,.44,16),colors[i])
   arrow.rotation.z=-Math.PI/2
   const flow=ball(g,0,0,0,.125,colors[i])
   const bar=mesh(g,new T.BoxGeometry(1,.039,.039),colors[i])
   return {g,bar,flow,arrow}
 })
 let lastLayout
 function layout(small){
   if(lastLayout===small)return
   lastLayout=small
   sides.forEach(({root:part},i)=>{
    const s=i?1:-1
    part.position.set(s*(small?2.98:7.78),small?-.24-s*4.88:0,0)
    part.rotation.y=spec.left==='sound'&&!i?0:.27
    part.scale.setScalar(small?.85:1)
    const {g,bar,arrow}=paths[i],len=small?2.5:1.59
    g.position.set(s*(small?.17:5.16),small?1.34-s*4.04:1.43,.44)
    g.rotation.z=small?-.57:0
    bar.scale.x=len;arrow.position.x=len*.5
   })
 }
 function update(frame,aspect,detail){
   const small=aspect<1.45
   layout(small)
   const t=frame.t??([0,8,11][frame.phase]+(frame.phase===1?(frame.transfer??1-frame.u)*3:frame.u*8))/19
   const contact=frame.setting||host.querySelector('.setting select:not(#carrier)')?.value
   const muted=frame.inputOn===false||contact==='open'||contact==='fixed'
   const record=['cros','edison-paper','edison-tinfoil','smith-magnetism','exhibition-phonograph','wax-graphophone','edison-standard','mullin-demo'].includes(host.dataset.model)
   const levels=[Number(frame.inputOn!==false&&(!record||frame.phase===0)),Number(!muted&&(!record||frame.phase===2))]
   if(host.dataset.model==='dt48')levels[1]=1-.8*Math.max(0,Math.min(1,(t-.66)/.18))
   sides.forEach((part,i)=>{
    const {flow,arrow,bar}=paths[i]
    const level=levels[i]
    part.update(t-.027*i,level)
    flow.visible=!!level
    flow.scale.setScalar(.4+.66*level)
    flow.position.x=((t*9+.77*i)%1-.5)*bar.scale.x
    arrow.scale.setScalar(level?1:.64)
   })
   const cue=muted?'The output is quiet at this setting.':record&&frame.phase===1?'The recorded pattern holds the signal between passes.':detail.cue||spec.path
   return {target:V(0,1.46,0),span:small?Math.max(14.35,11.75/aspect):Math.max(7.85,21.5/aspect),cue,
    labels(mark){
     mark(0,'Input',V(small?-3:-7.8,small?6.33:1.86,0),small?.68:.134,small?.13:.15)
     mark(1,'Output',V(small?3:7.8,small?-3.92:1.86,0),small?.28:.865,small?.77:.15)
    }}
 }
 function isolate(side){
   for(const [i,part] of sides.entries()){
    part.root.visible=(side==='left'?0:1)===i
    part.root.position.set(0,0,0);part.root.rotation.y=0
   }
   paths.forEach(p=>p.g.visible=false)
 }
 return {root,update,isolate}
}

export function systemKey(host){
 const spec=systems[host.dataset.model]
 const strip=document.createElement('div')
 strip.className='system-key'
 for(const [role,item] of [['Input',spec.input],['Signal path',spec.path],['Output',spec.output]]){
  const part=document.createElement('div'),name=document.createElement('b')
  name.textContent=role;part.append(name,item);strip.append(part)
 }
 host.querySelector('.demo-heading').after(strip)
}
