// These are independent thought experiments. Their values never feed the
// model timeline or modify the archival media.
const examples={}
function define(ids,caption,parameter,units,min,max,step,start,formula,compute){
 for(const n of ids){
  if(examples[n])throw Error('Duplicate calculation '+n)
  examples[n]={caption,parameter,units,min,max,step,start,formula,compute}
 }
}
const fmt=x=>Number(x.toFixed(3)).toLocaleString('en-US')
define([1,2,3,4,8,19,24,31,32,37,38,41,48,49,53,64,115,136,140,144],
 'How does a 200 Hz note change?','Replay speed','% of original',50,200,5,125,
 'Pitch follows speed. Duration varies inversely. The original phrase lasts 10 s.',
 x=>fmt(2*x)+' Hz · '+fmt(1000/x)+' s')
define([5,6,66,67,68,69],'How much current crosses the contact?','Combined contact resistance','Ω',10,300,5,100,
 'I = V / (R + 100 Ω). The 1 V test supply feeds a fixed load and the contact in series.',
 x=>fmt(1000/(100+x))+' mA')
define([7,20,55,81,117,124,125,131,132,134,143,147,157],
 'How much material carries a cycle?','Carrier speed','mm/s',100,1000,10,500,
 'Wavelength = speed / frequency. The test frequency is 5 kHz.',
 x=>fmt(x/5)+' µm')
define([9,14,15,116],'How much light reaches the cell?','Clear fraction','%',0,100,1,50,
 'Under uniform illumination a fully open slit admits 2 mW. Assume a linear response.',
 x=>fmt(x*.02)+' mW')
define([17,107],'Transmission through a photographic track','Optical density','',0,3,.05,1,
 'Transmitted fraction = 10 raised to the negative optical density.',
 x=>fmt(100*10**(-x))+'% transmitted')
define([16,47,58,60,61,86,96,103,119,139,148],
 'How fast does the surface pass?','Radius','mm',20,150,5,70,
 'Surface speed = 2π × radius × rpm / 60. Assume 60 rpm and a 1 kHz tone.',
 x=>fmt(Math.PI*2*x)+' mm/s · '+fmt(Math.PI*2*x)+' µm per cycle')
define([11,21,25,27,28,29,33,35,45,46,50,51,56,59,63,91,92,94,123],
 'How much time fits?','Turns available','turns',10,500,5,100,
 'Seconds = 60 × turns / rpm. Use a constant 120 rpm and ignore the lead-in.',
 x=>fmt(x/2)+' s')
define([22,54],'Energy available from one kilogram','Drop','m',.1,2,.1,1,
 'Potential energy = mass × gravity × drop. Losses reduce useful output.',
 x=>fmt(9.81*x)+' J')
define([26,42],'How often does a once-per-turn error repeat?','Shaft speed','rpm',30,200,5,80,
 'Repetition rate = rpm / 60. One interval lasts 60 / rpm seconds.',
 x=>fmt(x/60)+' Hz · '+fmt(60/x)+' s')
define([30,72,153],'How many events cross a fixed point?','Rotation','turns/s',1,30,1,10,
 'Twelve evenly spaced features produce twelve events per turn.',
 x=>fmt(x*12)+' events/s')
define([36,73,104,109,122,128,135,156],'What delay does the longer path add?','Extra path','cm',0,1000,1,34,
 'Delay = extra length / speed of sound. Assume air at 343 m/s.',
 x=>fmt(x*10/343)+' ms')
define([39,40,97,112,146],'How quickly does sync drift?','Speed mismatch','%',0,3,.05,1,
 'After one minute the offset equals 60 s × the fractional speed error.',
 x=>fmt(.6*x)+' s · '+fmt(14.4*x)+' frames at 24 fps')
define([52,75],'A lever about a fixed pivot','Output arm','mm',2,24,1,6,
 'Output travel = input travel × arm ratio. Input arm 12 mm, travel 0.1 mm.',
 x=>fmt(x/120)+' mm')
define([70],'Power delivered at the sliding contact','Surface speed','m/s',0,2,.05,.5,
 'P = Fv. Assume 1 N of tangential drag. Only part of this mechanical power can reach the diaphragm.',
 x=>fmt(x)+' W')
define([71],'What does the scale measure?','Scale position','divisions',0,200,1,100,
 'The described 200 divisions span 20 cm. This converts distance only.',
 x=>fmt(x)+' mm')
define([76],'How long does the port stay open?','Hole length','mm',3,60,1,15,
 'Duration = length / speed. Assume a roll speed of 30 mm/s and negligible port width.',
 x=>fmt(x/30)+' s')
define([78],'How much interference remains?','Pickup on second wire','mV',0,10,.1,5,
 'The first conductor receives 5 mV of interference. The receiver subtracts the second conductor.',
 x=>fmt(5-x)+' mV residual')
define([88],'Does the envelope cross zero?','Modulation depth','%',0,150,5,50,
 'Minimum signed amplitude = 1 − modulation depth as a fraction.',
 x=>fmt(1-x/100)+(x>100?' · sign reversal':' · carrier units'))
