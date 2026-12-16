// Original explanatory models for the three 1877 catalogue entries.
const sources = [
  ['Charles Cros · 1877 proposal, French text and Patrick Feaster’s translation','https://www.phonozoic.net/primtexts/n0130.htm'],
  ['Thomas A. Edison Papers, Rutgers University · Inventing Sound Recording','https://edison.rutgers.edu/life-of-edison/biographical-essays/tinfoil-phonograph/inventing-sound-recording'],
  ['T. A. Edison · US patent 200,521, 19 February 1878, description and drawings','https://patents.google.com/patent/US200521A/en']
]
const cases = {
  cros: {
    heading:'How can a drawn line move a needle?',
    scope:'Cros’s proposal · disc version',
    views:['Disc from above','Track from above'],
    steps:[
      ['Trace','Sound flexes a thin membrane called a diaphragm. A light point brushes soot off a turning disc. As the point swings sideways, it draws a wavy spiral.'],
      ['Transfer','A line in soot is too fragile to steer a needle. Cros proposed copying its shape photographically into hard material. Here the pale line becomes a recessed groove.'],
      ['Follow','The walls of the hard groove push a metal point from side to side. The point moves a diaphragm, which pushes and pulls the surrounding air to produce sound.']
    ],
    note:'An interpretation of the proposal. The close-up straightens a short stretch of the spiral. Up and down on this drawing means sideways across the disc.',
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
    note:'Edison described making impressions in paraffined paper. The rollers illustrate the feed. The last step shows the intended playback principle, without assuming clear speech was recovered in July.',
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
    note:'The screw sets the path. Red shows the recorded part of the spiral. The dents in the foil carry the sound. The drawing shows both heads in the same position in turn and straightens the foil in close-up.',
    credit:[1,2]
  }
}
function render(slug){
  const item=cases[slug]
  if(!item)return ''
  return `<section id="mechanism" aria-labelledby="how-title" data-model="${slug}">
    <div class="demo-heading"><h2 id="how-title">${item.heading}</h2><span>${item.scope}</span></div>
    <div class="demo-steps" role="group" aria-label="Jump to a step" hidden>
      ${item.steps.map(([label],i)=>`<button type="button" aria-pressed="${i===0}"><span>0${i+1}</span> ${label}</button>`).join('')}
    </div>
    <div class="demo-drawings" hidden>${item.views.map((name,i)=>`<figure><figcaption>${name}</figcaption><svg viewBox="0 0 440 270" role="img" aria-label="${name}" aria-describedby="step-copy"></svg></figure>`).join('')}</div>
    <div class="demo-bar" hidden>
      <button type="button" class="demo-start">▶ Animate</button>
      <input type="range" min="0" max="1900" value="0" aria-label="Animation position">
      <button type="button" class="demo-reset" aria-label="Return to the start" title="Return to the start">↺</button>
    </div>
    <div class="demo-text">
      <div><ol id="step-copy" aria-live="polite" aria-atomic="true">${item.steps.map(([title,body])=>`<li><b>${title}.</b> ${body}</li>`).join('')}</ol>
      <small>${item.note} Motion is slowed and enlarged.</small></div>
      <div class="demo-listen" hidden>
        <label>Playback speed <select><option value="0.5">½×</option><option value="1" selected>1×</option><option value="1.5">1½×</option><option value="2">2×</option></select></label>
        <button type="button">Hear example</button>
        <small class="pitch" aria-live="polite"></small>
        <small>Choose 2× to hear the pitch rise. A synthesized tone plays once at normal speed, then at your chosen speed.</small>
      </div>
    </div>
  </section>`
}
module.exports={render,cases,sources}
