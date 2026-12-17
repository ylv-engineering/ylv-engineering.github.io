// Original explanatory models for the 1877 and 1878 catalogue entries.
const sources = [
  ['Charles Cros · 1877 proposal, French text and Patrick Feaster’s translation','https://www.phonozoic.net/primtexts/n0130.htm'],
  ['Thomas A. Edison Papers, Rutgers University · Inventing Sound Recording','https://edison.rutgers.edu/life-of-edison/biographical-essays/tinfoil-phonograph/inventing-sound-recording'],
  ['T. A. Edison · US patent 200,521, 19 February 1878, description and drawings','https://patents.google.com/patent/US200521A/en']
]
const cases = {
  'exhibition-phonograph': {
    heading:'Could the audience hear its own words again?',
    scope:'1878 · Exhibition model',
    views:['The operator’s crank','A slice through the foil'],
    steps:[
      ['Perform','A visitor speaks into the mouthpiece while the operator turns the crank. The diaphragm moves a point into soft foil. The screw shifts the cylinder so every turn has fresh foil to press against.'],
      ['Rewind','The operator lifts the recording head before winding back. With the point raised, the dents survive the return trip. The head must line up with the beginning of the track again.'],
      ['Replay','A light follower rides the dents and drives a second diaphragm. The flared opening helps the audience hear it. Try a faster crank speed, then compare the simulated tone with the surviving recording below.']
    ],
    note:'This model uses the tinfoil principle from the 1878 patent. It places the heads in turn above the same track. The cutaway straightens the spiral. The geometry is illustrative and the actual St. Louis machine is unidentified.',
    credit:[1,2]
  },
  'hughes-carbon': {
    signal:'carbon',heading:'How can a touch change a current?',scope:'Hughes · Carbon contact',
    views:['Pressure at the junction','Current through the receiver'],
    steps:[
      ['Vibrate','Watch the suspended carbon rod bear on the upright one. Tiny changes in pressure change the area where the two surfaces conduct. The rods can remain touching throughout.'],
      ['Conduct','As the contact tightens, resistance falls and the battery drives more current through the circuit. A larger red patch marks a firmer contact. Compare the current trace in 2D.'],
      ['Listen','Changing current varies the magnetic pull on the receiver diaphragm. The diaphragm moves the air. Try holding the contact fixed and listen for what disappears.']
    ],
    note:'All three processes happen together. The model highlights each in turn. The crossing rods follow the museum description. The supports, scale and circuit are illustrative.',
    credit:[]
  },
  'hughes-nails': {
    signal:'nails',heading:'Why does the third nail matter?',scope:'Hughes · Two junctions',
    views:['Across the two contacts','Current through the receiver'],
    steps:[
      ['Bridge','Two nails lie parallel on a board. The loose nail across them makes two junctions. Follow the path from one lead to the other through both red marks.'],
      ['Vibrate','When the board vibrates, the weight on each junction changes slightly. The two contact resistances add together. Both affect the current in the same loop.'],
      ['Listen','A changing current drives the receiver. Choose Open to lift the bridge. Both contacts disappear and the receiver goes quiet. Choose Light to restore transmission.']
    ],
    note:'The three stages highlight simultaneous effects. The crossed nails illustrate the published contact arrangement. The museum dates its example to 1875–80 and qualifies its attribution.',
    credit:[]
  },
  'smith-magnetism': {
    signal:'smith',heading:'Can a thread hold a sound without a groove?',scope:'1878 experiments · 1888 proposal',
    views:['Thread through the coil','Magnetization and induced voltage'],
    steps:[
      ['Write','A microphone current creates a varying magnetic field inside the coil. As the thread passes through, its steel particles retain different amounts of magnetization. Darker red means stronger magnetization.'],
      ['Rewind','Disconnect the writing current and wind the thread back. The coloured pattern stays with the thread. The surface has no dents for a needle to follow.'],
      ['Read','Passing the thread through the coil again changes the magnetic flux. The induced voltage is strongest where the pattern changes fastest. Compare the two curves in 2D.']
    ],
    note:'An idealized reading of Smith’s 1888 sketches. The colours reveal an invisible property. There is no known 1878 playback to hear. This simulation assumes the signal can be amplified.',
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
        <button type="button" aria-pressed="true">Whole machine</button>
        <button type="button" aria-pressed="false">${item.signal==='smith'?'Coil close-up':item.signal?'Contacts':'Point close-up'}</button>
        <button type="button" aria-pressed="false">From above</button>
        ${slug==='cros'?'':`<button type="button" aria-pressed="false">${item.signal==='smith'?'Thread':item.signal?'Receiver':'Cutaway'}</button>`}<button type="button" aria-pressed="false">2D</button>
      </div>
      <div class="stage3">
        <canvas tabindex="0" role="img" aria-label="Rotatable model of ${slug==='cros'?'Cros’s sound reproducer':slug==='edison-paper'?'Edison’s paper strip':item.signal==='smith'?'Smith’s magnetic thread':item.signal?'Hughes’s microphone':'Edison’s tinfoil phonograph'}. Use arrow keys to turn the view, plus or minus to zoom, Home to reset." aria-describedby="step-copy"></canvas>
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
function render(slug){
  const item=cases[slug]
  if(!item)return ''
  const mic=item.signal && item.signal!=='smith'
  return `<section id="mechanism" aria-labelledby="how-title" data-model="${slug}">
    ${slug==='exhibition-phonograph'?'<a href="#take-21" class="under">Listen to the original St. Louis foil ↓</a>':''}
    <div class="demo-heading"><h2 id="how-title">${item.heading}</h2><span>${item.scope}</span></div>
    <div class="demo-steps" role="group" aria-label="Jump to a step" hidden>
      ${item.steps.map(([label],i)=>`<button type="button" aria-pressed="${i===0}"><span>0${i+1}</span> ${label}</button>`).join('')}
    </div>
    ${viewer(slug,item)}<div class="demo-drawings" hidden>${item.views.map((name,i)=>`<figure><figcaption>${name}</figcaption><svg viewBox="0 0 440 270" role="img" aria-label="${name}" aria-describedby="step-copy"></svg></figure>`).join('')}</div>
    <div class="demo-bar" hidden>
      <button type="button" class="demo-start">▶ Animate</button>
      <input type="range" min="0" max="1900" value="0" aria-label="Animation position">
      <button type="button" class="demo-reset" aria-label="Return to the start" title="Return to the start">↺</button>
    </div>
    <div class="demo-text">
      <div><ol id="step-copy" aria-live="polite" aria-atomic="true">${item.steps.map(([title,body])=>`<li><b>${title}.</b> ${body}</li>`).join('')}</ol>
      <small>${item.note} Motion is slowed and enlarged.</small></div>
      <div class="demo-listen" hidden>
        ${mic?`<label>Contact <select><option value="light">Light</option><option value="fixed">Fixed</option><option value="open">Open</option></select></label>`:`<label>Playback speed <select><option value="0.5">½×</option><option value="1" selected>1×</option><option value="1.5">1½×</option><option value="2">2×</option></select></label>`}
        <button type="button">Hear example</button>
        <small class="pitch" aria-live="polite"></small>
        <small>${mic?'Hear a synthesized input, then the receiver. Fixed and open contacts produce silence in the second interval.':'Choose 2× to hear the pitch rise. A synthesized tone plays once at normal speed, then at your chosen speed.'}</small>
      </div>
    </div>
  </section>`
}
module.exports={render,cases,sources}
