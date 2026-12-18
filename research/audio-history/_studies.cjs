// A study focuses on one conversion. Each step names the moving part,
// explains its effect and identifies the quantity plotted under the model.
const studies={}
const modern={
 'audion-grid':['Where does the extra energy come from?','Grid','Grid voltage','Plate current',
 'Heat|The hot filament releases electrons. The moving dots represent individual charges travelling towards the positive plate.',
 'Control|A more negative grid repels more electrons. Watch the stream thin out at the mesh as the upper trace falls.',
 'Collect|The plate supply provides the energy. Compare the lower trace with the grid voltage. Near cutoff the current no longer follows the entire swing.'],
 'wente-condenser':['What moves in a condenser capsule?','Gap','Gap width','Capacitance',
 'Pressure|Air pushes the flexible silver membrane towards the brass backplate. Only the centre bows. The rim stays clamped.',
 'Gap|Watch the short red line between the plates. A smaller separation increases capacitance.',
 'Voltage|The meter shows capacitance. At nearly constant charge the voltage moves in the opposite direction. A nearby high-impedance amplifier senses that change.'],
 'rice-kellogg':['How does current move the cone?','Coil','Signed current','Axial force',
 'Field|The two pole pieces establish a strong magnetic field across the gap. The copper winding sits in that gap.',
 'Force|Reverse the direction of current and the force reverses. Look at the attached coil from the side.',
 'Radiate|The paper cone carries the motion to a larger area of air. Rings show the direction of radiation. Real cone travel depends on mass and suspension.'],
 'rca-ribbon':['Why does the side go quiet?','Ribbon','Sound pressure','Ribbon motion',
 'Front|Watch the blue ribbon move across the magnetic gap. A pressure difference between its faces produces the motion.',
 'Side|The same wave reaches both faces together. Their forces cancel in this ideal example, even though the source continues.',
 'Rear|Now the rear face receives the wave first. Compare the traces. The ribbon moves in the opposite direction for the same source pressure.'],
 'magnetophon':['Which part keeps the tape speed steady?','Head','Supply reel speed','Take-up reel speed',
 'Supply|Tape leaves the left pack. As its radius falls the reel must turn faster to send out the same length each second.',
 'Head|Watch the marked tape pass the gap. The capstan sets the linear speed. A soft pinch roller holds the tape against it.',
 'Take-up|The right pack grows. It needs fewer turns for each length of tape. Compare the two rotational speeds below.'],
 'columbia-lp':['Why is the inner groove harder to read?','Stylus','Groove radius','Length per cycle',
 'Outer turn|Follow the stylus from above. The longer outer circumference carries more vinyl beneath the tip in one revolution.',
 'Spiral|Every turn lasts the same time. The pickup travels slowly towards the label as the spiral radius falls.',
 'Inner turn|The same note must fit into a shorter length. The model spreads the turns apart so the spiral is visible.'],
 'reeves-pcm':['What gets lost between two digital levels?','Nearest level','Continuous input','Eight possible levels',
 'Sample|The red marker follows the smooth input. Read the height at equally spaced times, marked by columns.',
 'Round|The gold columns stop at the closest of eight allowed heights. The difference from the input is quantization error.',
 'Encode|The lamps on the right show the binary weights 4, 2 and 1 from top to bottom. Add the lit weights to read the selected level.']
}
for(const [slug,details] of Object.entries(modern)){
 study(slug,...details)
 studies[slug].modern=true
}

function study(slug,title,focus,input,output,...steps){
  studies[slug]={title,focus,input,output,steps:steps.map(s=>s.split('|'))}
}
study('berliner-contact','How can one screw silence a telephone?','Ball','Air pressure','Battery current',
 'Air → plate|Follow the red rings. Air pushes the silver diaphragm inwards and it springs back. The screw stays still.',
 'At the ball|The brass ball just touches the plate. The red patch grows as they press together. A larger conducting area means less resistance. Try backing the screw out.',
 'At the ear|The battery drives current around the loop. A stronger current pulls the receiver plate harder. Clamp the contact and the steady pull produces no continuing sound.')
study('carbon-button','Where is the carbon button?','Button','Air pressure','Primary current',
 'Air → plate|Look just behind the silver diaphragm. The black puck sits between its centre and a fixed brass backing.',
 'Squeeze|The moving plate squeezes the lampblack button against the backing. Its resistance falls and the battery drives more current through the first winding.',
 'Two circuits|The red battery loop ends at the first winding. Its changing field induces a signal in the blue line winding. A constant squeeze cannot sustain sound in the receiver.')
study('hunnings-granules','Can current get through a shifting pile of grains?','Grains','Air pressure','Battery current',
 'Air → plate|Sound moves the silver wall of the chamber. The brass wall stays put. Watch the grains nearest the moving wall.',
 'Paths|Follow the red routes between the walls. One can break while another carries current. Pressing harder brings more grains into contact and lowers the combined resistance.',
 'Packing|Try Packed, then Loose. A tightly packed filling still conducts but changes little under pressure. Compare the lower trace and the motion at the receiver.')
