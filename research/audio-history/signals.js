// Time and signal model for Hughes's live contacts and Smith's moving thread.
;(()=>{
  const host=document.getElementById('mechanism')
  const q=s=>host.querySelector(s)
  const smith=host.dataset.model==='smith-magnetism', nails=host.dataset.model==='hughes-nails'
  const steps=[...host.querySelectorAll('.demo-steps button')], notes=[...host.querySelectorAll('#step-copy li')]
  const [left,right]=host.querySelectorAll('.demo-drawings svg')
  const range=q('input'), start=q('.demo-start'), mode=q('select'), hear=q('.demo-listen button')
  const inputButton=q('.sound-input')
  let inputOn=true
  const tau=2*Math.PI, pressure=a=>Math.sin(tau*a)
  // In illustrative units the fixed series resistance is 1. The combined
  // junction resistance falls as pressure increases. The two nails share it.
  const current=(a,setting)=>setting==='open'?0:setting==='fixed'||!inputOn ? .5:1/(2-.62*pressure(a))
  const flux=a=>.5+.47*pressure(a)
  const voltage=a=>-Math.cos(tau*a)
  const starts=[0,8,11]
  const xy=(x,y)=>x.toFixed(2)+','+y.toFixed(2)
  function graph(fn,x,w){
    return Array.from({length:181},(_,i)=>(i?'L':'M')+xy(x+i*w/180,fn(i/180))).join('')
  }
  left.innerHTML=smith?`
    <path d="M20 132H420" stroke="#68533a" stroke-width="9"/>
    <g id="grains">${Array.from({length:55},()=>'<circle r="4" cy="132"/>').join('')}</g>
    <g fill="none" stroke="#ae5b2e" stroke-width="5">${Array.from({length:6},(_,i)=>`<ellipse cx="${194+i*10}" cy="132" rx="9" ry="43"/>`).join('')}</g>
    <text x="220" y="60" text-anchor="middle">Wire coil</text>
    <text id="transport" x="220" y="220" text-anchor="middle"></text>`:`
    <path d="M74 135V220H182M202 220H365V135" stroke="#554b39" stroke-width="4" fill="none"/>
    <path d="M182 206V237M202 212V231" stroke="#45352a" stroke-width="5"/>
    <text x="168" y="262">Battery</text>
    <rect x="279" y="206" width="64" height="28" rx="4" fill="#f4ebd9" stroke="#493827"/>
    <path d="M286 220q6-21 12 0t12 0t12 0t12 0" stroke="#98402b" stroke-width="3" fill="none"/>
    <text x="281" y="255">Receiver</text>
    <path d="M36 166H402" stroke="#897964" stroke-dasharray="4 4"/>
    <g id="board-motion">
    <rect x="44" y="160" width="352" height="10" fill="#10638b"/>
    <g fill="${nails?'#72736e':'#333'}">
    ${nails?'<rect x="65" y="104" width="18" height="60"/><rect x="356" y="104" width="18" height="60"/>':'<rect x="352" y="104" width="26" height="60"/><path d="M74 150V80" stroke="#9b713e" stroke-width="6"/>'}
    <g id="bridge"><rect x="44" y="82" width="352" height="22" rx="5"/>
    <text x="220" y="62" text-anchor="middle">${nails?'Loose cross nail':'Suspended carbon rod'}</text></g></g>
    <g id="contacts" fill="#ab3022"><circle cx="365" cy="104" r="9"/>${nails?'<circle cx="74" cy="104" r="9"/>':''}</g>
    </g>
    <g id="incident" fill="none" stroke="#10638b" stroke-width="3">
      <path/><path/><path/>
    </g>
    <text id="air-in" x="161" y="143" text-anchor="middle"></text>
    <text id="condition" x="220" y="199" style="font-size:15px" text-anchor="middle"></text>`
  right.innerHTML=`<g stroke="#bcb5aa" fill="none"><path d="M27 87H413M27 200H413"/></g>
    <text x="27" y="35">${smith?'Stored magnetization':'Contact pressure'}</text>
    <text x="27" y="150">${smith?'Induced voltage during reading':'Current through the circuit'}</text>
    <path id="curve1" fill="none" stroke="#815834" stroke-width="3"/>
    <path id="curve2" fill="none" stroke="#a52a21" stroke-width="3"/>
    <path id="cursor" stroke="#28241f" stroke-dasharray="3 3" d="M0 43V246"/>`
  let t=smith?4.3:1.22, running=false, initial=true, previous, raf, phase=-1
  function draw(){
    const step=t<8?0:t<11?1:2
    if(step!==phase){
      phase=step
      steps.forEach((b,i)=>{b.setAttribute('aria-pressed',i===phase);notes[i].hidden=i!==phase})
    }
    const u=phase===1?1-(t-8)/3:(t-starts[phase])/8
    const a=smith?u*8:t, setting=mode.value
    const flow=current(a,setting), signal=(flow-.5)*4.4
    const motion=inputOn?-pressure(a):0
    const frame={phase,u,a,setting,flow,flux,voltage,motion,inputOn,signal:setting==='light'?signal:0,
      force:setting==='open'?0:setting==='fixed'||!inputOn ? .5:flux(a)}
    host.frame3D=frame
    host.render3D?.(frame)
    if(!q('.demo-drawings').hidden){
      if(smith){
        q('#transport').textContent=['← Write the pattern','Return the thread →','← Read the pattern'][phase]
        q('#grains').querySelectorAll('circle').forEach((c,i)=>{
          const x=22+i*7.35-(a*68)%7.35, v=a+(x-220)/68
          c.setAttribute('cx',x)
          c.setAttribute('fill',v<0||v>8||(phase===0&&v>a)?'#d7c8ad':`hsl(8 62% ${85-53*flux(v)}%)`)
        })
      }else{
        q('#board-motion').setAttribute('transform',`translate(0 ${-10*motion})`)
        q('#air-in').textContent=inputOn?'Sound ↓':'Sound off'
        q('#incident').querySelectorAll('path').forEach((el,i)=>{
          const f=(i+a%1)/3
          el.setAttribute('d',inputOn?`M225 ${118+26*f}q32 10 64 0`:'')
        })
        q('#bridge').setAttribute('transform',`translate(0 ${setting==='open'?-26:2.6*frame.force})`)
        q('#contacts').querySelectorAll('circle').forEach(el=>el.setAttribute('r',frame.force?5+frame.force*9:0))
        q('#condition').textContent=!inputOn?'Board at rest':setting==='light'?'Variable contact':setting==='fixed'?'Steady pressure':'Open circuit'
      }
      const x0=Math.floor(a/3)*3
      q('#curve1').setAttribute('d',graph(f=>87-72*((smith?flux(x0+3*f):setting==='light'&&inputOn?flux(x0+3*f):frame.force)-.5),27,386))
      q('#curve2').setAttribute('d',graph(f=>smith?200-36*voltage(x0+3*f):237-92*current(x0+3*f,setting),27,386))
      q('#cursor').setAttribute('transform',`translate(${27+(a-x0)*386/3} 0)`)
    }
    range.value=Math.round(t*100)
    range.setAttribute('aria-valuetext',steps[phase].innerText+' · '+Math.round(t/19*100)+'%')
  }
  function pause(){
    running=false
    cancelAnimationFrame(raf)
    start.textContent=t===19?'↺ Replay':initial||!t?'▶ Animate':'▶ Resume'
  }
  function tick(now){
    const dt=Math.max(0,Math.min((now-previous)/1000,.08))
    previous=now
    const rate=smith&&phase===2?Number(mode.value):phase===1 ? .5:1
    t=Math.min(19,t+dt*rate)
    draw()
    if(t===19)pause()
    else raf=requestAnimationFrame(tick)
  }
  function play(){
    if(initial||t===19)t=0
    initial=false
    running=true
    previous=performance.now()
    raf=requestAnimationFrame(tick)
    start.textContent='Ⅱ Pause'
  }
  start.onclick=()=>running?pause():play()
  function seek(value){initial=false;t=value;pause();draw()}
  range.oninput=()=>seek(Number(range.value)/100)
  q('.demo-reset').onclick=()=>seek(0)
  steps.forEach((b,i)=>b.onclick=()=>{seek(starts[i]);play()})
  host.addEventListener('flatview',draw)
  let context,bus,timer
  function silence(){
    clearTimeout(timer)
    bus?.disconnect()
    bus=null
    hear.textContent='Hear example'
  }
  if(inputButton)inputButton.onclick=()=>{
    inputOn=!inputOn
    inputButton.setAttribute('aria-pressed',inputOn)
    inputButton.textContent=inputOn?'Sound on':'Sound off'
    mode.onchange()
    if(inputOn&&!running)play()
  }
  mode.onchange=()=>{
    silence()
    q('.pitch').textContent=smith?`220 Hz → ${220*Number(mode.value)} Hz`:
      !inputOn?'Board at rest · switch sound on to compare':({light:'Variable current · audible signal',fixed:'Steady current · no vibration',open:'No current · no vibration'})[mode.value]
    hear.disabled=!inputOn
    draw()
  }
  hear.onclick=async()=>{
    if(bus){silence();return}
    try{
      context ||= new (window.AudioContext||window.webkitAudioContext)()
      await context.resume()
      if(document.hidden||bus)return
      host.querySelectorAll('audio').forEach(p=>p.pause())
      bus=context.createGain()
      bus.connect(context.destination)
      const rate=context.sampleRate, speed=smith?Number(mode.value):1
      for(let pass=0;pass<2;pass++){
        const buffer=context.createBuffer(1,rate,rate), data=buffer.getChannelData(0)
        for(let i=0;i<rate;i++){
          const a=i*220/rate
          const sample=pass===0?pressure(a):smith?voltage(a):mode.value==='light'?(current(a,'light')-.526)*4.4:0
          data[i]=.096*sample*Math.min(1,i/(rate*.02),(rate-i)/(rate*.04))
        }
        const player=context.createBufferSource()
        player.buffer=buffer
        player.playbackRate.value=pass?speed:1
        player.connect(bus)
        player.start(context.currentTime+.045+pass*1.26)
      }
      timer=setTimeout(silence,1350+1000/speed)
      hear.textContent='Stop sound'
    }catch{silence();q('.pitch').textContent='Audio unavailable in this browser.'}
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden){pause();silence()}})
  window.addEventListener('pagehide',()=>{pause();silence()})
  host.querySelectorAll('.demo-steps,.demo-bar,.demo-drawings,.demo-listen').forEach(el=>el.hidden=false)
  host.classList.add('ready')
  mode.onchange()
})()
