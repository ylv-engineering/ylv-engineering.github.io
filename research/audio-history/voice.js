// The source and receiver share one local speech recording. Relative changes
// only. No measured transfer functions survive for the devices modelled here.
;(()=>{
 const host=document.getElementById('mechanism')
 const slug=host.dataset.model
 const status=host.querySelector('.speech [role=status]')
 const setting=host.querySelector('select:not(#carrier)')
 const smith=slug==='smith-magnetism', grains=slug==='hunnings-granules'
 let context,source,active,recording
 function stop(){
   if(source){source.onended=null;source.stop();source=null}
   if(active)active.textContent=active.dataset.label
   status.textContent=''
   active=null
 }
 // A fixed series load of one unit and a pressure-dependent junction.
 // Centre the output at the resting current. Model intermittent separation
 // at one of the two nail contacts on large negative excursions.
 function simulate(input,packed){
   const output=context.createBuffer(1,input.length,input.sampleRate)
   const x=input.getChannelData(0),y=output.getChannelData(0)
   for(let i=0;i<x.length;i++){
     const p=x[i],lag=x[Math.max(0,i-Math.round(.00025*input.sampleRate))]
     if(smith){
       y[i]=Math.tanh(1.7*(p-lag))
       continue
     }
     let resistance
     if(slug==='hughes-nails')resistance=p<-.26?Infinity:.5/(1+1.1*p)+.5/Math.max(.05,1+1.6*lag)
     else if(slug==='berliner-contact')resistance=p<-.41?Infinity:1/(1+1.85*p)
     else if(grains)resistance=1/(1+(packed?.12:1.1)*(.65*p+.35*lag))
     else resistance=1-(slug==='carbon-button'?.68:.95)*p
     y[i]=Math.tanh(3.5*(1/(1+resistance)-.5))
   }
   return output
 }
 for(const button of host.querySelectorAll('[data-voice]')){
   button.dataset.label=button.textContent
   button.onclick=async()=>{
     const same=active===button
     stop()
     if(same)return
     document.querySelectorAll('audio,video').forEach(el=>el.pause())
     const model=button.dataset.voice==='model', mode=setting.value
     if(model&&(mode==='open'||(!grains&&mode==='fixed')||host.querySelector('.sound-input[aria-pressed=false]'))){
       status.textContent=mode==='open'?'Silent · circuit open':'Silent · no change in current'
       return
     }
     active=button
     button.textContent='■ Stop'
     try{
       context ||= new (window.AudioContext||window.webkitAudioContext)()
       await context.resume()
       recording ||= fetch('../media/voice-study.wav').then(r=>r.arrayBuffer()).then(b=>context.decodeAudioData(b))
       const input=await recording
       if(active!==button||source)return
       source=context.createBufferSource()
       source.buffer=model?simulate(input,mode==='fixed'):input
       if(model&&smith)source.playbackRate.value=Number(mode)
       const gain=context.createGain()
       gain.gain.value=.58
       if(model){
         const lo=context.createBiquadFilter(),hi=context.createBiquadFilter()
         lo.type='highpass';lo.frequency.value=340
         hi.type='lowpass';hi.frequency.value=2150
         source.connect(lo).connect(hi).connect(gain)
       }else source.connect(gain)
       gain.connect(context.destination)
       source.onended=stop
       source.start()
       status.textContent=model?'Playing simulation':'Playing original'
     }catch{recording=null;stop();status.textContent='Playback unavailable. Open the voice WAV below.'}
   }
 }
 setting.addEventListener('change',stop)
 host.querySelector('.sound-input')?.addEventListener('click',stop)
 document.addEventListener('play',stop,true)
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()})
 window.addEventListener('pagehide',stop)
})()
