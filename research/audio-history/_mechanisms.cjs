// Original explanatory models for the 1877 and 1878 catalogue entries.
const sources = [
  ['Charles Cros · 1877 proposal, French text and Patrick Feaster’s translation','https://www.phonozoic.net/primtexts/n0130.htm'],
  ['Thomas A. Edison Papers, Rutgers University · Inventing Sound Recording','https://edison.rutgers.edu/life-of-edison/biographical-essays/tinfoil-phonograph/inventing-sound-recording'],
  ['T. A. Edison · US patent 200,521, 19 February 1878, description and drawings','https://patents.google.com/patent/US200521A/en']
]
// One demonstration per mechanism. Later uses link to its original story.
const lab=require('./_studies.cjs')
const references = lab.references
const cases = {
  ...lab.studies,
  'hughes-carbon': {
    signal:'carbon',heading:'How does sound set the board vibrating?',scope:'Hughes · Carbon contact',
    views:['Sound, board and contact','Current through the receiver'],
    steps:[
      ['Sound','Air pressure rises and falls as sound reaches the board. Watch its blue edge move against the fixed guide. The upright carbon moves with the board. The hanging rod’s inertia changes how firmly the two rods press together.'],
      ['Conduct','As the contact tightens, resistance falls and the battery drives more current through the circuit. A larger red patch marks a firmer contact. Compare the current trace in 2D.'],
      ['Listen','Changing current varies the magnetic pull on the receiver diaphragm. The diaphragm moves the air. Fix the contact and watch the receiver stop.']
    ],
    note:'Toggle the incoming sound to compare motion with rest. All three processes happen together. The model highlights each in turn. The crossing rods follow the museum description. The supports, scale and circuit are illustrative.',
    credit:[]
  },
  'hughes-nails': {
    signal:'nails',heading:'What did three nails demonstrate?',scope:'Hughes · Two junctions',
    views:['Across the two contacts','Current through the receiver'],
    steps:[
      ['Bridge','Two nails lie parallel on a board. The loose nail across them makes two junctions. Follow the path from one lead to the other through both red marks.'],
      ['Vibrate','Sound makes the board vibrate under the loose nail. A change in contact pressure at either crossing changes the total resistance of the loop.'],
      ['Listen','A changing current drives the receiver. Choose Open to lift the bridge. Both contacts disappear and the receiver goes quiet. Choose Light to restore transmission.']
    ],
    note:'The three stages highlight simultaneous effects. The crossed nails illustrate the published contact arrangement. The museum dates its example to 1875–80 and qualifies its attribution.',
    credit:[]
  },
  'smith-magnetism': {
    signal:'smith',heading:'Can a thread hold a sound without a groove?',scope:'1878 experiments · 1888 proposal',
    views:['Moving carrier and recording head','Magnetization and induced voltage'],
    steps:[
      ['Voice in','Sound moves the microphone diaphragm. Its motion changes the battery current, which changes the coil’s magnetic field. Steel moving through the field retains a magnetic pattern. Darker red means stronger magnetization.'],
      ['Rewind','Disconnect the writing current and wind back. The coloured pattern stays on the carrier. The surface has no dents for a needle to follow.'],
      ['Voice out','The coil now feeds an earpiece. Changing magnetic flux produces a voltage that can move its diaphragm. The induced voltage is strongest where the pattern changes fastest. Compare the two curves in 2D.']
    ],
    note:'Two schematic interpretations of the published drawings. The colours reveal an invisible property. There is no known 1878 playback to hear. This simulation assumes the signal can be amplified.',
    credit:[]
  },
  cros: {
    heading:'How does a groove turn back into sound?',
    scope:'1877 proposal · interactive model',
    views:['Disc from above','Track from above'],
    steps:[
      ['Trace','Sound pushes and pulls a thin membrane called a diaphragm. The rod carries that sideways motion to the red point. It brushes a wavy line through soot as the disc turns and slides across the table.'],
      ['Transfer','A line in soot is too fragile to steer a needle. Cros proposed copying its shape photographically into hard material. Here the pale line becomes a recessed groove.'],
      ['Follow','Now the groove walls steer the red point sideways. The rod pushes and pulls the diaphragm. Its vibrations move the air, recreating the sound. The rotating disc supplies the energy.']
    ],
    note:'This model interprets Cros’s proposal. The support and linkage are illustrative. The transfer step shows the shape being copied, with the two surfaces separated for comparison.',
    credit:[0]
  },
  'edison-paper': {
    heading:'How does paper remember a voice?',
    scope:'July experiment · simplified model',
    views:['Strip from the side','Depth of the mark'],
    steps:[
      ['Emboss','Sound pressure bends a thin membrane called a diaphragm. A point attached to its centre presses into waxed paper. Stronger inward motion leaves a deeper dent.'],
      ['Return','Lift the point and bring the strip back to the start. The dents stay in the paper. Without the moving strip, every vibration would press on the same spot.'],
      ['Read','Imagine a light point riding over the dents. The paper pushes it up and lets it drop. That motion would shake the diaphragm and send pressure waves into the air.']
    ],
    note:'Edison described making impressions in paraffined paper. The rollers illustrate the feed. Red marks the recorded track. The cutaway shows a slice along it. Playback illustrates the idea. The July notes establish that the point left impressions.',
    credit:[1]
  },
  'edison-tinfoil': {
    heading:'Why does the cylinder slide as it turns?',
    scope:'December machine · simplified model',
    views:['Cylinder from the side','Depth of the mark'],
    steps:[
      ['Record','Turn the crank. The threaded shaft slides the cylinder one groove spacing per turn. Sound flexes a thin diaphragm, making its point press the foil into the groove at varying depths.'],
      ['Return','Lift the recording point and turn the crank back. The screw brings the beginning of the same track under the head. The dents stay in the foil.'],
      ['Play back','A second point follows the dents. Each change in depth moves the playback diaphragm, which sets the air vibrating again. The crank supplies the energy.']
    ],
    note:'The screw sets the path. The red line follows the recorded track. The dents in the foil carry the sound. The model shows the two heads in turn at one position. The cutaway unrolls a length of foil along the track.',
    credit:[1,2]
  }
}
const viewer = (slug,item) => `<div class="cros-view" hidden>
      <div class="view-tools" role="group" aria-label="Viewing angle">
        <button type="button" aria-pressed="true">${['berliner-contact','carbon-button','hunnings-granules'].includes(slug)?'Follow steps':'Whole machine'}</button>
        <button type="button" aria-pressed="false">${item.focus|| (item.signal==='smith'?'Coil close-up':item.signal?'Contacts':'Point close-up')}</button>
        <button type="button" aria-pressed="false">From above</button>
        ${slug==='cros'||item.focus?'':`<button type="button" aria-pressed="false">${item.signal==='smith'?'Pattern':item.signal?'Receiver':'Cutaway'}</button>`}${item.signal&&item.signal!=='smith'?'<button type="button" aria-pressed="false">Board</button>':''}<button type="button" aria-pressed="false">${item.focus?'Still':'2D'}</button>
      </div>
      <div class="stage3">
        <canvas tabindex="0" role="img" aria-label="Rotatable model of ${item.focus?slug.replaceAll('-',' '):slug==='cros'?'Cros’s sound reproducer':slug==='edison-paper'?'Edison’s paper strip':item.signal==='smith'?'Smith’s magnetic thread':item.signal?'Hughes’s microphone':'Edison’s tinfoil phonograph'}. Use arrow keys to turn the view, plus or minus to zoom, Home to reset." aria-describedby="step-copy"></canvas>
        <svg aria-hidden="true" class="leaders"></svg>
        <div class="labels3" aria-hidden="true"></div>
        <div class="orbit-tools">
          <button type="button" aria-label="Zoom in">+</button>
          <button type="button" aria-label="Zoom out">−</button>
          <button type="button" aria-label="Reset camera">⌂</button>
        </div>
        <span class="drag-tip">Drag to rotate</span>
      </div>
      <div class="cros-cue" aria-live="polite"></div>
    </div>`