study('chalk-receiver','Why turn a handle to hear a voice?','Contact','Line current','Sliding drag',
 'Crank|The handle turns the damp chalk beneath a spring. The moving surface drags the spring with it.',
 'Release|A rise in current reduces the drag at the contact. The red contact relaxes left as the current rises. The top of the drum travels right.',
 'Listen|The changing pull shakes the diaphragm. Stop the drum above. The current can still vary, but there is no sliding motion to supply power.')
study('hughes-audiometer','Where does the sound disappear?','Pickup','Pickup position','Signal magnitude',
 'Strong side|The sliding coil sits near the larger winding. One induced voltage dominates.',
 'Approach|Slide towards the smaller winding. Its contribution increasingly cancels the first.',
 'Balance|Near the shorter winding the two effects cancel. The pointer stops at the model’s balance position. A listener may lose the sound earlier. Drag the timeline back to compare positions.')
study('photophone','How does a mirror send a voice?','Mirror','Mirror flex','Received light',
 'Speak|Sound changes the curvature of a reflecting diaphragm. Watch the mirror flex at the left.',
 'Reflect|As the beam spreads, less of it reaches the distant collector. The amber path shows the fraction intercepted.',
 'Receive|The dish concentrates the light on selenium. In brighter light its resistance falls, increasing current through the telephone.')
study('interrupted-light','Why does a flashing beam produce a note?','Chopper','Open aperture','Absorbed power',
 'Interrupt|The wheel moves a row of openings across a beam. Light passes through only when a hole aligns.',
 'Absorb|The dark target absorbs each flash. Watch the outgoing beam turn on and off.',
 'Sound|Repeated heating and cooling drive pressure changes. The repetition rate of the flashes sets the pitch.')
study('volta-air','Can air follow a cut without touching it?','Nozzle','Groove depth','Escaping air',
 'Supply|The nozzle stays still over an enlarged length of groove. Air flows continuously towards the record.',
 'Restrict|A high spot passes close to the nozzle. The narrow opening throttles the flow.',
 'Release|A hollow leaves more clearance. Repeated changes in air flow create pressure waves. Follow the blue jet and the moving surface.')
study('volta-graphophone','What changed inside the cylinder?','Cutter','Diaphragm travel','Cut depth',
 'Prepare|Wax fills a broad spiral channel in the drum. The surrounding metal guides the recording path.',
 'Cut|Sound drives the point into the soft filling. Watch the cutting edge remove a shaving of wax.',
 'Advance|The drum turns and moves along its axis. The next revolution brings a fresh strip under the point.')
study('ader-opera','Can you follow a singer with your ears?','Stage','Left pickup','Right pickup',
 'Left side|The red source starts near the left pickup. The left channel carries the stronger signal.',
 'Centre|Near the middle both pickups receive a similar level. Each has its own path to one ear.',
 'Right side|The source approaches the other pickup. Compare the levels here with those at centre stage.')
study('volta-electrotype','How does a groove become a ridge?','Relief','Wax relief','Copper relief',
 'Cut|A sideways deviation of the track carries the signal. Watch the darker line across the wax.',
 'Form|A conducting surface allows copper to build up against the cut. The deposit fills each recess.',
 'Separate|Lift the copper. The profile is inverted and the wandering line survives as a raised rib on the underside.')
study('pain-organ','What does a moving score control?','Ports','Open ports','Notes sounding',
 'Feed|Each lane of the paper lines up with a different opening in the wind chest.',
 'Open|When a slot reaches the reading bar, air passes through. The active ports light up.',
 'Play|Two aligned holes give a chord. Longer slots keep the port open longer. Speed changes duration while the reeds retain their tuning.')
study('volta-dubbing','Can one disc cut another?','Bridge','Source height','Copy depth',
 'Trace|The feeler follows a raised copper pattern. Both discs turn together.',
 'Invert|The reading end rises. A pivot in the centre of this schematic linkage makes the opposite end fall.',
 'Cut|The descending point cuts more deeply into the blank. A raised feature becomes a hollow in the copy.')
study('water-jet','How can a stream push a cutter?','Lever','Jet force','Cut depth',
 'Disturb|Sound disturbs the narrow stream at its support. Ripples travel downwards to the little brass target.',
 'Pivot|The changing force on the target rocks a lever about its bearing. Watch the disc and the point below it.',
 'Mark|The point impresses a changing depth in moving wax. The trace establishes motion. Its intelligibility remains unknown.')
study('edison-effect','Which way can the charge travel?','Collector','Collector bias','Collected current',
 'Heat|The hot filament emits electrons. The surrounding space contains very little gas.',
 'Attract|A positive collector attracts the emitted electrons. Watch the dots move across the gap.',
 'Reverse|A negative collector turns them back. The cooler electrode emits very little in return.')
study('metallic-line','What cancels in a pair of wires?','Pair','One wire','Difference',
 'Send|The wanted signal appears with opposite signs on the two conductors. The receiver responds to the difference.',
 'Disturb|A nearby field adds the same ripple to each wire in this ideal example. Watch the two markers rise together.',
 'Subtract|Subtracting the two voltages removes their shared ripple. Unequal pickup in a real line leaves some interference.')