define([89,137],'What appears across a 10 kΩ load?','Current change','mA',0,1,.01,.2,
 'Voltage magnitude = current change × load resistance.',
 x=>fmt(x*10)+' V')
define([99,101,108],'What changes in an open field?','Source distance','m',.5,6,.1,2,
 'For a compact source, direct pressure falls as 1 / distance. Compare with 1 m.',
 x=>fmt(-20*Math.log10(x))+' dB')
define([100,114],'Capacitance from the cable','Cable capacitance','pF',0,250,5,50,
 'A 50 pF capsule shares a fixed charge change with the cable. Voltage ratio = 50 / (50 + cable capacitance).',
 x=>fmt(5000/(50+x))+'% of unloaded voltage')
define([102,151],'What frequency survives mixing?','Second frequency','Hz',260000,262000,10,260440,
 'Select the absolute difference from a 260 kHz reference.',
 x=>fmt(x-260000)+' Hz')
define([110,111,127],'What force acts on the winding?','Current','mA',-100,100,5,50,
 'Axial force = BLI for a perpendicular field. Use 0.5 T and 1 m of active wire.',
 x=>fmt(.5*x)+' mN')
define([113],'How much gain is left?','Return fraction','%',0,100,1,50,
 'Closed gain = A / (1 + Aβ). Forward gain A = 4. Assume no delay.',
 x=>fmt(4/(1+.04*x))+' ×')
define([120,129,142],'How does direction change sensitivity?','Incidence','°',0,180,5,90,
 'Compare ideal signed figure-eight and cardioid responses at the same incidence.',
 x=>'Figure-eight '+fmt(Math.cos(x*Math.PI/180))+' · Cardioid '+fmt(.5+.5*Math.cos(x*Math.PI/180)))
define([126],'How many values can be encoded?','Word length','bits',1,16,1,3,
 'Each added bit doubles the count of distinct binary words.',x=>fmt(2**x)+' values')
define([138],'When does the tape reach the second head?','Gap separation','mm',5,100,1,38,
 'Delay = distance / speed. Use 380 mm/s tape travel.',x=>fmt(x/.38)+' ms')
define([158],'Does a returning disturbance grow?','Leakage','%',0,3,.1,2,
 'Loop magnitude = 100 × leakage fraction. Growth requires a reinforcing phase too.',
 x=>fmt(x)+' × per pass')
define([160],'Cabinet volume and tuning','Net air volume','L',5,100,1,40,
 'At fixed vent geometry, tuning varies as 1 / √volume. Use 50 Hz at 40 L as the reference.',
 x=>fmt(50*Math.sqrt(40/x))+' Hz')
define([10],'How much does the opening change?','Resting clearance','µm',5,100,1,20,
 'For a rectangular slot of fixed width, a 2 µm lift adds 2 µm divided by the resting gap to the open area as a fraction. Airflow also depends on pressure.',
 x=>fmt(200/x)+'% more area')
define([12,23,74],'What separates from the mould?','Transfers','steps',1,6,1,2,
 'Start with a groove. Each ideal contact copy exchanges hills and hollows. Count the metal negative as the first transfer.',
 x=>x%2?'Raised ridge':'Recessed groove')
define([13],'How far does a deflected jet move?','Travel to receiver','mm',1,100,1,20,
 'For a fixed deflection of 1°, sideways shift = travel × tan(1°). Assume a straight jet over this short span.',
 x=>fmt(x*Math.tan(Math.PI/180))+' mm')
define([18],'How many points describe one cycle?','Scan spacing','µm',1,40,1,10,
 'A groove moving at 400 mm/s carries 4 kHz as a 100 µm ripple. Divide the ripple length by the spacing.',
 x=>fmt(100/x)+' samples per cycle')
define([34,43],'How far does the tip drop?','Arm tilt','°',0,15,.5,5,
 'Take a 20 mm arm initially horizontal. The stylus descends by 20 mm × sin(tilt).',
 x=>fmt(20*Math.sin(x*Math.PI/180))+' mm')
define([44,87],'How large is the acoustic opening?','Equivalent diameter','mm',5,100,1,50,
 'Area of a circular outlet = π × diameter² / 4. Area alone cannot predict loudness.',
 x=>fmt(Math.PI*x*x/400)+' cm²')
define([57,95],'Will the rotating shell clear the enclosure?','Outside diameter','mm',50,70,.5,60,
 'Allow 33 mm from shaft centre to the nearest obstruction. Subtract half the outside diameter. Negative clearance means interference.',
 x=>fmt(33-x/2)+' mm clearance')
define([62],'What does the larger cylinder change?','Cylinder diameter','mm',50,140,1,100,
 'At the same 120 rpm, the groove travels two circumferences each second. Compare with a 50 mm cylinder.',
 x=>fmt(2*Math.PI*x)+' mm/s · '+fmt(x/50)+' ×')
define([65],'How precise is a date inferred from a journal?','Earliest possible day','day of month',1,28,1,12,
 'Suppose the parts arrived on the selected day and a journal entry on day 28 reports a completed trial. Count the possible trial dates, including both endpoints.',
 x=>(29-x)+' possible dates')