const experiments={
 'dt48':['How does a gap under the pad change a voice?','Pad seal','360:Loose|130:Small gap|25:Close fit','Play the original, then listen for the loss of low notes as you loosen the seal. A simple high-pass filter models air escaping from the cavity. The cutoff values illustrate the effect and do not measure a DT 48.'],
 'abbey-recording':['How do reflections blur speech?','Reflection delay','80:80 ms|170:170 ms|320:320 ms','The model adds three fading copies of the same words. Listen to the ends of “two” and “three” as the delay increases. The delays are illustrative, independent of the actual abbey acoustics.'],
 'blumlein':['Where is the voice between the speakers?','Level balance','sweep:Left to right|left:Left|centre:Centre|right:Right','On headphones, follow the count from left to right. Equal contributions place a voice in the middle. This level demonstration isolates one stereo cue.'],
 'rca-ribbon':['What does a side null sound like?','Angle to the front','75:75°|0:Front · 0°|45:45°|90:Side · 90°|180:Rear · 180°','The ideal figure of eight scales pressure by the cosine of the angle. The front and rear sound equally loud in isolation despite reversed polarity. At 90° the model cancels the direct signal completely.'],
 'reeves-pcm':['How many levels can you hear?','Resolution','3:3 bits · 8 levels|2:2 bits · 4 levels|5:5 bits · 32 levels|8:8 bits · 256 levels','Listen for roughness on the quieter syllables as the number of available values falls. The simulation rounds to evenly spaced levels and keeps the timing fixed.'],
 'les-paul-lover':['What happens on another pass?','Second part','2:Double speed|1.5:One and a half times|0.5:Half speed','A second copy enters a quarter of a second late. Changing its speed alters both register and rhythm. The voice illustrates layering without reproducing the guitar arrangement.'],
 'rca-lp':['What if the player is set to 45?','Player speed','45:45 rpm|33.333333:33⅓ rpm|78:78 rpm','This voice represents a 33⅓ rpm record. The speed ratio sets both the frequency shift and how soon the fourth word arrives.']
}
function experiment(slug){
 const [title,control,options,tip]=experiments[slug]
 const select=options.split('|').map(pair=>{
   const [value,name]=pair.split(':')
   return `<option value="${value}">${name}</option>`
 }).join('')
 return `<div id="speech" class="speech" data-experiment="${slug}"><h3>${title}</h3><p>${tip}</p>
   <div class="demo-listen"><label>${control} <select>${select}</select></label>
   <button type="button" data-voice="source">▶ Original voice</button><button type="button" data-voice="model">▶ Play simulation</button><span role="status"></span></div>
   <small>Modern voice study · “One, two, three, four” · Jackson, <a class="under" href="https://github.com/Jakobovski/free-spoken-digit-dataset">Free Spoken Digit Dataset</a>. Takes 1–4, sample 0, joined, level adjusted and processed here. Original and adapted audio under <a class="under" href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>. <a class="under" href="../media/voice-study.wav">Voice WAV</a></small>
 </div>`
}