study('volta-bench','How does a stream control exposure?','Slit','Jet coverage','Transmitted light',
 'Concentrate|A lens focuses light on a narrow slit. A coloured liquid jet crosses the path.',
 'Modulate|When more liquid covers the opening, less light reaches the sensitized surface.',
 'Expose|The plate moves during exposure. Successive changes in light become neighbouring marks along the plate.')
study('glass-disc-1884','How does a band of light hold sound?','Reading slit','Track width','Light through slit',
 'Illuminate|Imagine a narrow reading window across the photographic spiral. The lamp is steady.',
 'Measure|A wider transparent region lets more light through. Watch the changing width under the crossing bar.',
 'Recover|Measure the light as the disc advances. Ordered samples of brightness make a waveform. This is a reading model, separate from the original exposure apparatus.')
study('upright-graphophones','Why drive the back of the disc?','Drive wheel','Contact radius','Disc speed',
 'Outer track|The drive wheel touches the back near the rim. One revolution of the large disc needs a long length of travel.',
 'Move in|Slide the contact closer to the spindle. The drive wheel still delivers the same length of surface per second.',
 'Inner track|The disc turns faster as the radius shrinks. A head opposite the wheel sees nearly constant surface speed.')
study('green-wax','Where is the sound in a vertical cut?','Profile','Groove depth','Follower travel',
 'Find the turn|The brass rim holds a layer of wax. The space between spiral turns is the feed pitch.',
 'Follow|Look along one groove. Its floor rises and falls much faster than the spiral moves inward.',
 'Measure|The red probe tracks height. The side profile exaggerates the variations a modern optical scan can read without touching the wax.')
study('photographic-speech','What changes if the band stays the same width?','Reading slit','Optical density','Light through slit',
 'Illuminate|A narrow window samples a fixed width of the track. This time the image itself grows lighter and darker.',
 'Attenuate|A dense part of the image transmits less light. Watch the dark bands travel past the reader.',
 'Recover|Changes of transmission preserve the signal. Compare the changing width in the November experiment with the changing density here.')
study('floating-stylus','How does the groove guide the playback point?','Suspension','Lateral error','Head correction',
 'Feed|A carriage moves towards the spindle at a steady average rate. The model exaggerates a small offset between groove centre and axle.',
 'Correct|Watch the free end move sideways relative to its support. It follows the slowly wandering track.',
 'Reproduce|A separate, quicker vertical motion follows the changing groove depth. This is the movement that excites the diaphragm.')
Object.assign(studies,require('./_scenes.cjs'))
const references={},stills=[]
const adjust={
 'berliner-contact':['Screw','Just touching','Backed out','Clamped'],
 'carbon-button':['Button','Light pressure','Gap','Clamped'],
 'hunnings-granules':['Filling','Loose','Gap','Packed']
}
function render(slug,viewer){
 const m=studies[slug]
 const setting=adjust[slug]
 return `<section id="mechanism" class="study" data-model="${slug}"${m.kind?` data-study="${m.n}" data-kind="${m.kind}"`:''} aria-labelledby="how-title">
    <div class="demo-heading"><h2 id="how-title">${m.title.replaceAll('&','&amp;')}</h2><span>${m.kind?'Simplified model · motion exaggerated':'Interactive study · simplified motion'}</span></div>
    <div class="demo-steps" role="group" aria-label="Jump to a step" hidden>${m.steps.map(([name],i)=>`<button type="button" aria-pressed="${!i}"><span>0${i+1}</span>${name}</button>`).join('')}</div>
    ${setting?`<div class="setting" hidden><label>${setting[0]} <select><option value="light">${setting[1]}</option><option value="open">${setting[2]}</option><option value="fixed">${setting[3]}</option></select></label><span aria-live="polite"></span></div>`:''}
    ${viewer(slug,m)}
    <div class="demo-drawings" hidden><img src="${m.kind?'../'+m.still:m.modern?'../media/path-'+slug+'.svg':'../media/model-'+slug+'.jpg'}" alt="${m.kind?'Story illustration':m.title}"></div>
    <div class="demo-bar" hidden><button type="button" class="demo-start">▶ Animate</button><input type="range" min="0" max="1800" value="0" aria-label="Animation position"><button type="button" class="demo-reset" aria-label="Return to the start">↺</button></div>
    <div class="demo-text"><div><ol id="step-copy" aria-live="polite">${m.steps.map(([title,body])=>`<li><b>${title}.</b> ${body}</li>`).join('')}</ol>
      <small>Illustrative motion and relative levels. Timing, travel and spacing are exaggerated.</small>
    </div><div class="traces" hidden>${[m.input,m.output].map(t=>`<div>${t}<svg viewBox="0 0 300 54" aria-hidden="true"><path/><line y2="54"/><circle r="3.6"/></svg></div>`).join('')}</div></div>
  </section>`
}
module.exports={studies,references,stills,render}
