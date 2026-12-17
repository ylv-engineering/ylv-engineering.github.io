// Teaching models for Edison's 1877 experiments. In both, (0,0,0) is the
// contact on the undented surface. Material time v runs along a single track.
import {display} from './viewer.js'

display(({host,T,V,tau,scene,group,mesh,finish,solid,ring,box,ball,shaft,ground,
          brass,rim,bronze,iron,wood,red,smooth,clamp} )=>{
  const paper=host.dataset.model==='edison-paper'
  const turns=4, pitch=.49, R=1.12, travel=turns*pitch
  const table=paper?-2.02:-2.98
  ground.position.y=table
  const machine=group(scene), head=group(scene), stylus=group(head)
  const wax=finish(0xf0d09a,11,0x302921), foil=finish(0xc2c5c4,28,0x777672)
  const ink=new T.Color(0x993429), natural=new T.Color(0xffffff)
  const grain=finish(0x9c7343,16), steel=finish(0x888986,47)
  const radius=paper ? .79:.84
  const height=1.16
  const displacement=v=>.106*Math.sin(16*tau*v)
  // Only the clamped centre flexes. The point is rigidly attached to it.
  const lid=group(head,0,height)
  ring(lid,radius,.092,0,brass)
  ring(lid,radius-.025,.028,.079,rim)
  ring(lid,radius,.041,-.069,bronze)
  for(let i=0;i<12;i++){
    const a=tau*i/12
    ball(lid,radius*Math.cos(a),.086,radius*Math.sin(a),.031,iron)
  }
  const exhibit=host.dataset.model==='exhibition-phonograph'
  if(exhibit){
    const bell=group(lid)
    const outline=[ [.65,.05],[.52,.18],[.48,.31],[.50,.45],[.64,.63],[.93,.79],[1.1,.84] ]
    mesh(bell,new T.LatheGeometry(outline.map(([r,y])=>new T.Vector2(r,y)),80),brass)
    ring(bell,1.1,.034,.84,rim)
    ring(bell,.49,.36*.08,.31,bronze)
  }
  const geo=new T.RingGeometry(.001,radius-.04,64,12)
  const membrane=mesh(lid,geo,finish(0xb08b5a,26))
  membrane.rotation.x=-Math.PI/2
  const pts=geo.attributes.position
  const weights=Array.from({length:pts.count},(_,i)=>
    1-(pts.getX(i)**2+pts.getY(i)**2)/(radius-.04)**2)
  const coupling=group(stylus,0,height)
  const cap=solid(coupling,.126,.086,0,bronze)
  solid(coupling,.084,.048,.063,rim)
  solid(stylus,.046,.77,.765,iron,.045,32)
  solid(stylus,.09,.22,.405,brass,.073,32)
  solid(stylus,.072,.15,.226,bronze,.049,32)
  solid(stylus,.054,.158,.079,red,.008,32)
  solid(stylus,.049,.017,.105,rim,.042,32)
  const stand=group(machine,0,0,-1.64)
  solid(stand,.24,.14,table+.32,bronze)
  solid(stand,.09,height-table-.27,(height+table+.27)/2,brass)
  const sleeve=group(stand,0,height-.153)
  solid(sleeve,.082,.73,-.325,steel)
  solid(sleeve,.134,.18,0,iron)
  box(sleeve,0,0,.45,.13,.124,.9,brass)
  const waves=Array.from({length:3},()=>{
    const material=new T.MeshBasicMaterial({color:0xac2b1e,transparent:true,depthWrite:false})
    const obj=mesh(head,new T.TorusGeometry(1,.015,8,64),material,0,0,0,false)
    obj.rotation.x=-Math.PI/2
    return obj
  })
  const guide=group(scene)
  const detailAngle=paper ? -1.42 : -.085
  for(const dir of [1,-1]){
    guide.add(new T.ArrowHelper(V(0,dir,0),V(.31,.32+dir*.06,0),.245,0xa8261c,.08,.065))
  }
  // A shared dynamic surface keeps the profile, the mark and the point in phase.
  function grid(parent,rows,cols,material){
    const geometry=new T.BufferGeometry()
    const attr=()=>new T.BufferAttribute(new Float32Array(rows*cols*3),3).setUsage(T.DynamicDrawUsage)
    const vertex=attr(),color=attr(),index=[]
    geometry.setAttribute('position',vertex)
    geometry.setAttribute('color',color)
    for(let r=1;r<rows;r++)for(let c=1;c<cols;c++){
      const i=r*cols+c
      index.push(i-cols-1,i-1,i,i-cols-1,i,i-cols)
    }
    geometry.setIndex(index)
    const mat=material.clone()
    mat.vertexColors=true
    const obj=mesh(parent,geometry,mat,0,0,0,false)
    obj.frustumCulled=false
    const tint=new T.Color()
    return {
      set(i,x,y,z,amount){
        vertex.setXYZ(i,x,y,z)
        tint.copy(natural).lerp(ink,amount)
        color.setXYZ(i,tint.r,tint.g,tint.b)
      },
      commit(){
        vertex.needsUpdate=color.needsUpdate=true
        geometry.computeVertexNormals()
      }
    }
  }
  // Writing leaves a rounded leading edge. A return or playback keeps every dent.
  function written(v,end,length){
    const k=length/.053
    return smooth(1+Math.min(v,end-v)*k)
  }
  function paperOrSection(parent,cut){
    const n=480,half=cut?3.3:4.45
    const profile=cut?[-.96,-.24,-.15,-.11,-.07,-.032,-.015,0]:
      [-.96,-.24,-.15,-.11,-.07,-.032,-.015,0,.015,.032,.07,.11,.15,.24,.96]
    const surface=grid(parent,n+1,profile.length,paper?wax:foil)
    const edge=grid(parent,n+1,2,paper?grain:steel)
    const shadow=profile.map(z=>Math.exp(-Math.pow(z/.094,2)))
    const length=cut?14.4:12.8
    return (u,end)=>{
      for(let i=0;i<=n;i++){
        const x=(2*i/n-1)*half, v=u+x/length, hit=written(v,end,length)
        const y=-(.153+displacement(v))*hit
        for(let j=0;j<profile.length;j++){
          const z=profile[j]
          surface.set(i*profile.length+j,x,y*shadow[j],z,hit*(Math.abs(z)<=.032?1:.12*shadow[j]))
        }
        const top=cut?y:0, z=cut?0:.96
        edge.set(2*i,x,top,z,cut?hit:0)
        edge.set(2*i+1,x,top-(cut ? .058:.034),z,cut?hit*.72:0)
      }
      surface.commit()
      edge.commit()
    }
  }
  const section=group(scene), flatProfile=paperOrSection(section,true)
  const plinth=paper?7.9:7.5
  box(machine,0,table+.136,-.18,plinth,.26,3.65,wood)
  box(machine,0,table+.248,-.18,plinth+.025,.04,3.675,bronze)
  box(machine,0,table+.281,-.18,plinth-.12,.035,3.56,wood)
  for(const x of [-1,1])for(const z of [-1,1]){
    const screw=group(machine,x*(plinth/2-.25),table+.3,z*1.54-.18)
    solid(screw,.068,.022,0,rim)
    box(screw,0,.012,0,.092,.006,.011,bronze)
  }

  function stripDrive(){
    const updateSurface=paperOrSection(machine,false)
    const rollers=[]
    for(const x of [-2.95,2.95]){
      const roller=group(machine,x,-.578)
      rollers.push(roller)
      const drum=group(roller)
      drum.rotation.x=Math.PI/2
      // A central relief clears the recorded impressions as the strip exits.
      solid(drum,.278,2.21,0,wood)
      for(const z of [-.61,.61])solid(drum,.54,.884,z,wood)
      solid(drum,.098,2.92,0,iron)
      for(const sign of [-1,1]){
        const z=sign*1.06
        solid(drum,.565,.12,z,brass)
        ring(drum,.45,.033,sign*1.13,bronze)
        for(let j=0;j<6;j++){
          const a=tau*j/6
          ball(drum,.36*Math.cos(a),sign*1.125,.36*Math.sin(a),.052,iron)
        }
        const base=group(machine,x,table+.3,sign*1.295)
        box(base,0,.1,0,.75,.2,.4,bronze)
        solid(base,.117,1.05,.61,brass,.19)
        const bush=group(base,0,1.143)
        bush.rotation.x=Math.PI/2
        solid(bush,.21,.195,0,brass)
        solid(bush,.126,.25,0,bronze)
      }
    }
    // A narrow space beneath the centre lets the paper yield to the point.
    for(const z of [-.55,.55])box(machine,0,-.128,z,4.52,.18,.76,iron)
    const ticks=new T.InstancedMesh(new T.BoxGeometry(.026,.008,.12),grain,40)
    machine.add(ticks)
    const m=new T.Matrix4()
    return (u,end)=>{
      updateSurface(u,end)
      for(const roll of rollers)roll.rotation.z=12.8*u/.54
      for(let i=0;i<40;i++){
        const x=(i%20)*.42-3.98-(12.8*u)%.42
        ticks.setMatrixAt(i,m.makeTranslation(x,.003,i<20 ? .803:-.803))
      }
      ticks.instanceMatrix.needsUpdate=true
    }
  }

  function cylinderDrive(){
    const shaftGroup=group(machine,0,-R)
    const half=1.65
    shaft(shaftGroup,0,0,8.98,.109,steel)
    for(const sign of [-1,1]){
      const bearing=group(machine,sign*3.07,-R)
      box(bearing,0,-1.45,0,.69,.21,1.24,bronze)
      solid(bearing,.148,1.32,-.74,brass,.255)
      shaft(bearing,0,0,.43,.266,brass)
      shaft(bearing,0,0,.48,.155,iron)
      shaft(shaftGroup,sign*1.71,0,.108,R+.018,brass)
      shaft(shaftGroup,sign*1.773,0,.055,R-.1,iron)
      shaft(shaftGroup,sign*1.816,0,.065,.334,bronze)
      for(let k=0;k<8;k++){
        const a=tau*k/8
        ball(shaftGroup,sign*1.801,.803*Math.cos(a),.803*Math.sin(a),.056,rim)
      }
    }
    // Screw and support under the foil use the same pitch and handedness.
    const thread=[]
    for(let i=0;i<=320;i++){
      const x=-4.45+2.52*i/320, a=-tau*x/pitch
      thread.push(V(x,.116*Math.cos(a),.116*Math.sin(a)))
    }
    mesh(shaftGroup,new T.TubeGeometry(new T.CatmullRomCurve3(thread),240,.028,7,false),bronze)
    const crank=group(shaftGroup,4.44)
    shaft(crank,0,0,.188,.205,brass)
    box(crank,0,.538,0,.122,1.086,.156,bronze)
    shaft(crank,0,1.076,.22,.138,brass)
    shaft(crank,.375,1.076,.544,.106,wood)
    shaft(crank,.67,1.076,.067,.132,rim)
    const across=[-.5,-.36,-.265,-.2,-.12,-.065,-.028,0,.028,.065,.12,.2,.265,.36,.5]
    const samplesPerTurn=256, n=8*samplesPerTurn
    const surface=grid(shaftGroup,n+1,across.length,foil)
    // Local angle is -2πs. Rotation +2πs and translation -pitch*s
    // bring that exact spot to the stationary point above the cylinder.
    const data=Array.from({length:n+1},(_,i)=>{
      const s=i/samplesPerTurn-2, v=s/turns
      return {v,co:Math.cos(tau*s),si:-Math.sin(tau*s),x:(s-2)*pitch,
        dent:.14+displacement(v)}
    })
    const wall=across.map(z=>Math.exp(-Math.pow(z/.196,2)))
    return (u,end)=>{
      shaftGroup.position.x=travel*(.5-u)
      shaftGroup.rotation.x=tau*turns*u
      for(let i=0;i<=n;i++){
        const {v,co,si,x,dent}=data[i]
        const hit=written(v,end,turns*tau*R)
        for(let j=0;j<across.length;j++){
          const dx=across[j]
          const a=clamp(x+pitch*dx,-half,half)
          const inset=wall[j]*(.013+dent*hit)
          const r=R-inset
          surface.set(i*across.length+j,a,r*co,r*si,Math.abs(dx)<=.065?hit*.92+.08:.12*wall[j])
        }
      }
      surface.commit()
    }
  }

  const drive=paper?stripDrive():cylinderDrive()
  const cues=paper?[
    'The paper moves left. The point moves up and down, leaving a line of dents.',
    'The point lifts so the strip can return without changing the dents.',
    'The dents move the point, and the point flexes the diaphragm.'
  ]:[
    'Each turn advances the cylinder one groove spacing. The point presses dents into the foil.',
    'The head lifts. The crank turns back to the beginning of the same spiral.',
    'The screw retraces the spiral. The dents drive the playback point up and down.'
  ]
  function update({u,phase,transfer},view,aspect,compact){
    const detail=view===1, overhead=view===2, cut=view===3
    const returning=phase===1, read=phase===2
    const end=phase===0?u:1
    const lift=returning?smooth(6*Math.min(transfer,1-transfer)):0
    const dy=-displacement(u)*(1-lift)
    const tip=dy-.153+.57*lift
    machine.visible=!cut
    ground.visible=!cut
    section.visible=cut
    if(cut)flatProfile(u,end)
    else drive(u,end)
    head.position.y=.57*lift
    sleeve.position.y=height-.153+head.position.y
    // Hide the diaphragm in of the overhead and detail views to reveal contact.
    lid.visible=coupling.visible=!overhead&&!detail
    stand.visible=!detail&&!overhead
    stylus.position.y=dy-.153
    lid.position.y=height-.153
    cap.material=(read||returning&&transfer>.5)?steel:bronze
    for(let i=0;i<pts.count;i++)pts.setZ(i,weights[i]*dy)
    pts.needsUpdate=true
    geo.computeVertexNormals()
    waves.forEach((wave,i)=>{
      wave.visible=!returning&&!overhead&&!detail&&!cut
      const p=(i+16*u%1)/3
      wave.position.y=(exhibit?1.92:1.24)+(read?p:1-p)*1.02
      wave.scale.setScalar(.32+.52*(read?p:1-p))
      wave.material.opacity=.94*Math.sin(Math.PI*p)
    })
    guide.visible=(detail||cut)&&!returning
    guide.rotation.y=detail?detailAngle:0
    const target=(detail||cut)?V(0,.21,0):V(paper?0:.31,paper?-.14:-.32,0)
    const span=cut?Math.max(1.55,3.06/aspect):detail?Math.max(2,3.24/aspect):
      Math.max(paper?6.8:exhibit?8.1:7.27,(paper?10.05:12.58)/aspect)
    const cue=exhibit&&!detail&&!cut&&!overhead?[
      'The visitor supplies the sound. The operator supplies the motion.',
      'Lift the head before turning back, or the point can crush the trace.',
      'The dents move a diaphragm. The flared opening directs sound into the room.'
    ][phase]:overhead?(paper?'With the diaphragm hidden, follow the single track along the strip.':
      'With the diaphragm hidden, watch the screw shift the cylinder as the point stays in place.'):
      detail&&!returning?(read?'Watch the point rise out of each dent, then drop into the next one.':'The red point presses into the moving surface. The line behind it holds the dents.'):
      cut&&!returning?(read?'A deeper dent lets the point drop farther. A shallower one pushes it up.':
      'This slice follows the track. Watch the point press deeper as the diaphragm bends down.'):cues[phase]
    return {target,span,cue,labels(mark){
      const upper=compact ? .11:.096, lower=compact ? .82:.855
      const point=returning?'Lifted point':read?'Playback point':'Recording point'
      mark(3,'Screw',paper||detail||cut?null:V(-3.36,-R,.06),compact ? .135 : .19,upper)
      if(detail||cut){
        mark(0,point,V(0,tip+.068,0),.235,upper)
        mark(1,cut?'Dent profile':paper?'Waxed paper':'Foil',cut?V(-.48,-.153-displacement(u-.48/14.4),0):
          paper?V(-.28,0,.31):V(-.26,-.04,.24),.27,lower)
        mark(2,'',null)
      }else{
        mark(0,overhead?point:exhibit?'Mouthpiece':'Diaphragm',overhead?V(0,.6,0):V(.11,(exhibit?1.85:1.04)+.57*lift,.14),paper ? .29 : .46,upper)
        mark(1,paper?'Waxed paper':'Tinfoil',V(paper?-1.9:-.66,paper?0:-.24,.69),.3,lower)
        const crank=tau*turns*u
        mark(2,paper?'Feed roller':'Crank',paper?V(2.95,-.58,1.08):
          V(4.44+travel*(.5-u),-R+1.076*Math.cos(crank),1.076*Math.sin(crank)),.81,upper)
      }
    }}
  }
  return {labelCount:4,update,angles:[[.43,.37],[detailAngle,paper ? .846 : .68],[0,1.553],[.035,.105]]}
})
