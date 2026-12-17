// The source and receiver share one local speech recording. Relative changes
// only. No measured transfer functions survive for the devices modelled here.
;(()=>{
 const lab=document.querySelector('[data-experiment]')
 const host=lab||document.getElementById('mechanism')
 const slug=host.dataset.experiment||host.dataset.model
 const status=host.querySelector('[role=status]')
 const preview=host.querySelector('.play-setting')
 const output=host.querySelector('[data-voice=model]')
 function updatePreview(){
   if(!preview)return
   const off=setting.value!=='light'||host.querySelector('.sound-input[aria-pressed=false]')
   preview.disabled=Boolean(off)
   preview.textContent=off?'Receiver silent':active===output?'■ Stop voice':'▶ Hear this setting'
   output.disabled=Boolean(off)
 }
 if(preview)preview.onclick=()=>output.click()
 const setting=host.querySelector('select:not(#carrier)')
 const smith=slug==='smith-magnetism', grains=slug==='hunnings-granules'
 let context,source,active,recording
 function stop(){
   if(source){source.onended=null;source.stop();source=null}
   if(active)active.textContent=active.dataset.label
   status.textContent=''
   active=null
   updatePreview()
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
 function processSpeech(input,mode){
   const rate=input.sampleRate, x=input.getChannelData(0)
   const stereo=slug==='blumlein',echo=slug==='abbey-recording',layers=slug==='les-paul-lover'
   const delay=Math.round(rate*(echo?Number(mode)/1000:.25))
   const length=echo?x.length+3*delay:layers?Math.max(x.length,delay+Math.ceil(x.length/Number(mode))):x.length
   const result=context.createBuffer(stereo?2:1,length,rate)
   const y=result.getChannelData(0),z=stereo?result.getChannelData(1):null
   if(slug==='dt48'){
     // Simple leak model. The low-frequency component escapes through the gap.
     const decay=Math.exp(-2*Math.PI*Number(mode)/rate)
     let low=0
     for(let i=0;i<length;i++){
       low=decay*low+(1-decay)*x[i]
       y[i]=x[i]-low
     }
     return result
   }
   for(let i=0;i<length;i++){
     const p=x[i]||0
     if(echo)y[i]=.62*p+.34*(x[i-delay]||0)+.22*(x[i-2*delay]||0)+.13*(x[i-3*delay]||0)
     if(layers)y[i]=.64*p+.50*(x[Math.round((i-delay)*Number(mode))]||0)
     if(slug==='rca-ribbon')y[i]=p*Math.cos(Number(mode)*Math.PI/180)
     if(slug==='reeves-pcm'){
       const levels=2**Number(mode)
       y[i]=Math.max(-1,Math.min(1-2/levels,Math.round(p*levels/2)*2/levels))
     }
     if(stereo){
       const fraction=mode==='sweep'?i/length:mode==='left'?0:mode==='centre'?.5:1
       y[i]=p*Math.cos(Math.PI*fraction/2)
       z[i]=p*Math.sin(Math.PI*fraction/2)
     }
   }
   return result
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
     if(model&&slug==='rca-ribbon'&&mode==='90'){
       status.textContent='Side null · equal pressures cancel. Select another angle to hear the voice.'
       return
     }
     active=button
     updatePreview()
     button.textContent='■ Stop'
     try{
       context ||= new (window.AudioContext||window.webkitAudioContext)()
       await context.resume()
       recording ||= fetch('../media/voice-study.wav').then(r=>r.arrayBuffer()).then(b=>context.decodeAudioData(b))
       const input=await recording
       if(active!==button||source)return
       source=context.createBufferSource()
       source.buffer=!model?input:lab?(slug==='rca-lp'?input:processSpeech(input,mode)):simulate(input,mode==='fixed')
       if(model&&slug==='rca-lp')source.playbackRate.value=Number(mode)*.03
       if(model&&smith)source.playbackRate.value=Number(mode)
       const gain=context.createGain()
       gain.gain.value=.58
       if(model&&!lab){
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
 updatePreview()
})()
