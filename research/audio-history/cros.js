// Interactive interpretation of the disc in Cros's 1877 letter.
// The two surfaces use one polar curve. A positive y is above the disc.
import {display} from './viewer.js'
display(({T,V,tau,scene,group,mesh,finish,solid,ring,box,ball,shaft,brass,rim,bronze,iron,wood,soot,tin,floor,red,clear,smooth})=>{
  const stroke=u=>.141*Math.sin(16*tau*u)
  const feed=u=>3-2*u
  const radius=u=>feed(u)+stroke(u)
  const turns=3, slices=512, count=turns*slices
  // The disc translates while the membrane's rim stays in place.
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

  const cues=[
    'Sound moves the diaphragm  →  The point draws a line',
    'A fragile line in soot  →  The same curve in hard metal',
    'The groove steers the point  →  The diaphragm moves air'
  ]

  function update({u,phase,transfer},view,aspect,compact){
    const copy=phase===1, read=phase===2, near=view===1, top=view===2
    const lift=copy?smooth(Math.min(transfer,1-transfer)*7):0
    const rise=copy?1.78*smooth(transfer*4)*(1-smooth((transfer-.76)*5)):0
    const sideways=copy?0:stroke(u)
    guide.visible=near&&!copy
    const cue=near&&!copy?
        (read?'Watch the walls guide the point sideways. Its height stays constant.':'Watch the red point sweep sideways as the soot passes underneath.'):cues[phase]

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
    const target=near&&!copy?V(0,.33,0):copy?V(offset,.64,0):V(-1.46,.62,0)
    const span=near&&!copy?Math.max(2.15,3.45/aspect):
      copy?Math.max(6.9,8.8/aspect):Math.max(top?8.18:7.25,11.05/aspect)
    return {target,span,cue,labels(labelAt){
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
    }}
  }
  return {update,angles:[[-.42,.59],[-.33,.48],[0,1.553]]}
})