const listening={
 'hughes-carbon':'One loose junction changes resistance as the board vibrates. Compare the roughness of the same words through the <a class="under" href="hughes-nails.html#speech">two nail contacts</a>.',
 'hughes-nails':'Listen for a rough edge on the louder syllables. In this model two contacts in series respond unequally and one can briefly lose contact. Compare the <a class="under" href="hughes-carbon.html#speech">single carbon junction</a>.',
 'berliner-contact':'One moving metal contact can break briefly on a strong outward swing. Try the screw settings above.',
 'carbon-button':'A compressed button varies the current. The induction coil passes the changes to the receiver.',
 'hunnings-granules':'Several paths conduct together. Choose Packed to hear how little of the voice survives when the resistance barely varies.',
 'smith-magnetism':'The model reads changes in magnetization and boosts the weak result. Change playback speed above and listen again.'
}
function speech(slug){
 if(experiments[slug])return experiment(slug)
 if(!listening[slug])return ''
 return `<div class="speech" id="speech"><h3>Listen to the same voice</h3>
 <div class="demo-listen"><button type="button" data-voice="source">▶ Original voice</button><button type="button" data-voice="model">▶ Simulated receiver</button><span role="status"></span></div>
 <p>${listening[slug]}</p>
 <small>“One, two, three, four” · Modern speech through an illustrative model with a limited frequency range. The settings are estimates. The simulation cannot establish how the historical device sounded.</small>
 <small>Jackson · <a class="under" href="https://github.com/Jakobovski/free-spoken-digit-dataset">Free Spoken Digit Dataset</a> · Takes 1–4, sample 0, joined, level adjusted and processed here. Source and adapted audio under <a class="under" href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>. <a class="under" href="../media/voice-study.wav">Voice WAV</a></small></div>`
}
function render(slug){
  const item=cases[slug]
  if(!item)return experiments[slug]?experiment(slug):''
  if(item.focus)return lab.render(slug,viewer).replace('</section>',speech(slug)+'</section>')
  const mic=item.signal && item.signal!=='smith'
  return `<section id="mechanism" aria-labelledby="how-title" data-model="${slug}">

    <div class="demo-heading"><h2 id="how-title">${item.heading}</h2><span>${item.scope}</span></div>
    ${slug==='hughes-nails'?'<p class="source-note">Did the nails work better? Hughes compared them with Edison’s telephone. He reported no measured advantage over his own carbon pencil. <a class="under" href="#hughes-letter">Read the comparison ↓</a></p>':''}
    ${item.signal==='smith'?'<p class="source-note">Follow the two circuits in <a class="under" href="#iles">George Iles’s drawing ↓</a>. Switch from Smith’s thread inside a coil to Poulsen’s later steel wire beneath two pole tips. Each circuit appears when it is connected.</p><div class="setting" hidden><label>Recording head <select id="carrier"><option value="smith">Smith · 1888 thread</option><option value="iles">Iles · 1907 wire</option></select></label></div>':''}
    <div class="demo-steps" role="group" aria-label="Jump to a step" hidden>
      ${item.steps.map(([label],i)=>`<button type="button" aria-pressed="${i===0}"><span>0${i+1}</span> ${label}</button>`).join('')}
    </div>
    ${viewer(slug,item)}<div class="demo-drawings" hidden>${item.views.map((name,i)=>`<figure><figcaption>${name}</figcaption><svg viewBox="0 0 440 270" role="img" aria-label="${name}" aria-describedby="step-copy"></svg></figure>`).join('')}</div>
    <div class="demo-bar" hidden>
      <button type="button" class="demo-start">▶ Animate</button>
      ${mic?'<button type="button" class="sound-input" aria-pressed="true">Waves on</button>':''}<input type="range" min="0" max="1900" value="0" aria-label="Animation position">
      <button type="button" class="demo-reset" aria-label="Return to the start" title="Return to the start">↺</button>
    </div>
    <div class="demo-text">
      <div><ol id="step-copy" aria-live="polite" aria-atomic="true">${item.steps.map(([title,body])=>`<li><b>${title}.</b> ${body}</li>`).join('')}</ol>
      <small>${item.note} Motion is slowed and enlarged.</small></div>
      <div class="demo-listen condition" hidden>
        ${mic?`<label>Contact pressure <select><option value="light">Light</option><option value="fixed">Fixed</option><option value="open">Open</option></select></label>`:`<label>Playback speed <select><option value="0.5">½×</option><option value="1" selected>1×</option><option value="1.5">1½×</option><option value="2">2×</option></select></label>`}
        <small class="pitch" aria-live="polite"></small>
        ${mic?'<button class="play-setting" type="button">▶ Hear this setting</button>':''}
      </div>
    </div>
    ${speech(slug)}
  </section>`
}
module.exports={render,cases,sources,references,stills:lab.stills}
