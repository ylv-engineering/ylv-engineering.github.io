// One material coordinate drives the feed, the mark and both diaphragms.
// The visible sine wave is a 220 Hz teaching tone slowed by a factor of 110.
;(() => {
  const host = document.getElementById('mechanism')
  if (!host) return
  const cros = host.dataset.model === 'cros', paper = host.dataset.model === 'edison-paper'
  const [machine, detail] = host.querySelectorAll('.demo-drawings svg')
  const find = selector => host.querySelector(selector)
  const parts = [...host.querySelectorAll('.demo-steps button')]
  const copy = [...host.querySelectorAll('#step-copy li')]
  const toggle = find('.demo-start'), range = find('input'), speed = find('select')
  const tau = 2*Math.PI, wave = u => Math.sin(16*tau*u)
  const pos = (x,y) => `${x.toFixed(2)},${y.toFixed(2)}`
  const path = (n,fn) => 'M'+Array.from({length:n+1},(_,i)=>fn(i/n)).join('L')
  const move = (id,x,y=0) => find('#'+id).setAttribute('transform',`translate(${x} ${y})`)
  const line = (id,d) => find('#'+id).setAttribute('d',d)
  const txt = (id,str) => { const el=find('#'+id); if(el.textContent!==str) el.textContent=str }
  const definitions = `<defs>
    <linearGradient id="steel" x2="0" y2="1"><stop stop-color="#878884"/><stop offset=".23" stop-color="#f8f8f4"/><stop offset=".42" stop-color="#d6d6cf"/><stop offset=".8" stop-color="#9c9f9d"/><stop offset="1" stop-color="#696d69"/></linearGradient>
    <linearGradient id="brass" x2="0" y2="1"><stop stop-color="#85562c"/><stop offset=".3" stop-color="#edce92"/><stop offset=".64" stop-color="#c5a16a"/><stop offset="1" stop-color="#735331"/></linearGradient>
    <pattern id="hatch" width="6" height="6" patternUnits="userSpaceOnUse"><path d="M0 6L6 0" stroke="#9c8d76" stroke-width="1" opacity=".6"/></pattern>
    <marker id="tip" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path d="M0 0L6 3L0 6Z" fill="#a02d24"/></marker>
    </defs>`
  const disk = `<circle cx="168" cy="132" r="111" fill="#cdc7b8" stroke="#383630"/>
    <circle id="face" cx="168" cy="132" r="106" fill="#353637"/>
    <g id="revolve"><path d="M168 29V41" stroke="#eab275" stroke-width="4"/>
    <path id="track" stroke="#fffaf0" stroke-width="1.7" fill="none"/></g>
    <circle cx="168" cy="132" r="14" class="metal"/><circle cx="168" cy="132" r="5" class="ink"/>
    <path d="M81 53A119 119 0 0 0 57 176" class="direction"/>
    <g id="disc-arm"><path d="M0 0H98" stroke="#353430" stroke-width="9"/><path d="M0 -1H98" stroke="#e1bb81" stroke-width="4"/>
    <circle r="7" class="point"/><rect x="94" y="-15" width="16" height="30" class="metal"/></g>
    <text x="304" y="50" id="disc-label"></text><path d="M297 54H269L248 76" class="leader"/>
    <text id="disc-action" x="304" y="197">Point</text><path id="pointer" class="leader"/>`
  const wheel = x => `<g transform="translate(${x} 173)">
    <circle r="42" class="metal"/><circle r="35" fill="#faf6ed" stroke="#333"/>
    <g class="roller"><path d="M-35 0H35M0 -35V35" stroke="#635f56" stroke-width="6"/>
    <circle cx="0" cy="-31" r="4" class="ink"/></g>
    <circle r="11" class="brass"/><circle r="4" class="ink"/></g>`
  const strip = `${wheel(87)}${wheel(353)}
    <path d="M10 131H430" stroke="#a97e48" stroke-width="10"/>
    <path d="M10 129H430" stroke="#eed3a0" stroke-width="6"/>
    <path id="feed" d="M10 132H430" stroke="#725529" stroke-width="2" stroke-dasharray="5 14"/>
    <path id="paper-marks" fill="none" stroke="#a02d24" stroke-width="2.4"/>
    <g id="paper-head"><rect x="167" y="60" width="106" height="15" rx="4" class="metal"/>
    <path d="M162 61Q195 53 202 24H238Q245 53 278 61Z" fill="url(#brass)" stroke="#3f3527"/>
    <path id="paper-membrane" class="wire"/><path id="paper-pin" class="wire"/>
    <circle id="paper-point" cx="220" r="5" class="point"/></g>
    <path id="paper-direction" d="M278 174H162" class="direction"/><text x="220" y="200" text-anchor="middle">Feed</text>
    <path d="M42 91H84L114 124" class="leader"/><text x="42" y="82">Waxed strip</text>
    <text x="305" y="63" id="head-label"></text><path d="M299 70H270" class="leader"/>
    <text x="220" y="246" text-anchor="middle">Rollers move the paper</text>`
  const drum = `<rect x="34" y="221" width="328" height="12" rx="2" class="ink"/>
    <rect x="8" y="139" width="362" height="16" rx="3" class="metal"/>
    <path id="threads" stroke="#4b4944" stroke-width="1.25" d="M14 140l-5 14 M29 140l-5 14 M44 140l-5 14 M59 140l-5 14 M74 140l-5 14 M89 140l-5 14 M104 140l-5 14"/>
    <g id="drum">
      <rect x="139" y="89" width="165" height="116" rx="4" class="metal"/>
      <path id="helix" stroke="#444843" stroke-width="1" fill="none"/>
      <path id="written" fill="none" stroke="#9e2d25" stroke-width="2.1" stroke-linecap="round"/>
      <path id="seam" fill="none" stroke="#fff" stroke-width="2.4"/>
      <path d="M139 88V206M304 88V206" stroke="#4b453b" stroke-width="5"/>
      <path d="M139 90V204M304 90V204" stroke="url(#brass)" stroke-width="3"/>
    </g>
    <g fill="url(#brass)" stroke="#39352f">${[55,329].map(x=>`<path transform="translate(${x} 0)" d="M-18 221L-8 161H-13V131H13V161H8L18 221Z"/><circle cx="${x}" cy="147" r="6" class="metal"/>`).join('')}</g>
    <path id="crank" stroke="#423c30" stroke-width="8" stroke-linecap="round"/>
    <circle cx="370" cy="147" r="9" class="brass"/>
    <g id="handle"><rect x="-5" y="-7" width="37" height="14" rx="5" class="brass"/><circle r="5" class="ink"/></g>
    <g id="foil-head" transform="translate(190 0)">
      <path d="M-39 37Q-21 29 -15 12H15Q21 29 39 37Z" class="brass"/>
      <rect x="-41" y="37" width="82" height="13" rx="3" class="metal"/>
      <path id="foil-pin" class="wire"/><circle id="foil-point" r="5" class="point"/>
    </g>
    <text x="12" y="69">Screw</text><path d="M42 76L28 133" class="leader"/>
    <text x="252" y="35" id="head-label"></text><path d="M249 40L230 43" class="leader"/>
    <text x="364" y="65">Crank</text>
    <path id="slide" d="M254 251H151" class="direction"/>
    <text x="141" y="257" text-anchor="end">Travel</text>`
  machine.innerHTML=definitions+(cros?disk:paper?strip:drum)
  detail.innerHTML=`<defs><clipPath id="window"><rect x="14" y="0" width="412" height="242"/></clipPath></defs>
    <g clip-path="url(#window)">
      <path id="base" fill="${cros?'#343536':paper?'#e4cca4':'url(#steel)'}"/>
      <path id="cutaway" fill="url(#hatch)"/>
      <path id="trace-shadow" fill="none" stroke="#514f48" stroke-width="10"/>
      <path id="trace" fill="none" stroke-width="3"/>
      <path id="ticks" stroke-width="3" stroke-dasharray="2 16"/>
    </g>
    <g id="copy-strip" opacity="0">
      <rect x="14" y="42" width="412" height="66" fill="#343536"/>
      <path id="copy-line" fill="none" stroke="#fff7dc" stroke-width="3"/>
      <path d="M55 116V144" class="direction"/><path d="M220 116V144" class="direction"/><path d="M385 116V144" class="direction"/>
    </g>
    <g id="close-head">
      <path d="M132 91H144V115H132ZM296 91H308V115H296Z" class="brass"/>
      <path d="M144 103H296" stroke="#908b7d" stroke-dasharray="3 4"/>
      <g id="air" class="wire">${[0,1,2].map(()=>'<path/>').join('')}</g>
      <path id="membrane" class="wire"/>
      <g id="needle"><path d="M213 103H227L223 172L220 187L217 172Z" class="brass"/>
      <circle cx="220" cy="103" r="5" class="ink"/><circle cx="220" cy="187" r="5" class="point"/></g>
      <text x="13" y="74">Diaphragm</text><path id="mem-label" class="leader"/>
      <text x="312" y="137" id="stylus"></text><path id="stylus-label" class="leader"/>
    </g>
    <text x="220" y="22" text-anchor="middle" id="air-label"></text>
    <path d="M245 252H169" class="direction" id="transport"/>
    <text x="14" y="258" id="surface"></text>`

  const spiral = u => {
    const r = 97 - 65*u + 4.5*wave(u)
    return pos(168+r*Math.cos(3*tau*u),132+r*Math.sin(3*tau*u))
  }
  function showDisc(u,phase,transfer) {
    const hard=phase===2||transfer>=.5
    const length=phase===0?u:1
    const x=168+97-65*u+4.5*wave(u)
    line('track',path(Math.max(1,Math.ceil(800*length)),t=>spiral(length*t)))
    find('#revolve').setAttribute('transform',`rotate(${-1080*u} 168 132)`)
    find('#face').setAttribute('fill',hard?'url(#steel)':'#353637')
    find('#track').setAttribute('stroke',hard?'#493c31':'#fffaf0')
    find('#disc-arm').style.opacity=phase===1?0:1
    find('#pointer').style.opacity=phase===1?0:1
    move('disc-arm',x,132)
    line('pointer',`M302 185L${x} 140`)
    txt('disc-label',hard?'Hard copy':'Soot layer')
    txt('disc-action',phase===1?'Copying':'Point')
  }
  function showPaper(u,phase,lift) {
    const offset=760*u
    for(const wheel of host.querySelectorAll('.roller')) wheel.setAttribute('transform',`rotate(${-offset/42*360/tau})`)
    find('#feed').setAttribute('stroke-dashoffset',-offset)
    const start=Math.max(0,u-210/760),stop=phase===0?u:Math.min(1,u+210/760)
    line('paper-marks',path(220,t=>{
      const v=start+t*(stop-start)
      return pos(220+(v-u)*760,128+2.4*wave(v))
    }))
    const tip=128+2.4*wave(u)*(phase===1?0:1)
    move('paper-head',0,-lift*.7)
    line('paper-pin',`M220 ${tip-51}V${tip}`)
    line('paper-membrane',`M168 75Q220 ${2*(tip-51)-75} 272 75`)
    find('#paper-point').setAttribute('cy',tip)
    find('#paper-direction').setAttribute('d',phase===1?'M162 174H278':'M278 174H162')
    txt('head-label',phase===2?'Reader':'Recorder')
  }
  function showFoil(u,phase,lift) {
    const turns=4*u, angle=tau*turns
    move('drum',-15*turns)
    // The screw and the helical support have equal pitch. Top contact stays at x=190.
    let cuts='', written=''
    for(let k=-8;k<=8;k++) {
      const x=190+15*(turns+k)
      const lo=Math.max(0,(x-301)/15),hi=Math.min(.5,(x-142)/15)
      // The material at contact was written k turns earlier on each visible arc.
      const first=Math.max(lo,turns+k-(phase===0?turns:4))
      const last=Math.min(hi,turns+k)
      if(last>first) written+=path(32,t=>{
        const v=first+t*(last-first)
        return pos(x-15*v,147-58*Math.cos(tau*v))
      })
      if(hi>lo) cuts+=path(24,t=>{
        const v=lo+t*(hi-lo)
        return pos(x-15*v,147-58*Math.cos(tau*v))
      })
    }
    line('helix',cuts)
    line('written',written)
    line('seam',Math.sin(angle)>0?`M143 ${147-58*Math.cos(angle)}H300`:'')
    const x=370+15*Math.sin(angle),y=147-54*Math.cos(angle)
    line('crank',`M370 147L${x} ${y}`)
    move('handle',x,y)
    move('foil-head',190,-lift*.36)
    const tip=90+2*(phase===1?0:wave(u))
    line('foil-pin',`M0 50V${tip}`)
    find('#foil-point').setAttribute('cy',tip)
    line('slide',phase===1?'M151 251H254':'M254 251H151')
    txt('head-label',phase===2?'Playback head':'Recording head')
  }
  function closeup(u,phase,transfer,lift) {
    const hard=cros&&phase>0
    const d=phase===1?0:14*wave(u)
    const offset=16*54*u
    const start=Math.max(0,u-206/864),stop=phase===0?u:Math.min(1,u+206/864)
    const mark=path(240,t=>{
      const v=start+t*(stop-start)
      return pos(220+864*(v-u),187+14*wave(v))
    })
    const left=220+864*(start-u),right=220+864*(stop-u)
    const border=`M14 166H${left}L${mark.slice(1)}V166H426V231H14Z`
    find('#copy-strip').style.opacity=cros&&phase===1?1:0
    if(cros&&phase===1) {
      line('copy-line',mark)
      move('copy-line',0,-112)
      find('#copy-line').setAttribute('clip-path','url(#window)')
    }
    line('base',cros?'M14 155H426V231H14Z':border)
    find('#base').setAttribute('fill',cros?(hard?'url(#steel)':'#343536'):paper?'#e4cca4':'url(#steel)')
    line('cutaway',paper?border:'')
    line('trace-shadow',hard?mark:'')
    line('trace',mark)
    find('#trace').setAttribute('stroke',cros?(hard?'#e4dfce':'#fff7dc'):'#9e2d25')
    line('ticks',`M${14-(offset%18)} 222H426`)
    find('#ticks').setAttribute('stroke',cros&&!hard?'#cec6b3':'#655c4d')
    move('close-head',0,-lift)
    move('needle',0,d)
    line('membrane',`M144 103Q220 ${103+2*d} 296 103`)
    line('mem-label',`M105 79L169 ${102+.55*d}`)
    line('stylus-label',`M305 132L226 ${141+d}`)
    txt('stylus',phase===2?'Follower':'Point')
    txt('surface',cros?(hard?'Groove':'Soot'):paper?'Waxed paper':'Foil')
    txt('air-label',phase===1?(cros?'Photographic transfer':'Point lifted'):phase===0?'Sound in ↓':'Sound out ↑')
    find('#close-head').style.opacity=cros&&phase===1?0:1
    find('#air').style.opacity=phase===1?0:1
    const airPhase=(16*u)%1
    find('#air').querySelectorAll('path').forEach((arc,k)=>{
      const f=(k+airPhase)/3
      const y=phase===0?28+50*f:78-50*f
      const r=phase===0?25+18*f:25+23*f
      arc.setAttribute('d',`M${220-r} ${y}q${r} ${phase===0?12:-12} ${2*r} 0`)
      arc.style.opacity=Math.sin(Math.PI*f)
    })
    line('transport',phase===1?(cros?'':'M169 252H245'):'M245 252H169')
  }

  const starts=[0,8,11]
  let t=cros?4.85:4.18,preview=true,running=false,last=0,raf,active=-1
  function draw() {
    const phase=t<8?0:t<11?1:2
    const transfer=phase===1?(t-8)/3:0
    const lift=phase===1?Math.min(1,transfer*6,(1-transfer)*6)*34:0
    const u=phase===1?1-Math.min(1,Math.max(0,transfer*1.5-.25)):(t-starts[phase])/8
    if (active!==phase) {
      parts.forEach((button,i)=>{
        button.setAttribute('aria-pressed',i===phase)
        copy[i].hidden=i!==phase
      })
      active=phase
    }
    host.frame3D={u,phase,transfer}
    host.render3D?.(host.frame3D)
    if(!host.render3D||!find('.demo-drawings').hidden) {
      if(cros) showDisc(u,phase,transfer)
      else if(paper) showPaper(u,phase,lift)
      else showFoil(u,phase,lift)
      closeup(u,phase,transfer,lift)
    }
    range.value=Math.round(t*100)
    range.setAttribute('aria-valuetext',parts[phase].textContent.trim()+' · '+Math.round(100*(phase===1?transfer:u))+'%')
  }
  host.addEventListener("flatview",draw)
  function frame(now) {
    if(!running)return
    const dt=Math.max(0,Math.min(.08,(now-last)/1000))
    last=now
    t=Math.min(19,t+dt*(t>=11?Number(speed.value):t>=8 ? .5 : 1))
    draw()
    if(t>=19) pause()
    else raf=requestAnimationFrame(frame)
  }
  function pause() {
    running=false
    cancelAnimationFrame(raf)
    toggle.textContent=t>=19?'↺ Replay':t===0||preview?'▶ Animate':'▶ Resume'
  }
  function play() {
    if(t>=19||preview)t=0
    preview=false
    last=performance.now()
    running=true
    toggle.textContent='Ⅱ Pause'
    raf=requestAnimationFrame(frame)
  }
  toggle.onclick=()=>running?pause():play()
  find('.demo-reset').onclick=()=>{preview=false;t=0;pause();draw()}
  range.oninput=()=>{preview=false;t=Number(range.value)/100;pause();draw()}
  parts.forEach((button,i)=>button.onclick=()=>{
    preview=false
    t=starts[i]
    draw()
    if(!running)play()
  })
  document.addEventListener('visibilitychange',()=>{if(document.hidden) {pause();stopTone()}})
  window.addEventListener('pagehide',()=>{pause();stopTone()})

  const hear=find('.demo-listen button')
  let context, sound, endTimer
  function stopTone() {
    clearTimeout(endTimer)
    if(sound){sound.disconnect();sound=null}
    hear.textContent='Hear example'
  }
  function pitch() {
    const ratio=Number(speed.value)
    find('.pitch').textContent=`220 Hz → ${ratio*220} Hz · ${ratio===1?'same pitch':ratio===2?'one octave higher':ratio===.5?'one octave lower':'higher pitch'}`
  }
  speed.onchange=()=>{stopTone();pitch()}
  document.addEventListener('play',stopTone,true)
  hear.onclick=async()=>{
    document.querySelectorAll('audio').forEach(a=>a.pause())
    if(sound){stopTone();return}
    try {
      context ||= new (window.AudioContext||window.webkitAudioContext)()
      await context.resume()
      if(sound||document.hidden)return
      const bus=context.createGain()
      sound=bus
      bus.connect(context.destination)
      const start=context.currentTime+.04
      const ratio=Number(speed.value)
      // Replay precisely the same samples at the selected transport rate.
      const rate=context.sampleRate
      const sample=context.createBuffer(1,rate,rate), a=sample.getChannelData(0)
      for(let i=0;i<a.length;i++){
        a[i]=.095*Math.min(1,i/(rate*.025),(a.length-i)/(rate*.04))*Math.sin(220*tau*i/rate)
      }
      for(const [delay,speed] of [[0,1],[1.28,ratio]]){
        const src=context.createBufferSource()
        src.buffer=sample
        src.playbackRate.value=speed
        src.connect(bus)
        src.start(start+delay)
      }
      hear.textContent='Stop sound'
      endTimer=setTimeout(stopTone,1340+1000/ratio)
    }catch{stopTone();find('.pitch').textContent='Your browser could not play the example.'}
  }
  draw()
  pitch()
  host.querySelectorAll('.demo-steps,.demo-bar,.demo-drawings,.demo-listen').forEach(el=>el.hidden=false)
  host.classList.add('ready')
})()
