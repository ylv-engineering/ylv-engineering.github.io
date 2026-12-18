// 1878 studies. Dimensions and movements are enlarged to isolate the working parts.
import {display} from './viewer.js'

display(({host,T,V,tau,scene,group,mesh,finish,solid,ring,box,ball,shaft,ground,
          brass,rim,bronze,iron,wood,tin,red,clamp})=>{
  const smith=host.dataset.model==='smith-magnetism'
  const nails=host.dataset.model==='hughes-nails'
  const carbon=finish(0x343335,12,0x222222), steel=finish(0x818586,30)
  const copper=finish(0xb45c27,38,0xdfaa6b), black=finish(0x2c2f33,21)
  const wire=(pts,mat,r=.033,parent=scene)=>{
    const curve=new T.CatmullRomCurve3(pts.map(p=>V(...p)))
    return mesh(parent,new T.TubeGeometry(curve,Math.max(60,pts.length*2),r,8,false),mat)
  }
  const table=smith?-2.06:-1.28
  ground.position.y=table
  box(scene,0,table+.16,0,8.6,.29,3.96,wood)
  box(scene,0,table+.31,0,8.53,.04,3.92,bronze)
  box(scene,0,table+.355,0,8.42,.055,3.81,wood)
  const deck=table+.39
  for(const x of [-3.94,3.94])for(const z of [-1.65,1.65]){
    const g=group(scene,x,deck,z)
    solid(g,.078,.03,0,brass)
    box(g,0,.02,0,.102,.009,.022,iron)
  }
  function helix(parent,x,y,r,w,n){
    const pts=Array.from({length:24*n+1},(_,i)=>{
      const a=tau*i/24
      return [x+w*(i/(24*n)-.5),y+r*Math.cos(a),r*Math.sin(a)]
    })
    return wire(pts,copper,.043,parent)
  }
  function washer(parent,x,y,r,m){
    const hub=group(parent,x,y)
    hub.rotation.z=-Math.PI/2
    ring(hub,r,.047,0,m)
    return hub
  }
  function magnetic(){
    const spoolRadius=1.06, reels=[]
    for(const sign of [-1,1]){
      const x=sign*2.8, reel=group(scene,x,-.49)
      reels.push(reel)
      const block=group(scene,x,deck,-.77)
      solid(block,.27,.12,.058,bronze)
      solid(block,.114,1.16,.62,brass,.196)
      const barrel=group(reel)
      barrel.rotation.x=Math.PI/2
      solid(barrel,1.06,.69,0,iron)
      solid(barrel,.145,1.58,-.085,brass)
      for(const z of [-.37,.37]){
        solid(barrel,1.14,.058,z,bronze)
        ring(barrel,1.06,.038,z+.034,rim)
        solid(barrel,.31,.16,z,brass)
        for(let i=0;i<6;i++){
          const a=tau*i/6
          const inset=group(barrel,.692*Math.cos(a),z+.031,.692*Math.sin(a))
          solid(inset,.209,.009,0,black)
          ring(inset,.217,.014,.009,brass)
        }
      }
      for(const z of [-.22,-.11,.11,.22])ring(barrel,1.056,.014,z,steel)
      solid(barrel,.128,.046,.708,iron)
      box(barrel,0,.733,0,.158,.012,.027,brass)
    }
    const level=.57
    box(scene,0,deck+.11,0,1.65,.22,.86,bronze)
    const stand=group(scene)
    for(const x of [-.63,.63]){
      const post=group(stand,x,deck)
      solid(post,.075,1.88,.96,brass,.11)
      washer(stand,x,level,.49,brass)
    }
    const coil=helix(scene,0,level,.398,1.15,11)
    coil.material=copper.clone()
    // The two positions in Iles's plate are successive connections to the
    // same moving carrier. Smith's thread goes through a coil instead.
    const pole=group(scene)
    box(pole,0,1.55,0,1.24,.23,.43,iron)
    for(const x of [-.49,.49]){
      box(pole,x,1.16,0,.25,.72,.42,iron)
      const foot=group(pole,x,.75)
      solid(foot,.18,.21,0,iron,.047)
    }
    const incoming=group(scene), outgoing=group(scene)
    const blue=finish(0x146d8c), cream=finish(0xf8ddb2)
    const cell=group(incoming,-1.51,2.18)
    solid(cell,.23,.78,0,cream)
    for(const h of [-.38,.38])solid(cell,.25,.05,h,bronze)
    solid(cell,.098,.1,.45,iron)
    function instrument(parent,sign){
      const horn=group(parent,sign*2.83,2.55)
      horn.rotation.z=-sign*Math.PI/2
      solid(horn,.48,.54,0,bronze,.23)
      ring(horn,.48,.04,.27,rim)
      const membrane=solid(horn,.42,.048,.27,tin)
      const waves=Array.from({length:4},()=>{
        const material=new T.MeshBasicMaterial({color:0x136e94,transparent:true})
        return ring(horn,1,.036,0,material)
      })
      return (a,value)=>{
        membrane.position.y=.3+value*.105
        waves.forEach((o,i)=>{
          const k=((i+a*4)%4)/4
          o.position.y=.5+1.53*(sign===1?k:1-k)
          o.scale.setScalar(.32+.35*k)
          o.material.opacity=value===0?0:.28+.72*Math.sin(k*Math.PI)
        })
      }
    }
    const speak=instrument(incoming,-1),hear=instrument(outgoing,1)
    const circuits=[]
    for(const iles of [false,true]){
      const h=iles?1.93:.968
      for(const sign of [-1,1]){
        const parent=group(sign<0?incoming:outgoing)
        function connect(pts){
          const cable=wire(pts,sign<0?red:blue,.041,parent)
          const path=cable.geometry.parameters.path
          const dot=ball(parent,0,0,0,.102,rim)
          circuits.push({parent,iles,path,dot,cable,sign})
        }
        connect([[-sign*.57,h,0],[-sign*.71,3.05,0],[sign*1.54,3.23,0],[sign*2.57,3,0],[sign*2.67,2.7,0]])
        if(sign<0){
          connect([[-.57,h,0],[-.93,1.57,0],[-1.51,1.79,0]])
          connect([[-1.51,2.68,0],[-2.09,2.71,0],[-2.64,2.41,0]])
        }else connect([[.57,h,0],[1,1.85,0],[2.19,2.01,0],[2.66,2.44,0]])
      }
    }
    shaft(scene,0,level,5.6,.047,tin)
    const units=98
    const grains=new T.InstancedMesh(new T.CylinderGeometry(.079,.079,.059,14),new T.MeshPhongMaterial({color:0xffffff}),units)
    grains.frustumCulled=false
    scene.add(grains)
    const m=new T.Matrix4().makeRotationZ(Math.PI/2)
    const plain=new T.Color(0xbcb3a0), tint=new T.Color(), strong=new T.Color(0x981b10)
    const movingArrow=new T.ArrowHelper(V(-1,0,0),V(.64,1.56,0),1.28,0x9e2d25,.19,.14)
    scene.add(movingArrow)
    const gauge=group(scene,0,-.79,.42)
    box(gauge,0,0,0,1.03,.64,.18,iron)
    box(gauge,0,0,.101,.92,.52,.038,finish(0xf5e7c6))
    const pointer=group(gauge,0,-.202,.14)
    box(pointer,0,.19,0,.033,.405,.022,red)
    for(let j=-3;j<=3;j++){
      const a=j*.26
      box(gauge,.41*Math.sin(a),-.2+.41*Math.cos(a),.136,.022,.047,.02,iron)
    }
    return {labelCount:5,angles:[[.11,.16],[.19,.28],[0,1.54],[.03,.15]],update({phase,a,iles,flux,voltage},view,aspect){
      const back=phase===1, read=phase===2, near=view===1, inside=view===3
      for(const reel of reels)reel.rotation.z=a*1.23/spoolRadius
      const value=back?0:read?voltage(a):Math.sin(a*tau)
      incoming.visible=true
      outgoing.visible=true
      pole.visible=iles&&!inside
      stand.visible=!iles&&!inside
      coil.position.y=iles?.97:0
      speak(a,phase===0?value:0)
      hear(a,read?value:0)
      for(const path of circuits){
        path.parent.visible=path.iles===iles
        path.dot.visible=path.sign<0?phase===0:read
        path.cable.material=path.dot.visible?(path.sign<0?red:blue):steel
        path.dot.position.copy(path.path.getPointAt((a*.8)%1))
        path.dot.scale.setScalar(.88+.44*value)
      }
      pointer.rotation.z=-.75*value
      coil.material.emissive.setRGB(.25*Math.abs(value),.032*Math.abs(value),0)
      movingArrow.position.set(back?-.64:.64,.16,.61)
      movingArrow.setDirection(V(back?1:-1,0,0))
      movingArrow.visible=!near&&!inside
      coil.visible=!inside
      for(let i=0;i<units;i++){
        const x=(i-48)*.058-(1.23*a)%.058, sample=a+x/1.23
        const stored=sample>=0&&sample<=(phase===0?a:8)
        grains.setMatrixAt(i,m.setPosition(x,level,0))
        grains.setColorAt(i,tint.copy(plain).lerp(strong,stored ? .15+.85*flux(sample):0))
      }
      grains.instanceMatrix.needsUpdate=grains.instanceColor.needsUpdate=true
      const detail=near||inside,carrier=iles?'wire':'thread'
      const cue=inside?'Head hidden. The red bands travel with the '+carrier+'.':
        ['Sound → microphone → battery current → magnetized '+carrier+'.',
         'Circuit open. The '+carrier+' rewinds with the magnetic pattern intact.',
         'Moving '+carrier+' → voltage in the coil → vibrating receiver → sound.'][phase]
      return {target:detail?V(0,iles?1.08:.48,0):V(0,.69,0),span:detail?Math.max(3,4.5/aspect):Math.max(7.45,11.5/aspect),cue,labels(mark){
        mark(0,iles?'Steel wire':'Steel thread',V(1.34,level,0),.78,detail?.14:.72)
        mark(1,inside?'Magnetic pattern':iles?'Pole tips':'Coil',inside?V(.33,level,0):V(.46,iles?.74:.96,0),detail?.23:.71,detail?.14:.38)
        mark(2,back?'Disconnected':read?'Voltage':'Current',V(0,-.7,.55),.33,.79)
        mark(3,back?'Return reel':read?'Sound out':'Sound in',detail?null:back?V(2.8,-.45,.4):V(read?3.65:-3.65,2.55,0),read||back?.82:.16,.11)
        mark(4,read?'Active receiver':'Receiver off',detail?null:V(2.75,2.55,0),read?.49:.8,.24)
      }}
    }}
  }
  if(smith)return magnetic()

  // One weighted junction in the pencil model, two in series under the bridge.
  const mic=group(scene,-1.22,0,0)
  const board=group(mic)
  box(board,0,-.36,0,3.45,.185,2.72,wood)
  // Blue wavefronts approach the board. The stationary rule makes the
  // exaggerated vertical stroke legible even when viewed edge-on.
  const blue=new T.MeshBasicMaterial({color:0x10638b})
  const guide=new T.MeshBasicMaterial({color:0x736657})
  box(board,0,-.31,1.366,3.45,.065,.018,blue)
  box(board,-1.724,-.31,0,.012,.065,2.72,blue)
  const scale=group(mic,-1.46,-.31,1.42)
  box(scale,0,0,0,.03,.54,.03,guide)
  for(const y of [-.18,0,.18])box(scale,-.055,y,0,y===0 ? .26 : .14,.026,.03,guide)
  const input=group(mic,-.34,0,.87)
  const fronts=Array.from({length:4},()=>{
    const mat=new T.MeshBasicMaterial({color:0x10638b,transparent:true,depthWrite:false})
    const arc=mesh(input,new T.TorusGeometry(1,.024,8,48,2.18),mat,0,0,0,false)
    arc.rotation.z=-Math.PI/2-1.09
    return arc
  })
  const springFeet=[]
  for(const x of [-1.34,1.34])for(const z of [-1,1]){
    const foot=group(mic,x,deck,z)
    springFeet.push(solid(foot,.141,.45,.223,bronze))
  }
  const bridge=group(board), patches=[], cords=[]
  const hot=new T.MeshBasicMaterial({color:0xe34a28})
  for(const x of nails?[-.875,.875]:[.52]){
    const hit=ball(board,x,0,0,.122,hot)
    patches.push(hit)
  }
  const nail=(parent,length)=>{
    solid(parent,.078,length,0,steel,.078,28)
    solid(parent,.15,.066,length/2,steel)
    solid(parent,.078,.245,-length/2-.122,steel,.003,28)
  }
  if(nails){
    for(const x of [-.875,.875]){
      const pin=group(board,x,-.191,0)
      pin.rotation.x=Math.PI/2
      nail(pin,2.12)
      const terminal=group(board,x,-.191,.84)
      terminal.rotation.x=Math.PI/2
      solid(terminal,.112,.128,0,brass)
    }
    nail(group(bridge),2.75)
    bridge.rotation.z=-Math.PI/2
  }else{
    const base=group(board,.52,-.268)
    solid(base,.17,.13,.054,brass)
    solid(base,.095,1.13,.565,carbon)
    shaft(bridge,0,0,2.24,.119,carbon)
    for(const x of [-.935,.935]){
      const post=group(board,x,-.268,-.54)
      solid(post,.062,2.6,1.3,brass)
      solid(post,.126,.133,.066,bronze)
      box(post,0,2.55,.27,.09,.085,.63,bronze)
      shaft(bridge,x,0,.14,.137,brass)
      const line=group(board,x,1.64)
      solid(line,.017,1.28,0,bronze)
      cords.push(line)
    }
  }
  const battery=group(scene,-3.59,deck,-.44)
  solid(battery,.4,1.43,.715,finish(0xe6d8bf))
  for(const y of [.067,1.39])ring(battery,.393,.039,y,bronze)
  solid(battery,.395,.063,1.46,iron)
  for(const x of [-.18,.18])solid(group(battery,x),.073,.14,1.55,brass)

  // Complete loop through the cell, contacts and telephone receiver.
  const left=nails?[-2.095,-.19,.84]:[-2.155,1.73,0]
  const right=nails?[-.345,-.19,.84]:[-.7,-.18,0]
  wire([[-3.77,.714,-.44],[-3.95,1,-.34],[-3.22,.72,.52],left],red)
  wire([right,[.29,-.08,1.34],[1.11,-.13,1.28],[1.46,.47,0]],red)
  wire([[2.34,.47,0],[2.16,-.52,-1.12],[1.43,-.8,-1.62],[-2.91,-.65,-1.6],[-3.38,.75,-1.1],[-3.41,.708,-.44]],black)
  const receiver=group(scene,2.2,.16)
  shaft(receiver,-.3,0,1.12,.266,iron)
  helix(receiver,-.3,0,.31,.88,9)
  washer(receiver,.416,0,.84,brass)
  const diaphragm=new T.RingGeometry(.001,.808,48,10)
  const skin=mesh(receiver,diaphragm,steel,.416)
  const vertices=diaphragm.attributes.position
  const weight=Array.from({length:vertices.count},(_,i)=>1-(vertices.getX(i)**2+vertices.getY(i)**2)/(.808**2))
  skin.rotation.y=Math.PI/2
  for(const x of [1.58,2.62]){
    const upright=group(scene,x,deck)
    solid(upright,.089,.81,.42,brass,.127)
    solid(upright,.176,.07,.06,bronze)
  }
  const pulses=Array.from({length:3},()=>{
    const arc=mesh(receiver,new T.TorusGeometry(1,.022,8,64),new T.MeshBasicMaterial({color:0xa22519,transparent:true}),0,0,0,false)
    arc.rotation.y=Math.PI/2
    return arc
  })
  const contacts=nails?-.112:.862
  return {labelCount:5,angles:[[.43,.44],[.31,.23],[0,1.54],[.56,.24],[.2,.18]],update({phase,force,signal,setting,a,inputOn,motion},view,aspect){
    const near=view===1, listening=view===3, open=setting==='open', live=setting==='light'&&inputOn
    const lift=open ? .305:0
    for(const cord of cords){
      cord.position.y=1.64+lift/2
      cord.scale.y=1-lift/1.28
    }
    const closeBoard=view===4
    const offset=.145*motion
    board.position.y=offset
    for(const foot of springFeet){
      foot.scale.y=1+offset/.45
      foot.position.y=.223+offset/2
    }
    input.visible=inputOn&&!near&&!listening&&view!==2
    fronts.forEach((arc,i)=>{
      const f=(i+a%1)/4
      arc.position.y=1.77-1.56*f
      arc.scale.setScalar(.24+.49*f)
      arc.material.opacity=.14+.85*Math.sin(Math.PI*f)
    })
    bridge.position.y=contacts+(nails ? .078:.119)+lift-(live?.035*motion:0)
    for(const p of patches){
      p.position.y=contacts
      p.visible=!open
      p.scale.set(.56+force,.244+.23*force,.69+force)
    }
    for(let i=0;i<weight.length;i++)vertices.setZ(i,.104*signal*weight[i])
    vertices.needsUpdate=true
    diaphragm.computeVertexNormals()
    pulses.forEach((arc,i)=>{
      arc.visible=live
      const f=(i+a%1)/3
      arc.position.x=.61+1.26*f
      arc.scale.setScalar(.34+.47*f)
      arc.material.opacity=.88*Math.sin(Math.PI*f)
    })
    const detail=near||listening||closeBoard
    const target=closeBoard?V(-1.22,.32,.62):near?V(-1.22,nails ? .09:1.04,0):listening?V(2.38,.17,0):V(0,nails ? .02:.49,0)
    const cue=!inputOn?'No incoming sound. The board rests and the receiver is quiet.':
      closeBoard?'Incoming waves make the board vibrate. Track the blue edge against the fixed marks.':
      open?'Open circuit. The receiver stops because current cannot cross the gap.':
      !live?'The board still vibrates. Fixed resistance keeps the current steady and the receiver quiet.':
      [nails?'The bridge conducts through two junctions. Both must touch.':'Sound waves reach the board. Its blue edge moves up and down with the air pressure.',
       'More pressure enlarges the red contact area and lowers resistance.',
       'Changing current moves the receiver diaphragm. Watch the outgoing waves.'][phase]
    return {target,span:detail?Math.max(2.9,4.42/aspect):Math.max(6.46,10.6/aspect),cue,labels(mark){
      mark(4,'Incoming sound',input.visible?V(-1.56,.67,.87):null,.165,.40)
      if(closeBoard){
        mark(0,'Fixed guide',V(-2.68,-.31,1.42),.16,.813)
        mark(1,inputOn?'Moving board':'Board at rest',V(-.48,-.31+offset,1.36),.713,.78)
        mark(2,'',null)
        mark(3,'',null)
      }else if(near){
        mark(0,nails?'Bridge nail':'Hanging carbon',V(-1.22,bridge.position.y+offset,0),.39,.13)
        mark(1,open?'Air gap':'Contact',V(-1.22+(nails ? .875:.52),contacts+offset+.5*lift,0),.72,.79)
        mark(2,'Second contact',nails?V(-2.095,contacts+offset,0):null,.25,.79)
        mark(3,'',null)
      }else if(listening){
        mark(0,'Receiver coil',V(1.9,.42,0),.22,.125)
        mark(1,'Diaphragm',V(2.62,.45,0),.69,.12)
        mark(2,'',null);mark(3,'',null)
      }else{
        mark(0,'Battery',V(-3.59,.54,-.44),.14,.125)
        mark(1,nails?'Bridge nail':'Carbon rods',V(-1.22,bridge.position.y+offset,0),.44,.1)
        mark(2,'Receiver',V(2.62,.69,0),.795,.125)
        mark(3,inputOn?'Vibrating board':'Board at rest',V(-1.4,-.31+offset,1.36),.32,.824)
      }
    }}
  }}
})
