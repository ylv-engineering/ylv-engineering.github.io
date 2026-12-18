import {systems} from './systems.js'
import {library} from './parts.js'

// End units, transfer indicators and the working mechanism share one camera,
// playback clock and material library. Moving markers indicate direction,
// not propagation speed. The central mechanism owns its own local axes.
export function assemblyView(api){
 const {host,group,scene,mesh,T,V,finish,ball}=api
 const spec=systems[host.dataset.model]
 const {unit}=library(api)
 const slug=host.dataset.model
 const board=['hughes-carbon','hughes-nails'].includes(slug)
 const talker=!['bell-voice','doll-prototype'].includes(slug)&&(/voice|spoken|speech|talker|dictat|narrat|announc|shout|conversation|commentary|microphone current/i.test(spec.input)||board||['volta-bench','fewkes','engraver','ader-opera','met-opera'].includes(slug))
 const hearing=['ear','phones','sound'].includes(spec.right)
 const root=group(scene),left=unit(root,talker?'mouth':spec.left),right=unit(root,hearing?'listener':spec.right)
 if(hearing&&(board||spec.right==='sound'||['carbon-button','berliner-contact','hunnings-granules','blake-transmitter','smith-magnetism','hughes-audiometer','dt48','baldwin-headset'].includes(slug)))right.root.children.at(-1).visible=false
 const pinna=['horn','speaker','array','stereo','radio','tubes','pipes'].includes(spec.right)&&unit(right.root,'listener')
 if(pinna){
   pinna.root.children.at(-1).visible=false
   pinna.root.position.set(2.09,spec.right==='horn'?2.48:.65,.36)
   pinna.root.scale.setScalar(.49)
   right.root.scale.setScalar(.85)
 }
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
    if(board&&!i){
      // Aim the mouth at the top of the sounding board, along its normal.
      part.rotation.z=-Math.PI*.29
      const k=small?.81:.61
      part.scale.setScalar(k)
      part.position.set(-1.56-1.72*k,small?5.25:3.08,.87)
      const {g,bar,arrow}=paths[0]
      g.position.set(-1.56,small?3.78:2.72,.87)
      g.rotation.z=-Math.PI/2
      bar.scale.x=small?2.98:1.26
      arrow.position.x=.5*bar.scale.x
      return
    }
    part.rotation.y=spec.left==='sound'&&!i?0:.27
    part.scale.setScalar((small?.85:1)*(i&&pinna?.85:1))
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
   const muted=frame.inputOn===false||contact==='open'||(contact==='fixed'&&slug!=='hunnings-granules')||frame.silent
   const record=['cros','edison-paper','edison-tinfoil','smith-magnetism','exhibition-phonograph','wax-graphophone','edison-standard','mullin-demo'].includes(host.dataset.model)
   const levels=[Number(frame.inputOn!==false&&(!record||frame.phase===0)),Number(!muted&&(!record||frame.phase===2))]
   if(frame.level!=null&&!muted)levels[1]=frame.level
   if(slug==='hunnings-granules'&&contact==='fixed')levels[1]=.11
   if(slug==='rca-ribbon'&&frame.phase===1)levels[1]=0
   if(slug==='dt48')levels[1]=1-.8*Math.max(0,Math.min(1,(t-.66)/.18))
   sides.forEach((part,i)=>{
    const {flow,arrow,bar}=paths[i]
    const level=levels[i]
    part.update(t,level)
    flow.visible=!!level
    flow.scale.setScalar(.4+.66*level)
    flow.position.x=((t*9+.77*i)%1-.5)*bar.scale.x
    arrow.scale.setScalar(level?1:.64)
   })
   const cue=muted?'The output is quiet at this setting.':record&&frame.phase===1?'The recorded pattern holds the signal between passes.':detail.cue||spec.path
   return {target:V(0,1.46,0),span:small?Math.max(14.8,11.75/aspect):Math.max(board?8.7:7.85,21.5/aspect),cue,
    labels(mark){
     mark(0,talker?'Voice':'Input',board?V(-1.56,small?5.81:3.74,.87):V(small?-3:-7.8,small?6.33:1.86,0),small?.68:.134,small?.13:.15)
     mark(1,hearing?'Listener':'Output',V(small?3:7.8,small?-3.92:1.86,0),small?.28:.865,small?.77:.15)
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