define([77,85,150],'How much direct current remains?','Peak current','mA',0,10,.1,2,
 'For an ideal half-wave rectifier passing the positive half of a sine wave, average current = peak / π. Real junctions have a threshold and losses.',
 x=>fmt(x/Math.PI)+' mA average')
define([79,80],'How often does eccentricity disturb the pickup?','Disc speed','rpm',30,150,1,60,
 'A tilted or off-centre disc imposes one slow disturbance per turn. Compare that rate with a 200 Hz note.',
 x=>fmt(x/60)+' Hz · '+fmt(12000/x)+' note cycles per turn')
define([82,133],'How far does one master go?','Good copies per tool','copies',10,1000,10,200,
 'To supply 2,000 copies, divide the order by the life of one pressing tool and round up. Ignore rejected copies.',
 x=>Math.ceil(2000/x)+' tools')
define([83],'Can the casting clear a ridge?','Diameter contraction','%',0,2,.05,.5,
 'For a 50 mm casting, radial shrinkage equals 25 mm × fractional contraction. Subtract a 0.1 mm ridge height to find clearance.',
 x=>fmt(.25*x-.1)+' mm clearance')
define([84],'How long does the wire spend in the coil?','Wire speed','mm/s',5,100,1,20,
 'Assume a 10 mm active region. Residence time = length / wire speed.',
 x=>fmt(10/x)+' s')
define([90],'How many discs can the two stampers finish?','Side B tool life','pressings',100,1000,10,400,
 'Side A lasts 600 pressings. With no spare tools, the shorter life sets the number of complete discs.',
 x=>Math.min(x,600)+' discs')
define([93,105,106,145],'When does the radio wave arrive?','Radio path','km',1,300,1,30,
 'Use 300,000 km/s and a direct path. This excludes the studio line, production delays and the time taken to announce an event.',
 x=>fmt(x/300)+' ms')
define([98],'How much signal survives two line sections?','Repeater voltage gain','×',1,100,1,10,
 'Start with 1 V. Each span passes a tenth of the voltage. Multiply the two ratios and the gain between them.',
 x=>fmt(x*10)+' mV')
define([118],'Which groove motion cancels?','Right channel','units',-1,1,.05,1,
 'Hold L at +1. Use horizontal = (L + R) / 2 and vertical = (L − R) / 2. A negative R reverses polarity.',
 x=>'Horizontal '+fmt((1+x)/2)+' · Vertical '+fmt((1-x)/2))
define([121],'What happens to cycle spacing?','Instantaneous deviation','kHz',-75,75,5,0,
 'Add the deviation to a 1 MHz test carrier. The period in microseconds is 1,000 divided by the frequency in kHz.',
 x=>fmt(1000/(1000+x))+' µs')
define([130],'What does the control track change?','Channel gain','dB',-30,6,1,-6,
 'Apply the gain to a 1 V programme signal. Output = 1 V × 10 raised to the power of gain in dB divided by 20.',
 x=>fmt(10**(x/20))+' V')
define([141,155],'How long does a sequence take?','Selections','records',1,12,1,6,
 'Assume each side plays for 180 seconds. Allow 8 seconds between selections for the mechanism to change records. Start with one record in place.',
 x=>fmt(180*x+8*(x-1))+' s')
define([149],'Why bias the pole piece?','Steady field','units',0,2,.05,1,
 'With force proportional to field squared, compare (B + 0.1)² with (B − 0.1)². At zero bias the two pulls are equal.',
 x=>fmt(.4*x)+' difference in force units')
define([152],'Where does the second mode disappear?','Pickup location','% of string',0,75,1,50,
 'A point pickup samples a standing wave. Compare signed shapes sin(πx) and sin(2πx), where x is fractional distance from one end.',
 x=>'First '+fmt(Math.sin(Math.PI*x/100))+' · Second '+fmt(Math.sin(2*Math.PI*x/100)))
define([154],'How many cycles enter one analysis window?','Window length','ms',5,100,5,25,
 'For a 200 Hz tone, cycles = 200 × duration in seconds. A longer window averages across more of a changing syllable.',
 x=>fmt(x/5)+' cycles')
define([159],'Does a faster change induce more voltage?','Transition time','ms',1,20,1,5,
 'For 500 turns and a flux change of 1 µWb per turn, average voltage magnitude = turns × flux change / time. Assume a monotonic change.',
 x=>fmt(500/x)+' mV')
if(typeof document!=='undefined'){
 const root=document.querySelector('[data-calculation]')
 if(root){
  const {units,compute}=examples[root.dataset.calculation]
  const input=root.querySelector('input'),output=root.querySelector('output')
  const update=()=>{
   const n=+input.value
   root.querySelector('b').textContent=fmt(n)+' '+units
   output.textContent=compute(n)
  }
  input.addEventListener('input',update)
  root.querySelector('button').onclick=()=>{input.value=input.defaultValue;update()}
  update()
 }
}
if(typeof module!=='undefined')module.exports=examples
