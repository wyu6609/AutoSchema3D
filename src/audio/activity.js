import {mechanismTime,mechanismRate} from '../operatingModes.js'
import {teslaDrives,teslaRun} from '../animation/teslaDrive.js'
import {models} from '../cars/models.js'
import {specs} from '../specs/index.js'
import {shots} from '../animation/timeline.js'
import {visionTime} from '../animation/teslaSequence.js'
import {shot as juniperShot} from '../flux.js'

// Illustrative warm idle targets by engine layout.
// The physical firing rate and the much slower teaching rigs have separate clocks.
const idle={i3:820,i4:755,i5:780,i6:720,h4:750,h6:860,v6:710,v8:680,v10:900,w16:750,motor:0}
// Nominal engine speeds for a light charging load, separate from a gas car's idle.
const charging={powerSplit:1020,twoMotor:1050,parallel:960,hybridV6:920,maxFour:910,plugIn:850,transaxleV8:900}
const hybridSystems={crv:'twoMotor',sonatahybrid:'parallel',ls500h:'hybridV6',
  '4runner':'maxFour',g90:'plugIn',grgt:'transaxleV8'}
// Use the quieter stock tune for family cars sharing a performance layout.
const performanceIdle={velostern:800,gt86:775,civictyper:805,fk8:795,elantran:800,grcorolla:850,gryaris:850,
  amggt3:1020,wrx:770,gr86:775,brz:775,mustang:705,miata:790}
const profiles=new Map()

export function vehicleProfile(id){
  if(!profiles.has(id)){
    const {fuel,engine}=specs[id]
    const kind=fuel==='phev'?'hybrid':fuel
    const layout=kind==='ev'?'motor':id==='rav4'?'i4':models[id].part
    const cylinders=kind==='ev'?0:Number(layout.slice(1))
    const induction=!cylinders?null:/supercharged/i.test(engine)?'supercharged':/turbo/i.test(engine)?'turbo':'natural'
    const liters=cylinders?parseFloat(engine):0
    const hybrid=kind==='hybrid'?(hybridSystems[id]??'powerSplit'):null
    const sport=Object.hasOwn(performanceIdle,id)
    const warm=layout==='i4'&&liters>=2.4&&induction==='natural'?725:idle[layout]
    const rpm=hybrid?charging[hybrid]:kind==='diesel'?760:performanceIdle[id]??warm
    profiles.set(id,{kind,cylinders,layout,induction,liters,hybrid,rpm,sport})
  }
  return profiles.get(id)
}

// Use the same subject identifiers as each renderer, independent of narration
// language. No chapter timers to reset when seeking or changing vehicles.
function subject(id,{film,time=0,mode,chapters}){
  if(!film)return mode??'all'
  if(id==='rav4'){
    const view=shots.findLast(cue=>cue.start<=time)?.view
    // Front and rear suspension have separate cues from rearDrive.
    if(view==='front'||view==='rear')return 'suspension'
    // The two late full-car shots return from regeneration on battery power.
    return view==='car' ? (time<shots[1].start?'all':'ev') : view
  }
  const vision=visionTime(id,time)
  if(vision!==null)return vision<11.7?'sensors':'road'
  if(id==='juniper')return juniperShot(time).mode
  return chapters?.[Math.floor(time/10)]??'all'
}

function engineRunning(id,kind,view,film,time){
  if(kind==='ev')return false
  if(kind==='gas'||kind==='diesel')return true
  // The GR GT's torque-fill demonstration keeps its V8 connected.
  if(id==='grgt'&&film&&view==='hybrid')return true
  if(view==='regen'||view==='ev'||view==='generator')return false
  if(kind==='mild')return true
  if(view==='all'){
    // The Camry and Sonata open with an electric launch.
    return !(film && time<10 && (id==='sonatahybrid'||id==='camryhybrid'))
  }
  if(view==='drive')return !['sienna','nx350h','camryhybrid'].includes(id)
  return ['engine','valves','intake','boost','exhaust','shaft','split','transaxle',
    'gearbox','series','direct','combined','awd'].includes(view)
}

// Normalised rotor speed for pitch. Match the velocity of the animated
// wheel in Flux and the 16 to 8 m/s deceleration of the Tesla road sequence.
function rotorSpeed(id,view,time,film){
  if(!film)return .58
  if(view==='road'){
    const u=Math.max(0,Math.min(1,(visionTime(id,time)-24)/4))
    return 1-.5*u*u*(3-2*u)
  }
  if(id==='juniper' && view==='cut'){
    const t=time%18
    return t<5.8?t/5.8:(18-t)/12.2
  }
  if(id==='rav4')return (view==='regen'||view==='generator') ? .48 : .72
  if(view==='brakes'||view==='regen')return .75-.6*(time%10)/10
  return .6
}

const motorFocus={hybrid:1,motor:1,ev:.8,generator:.9,regen:.85,series:.8,combined:.8,
  front:1,rear:1,frontUnit:1,rearUnit:1,rearDrive:1,cut:.86,awd:.78,drive:.63,gearbox:.42,transaxle:.42,
  split:.35,brakes:.58,road:.38,frame:.33}
const gearFocus={gearbox:1,transaxle:1,split:1,differential:1,drive:.78,shaft:.7,
  front:.48,rear:.48,frontUnit:.6,rearUnit:.6,rearDrive:.6,cut:.58,hybrid:.38,awd:.55,combined:.55,direct:.75,frame:.42}
const mechanicalFocus={engine:1,valves:1,shaft:.72,split:.34,intake:.6,air:.55,
  boost:.45,blower:.46,series:.52,direct:.4,combined:.46,awd:.42}
const coolingFocus={cooling:1,thermal:1,charging:.85,pack:.52,battery:.52,inverter:.65}

// Short illustrative changes in load, timed to the spoken second half of
// each shot. Use media time so a seek or a language change lands in phase.
function tourLoad(id,layout,view,time){
  const pulse=(center,width)=>Math.cos(Math.min(1,Math.abs(time%10-center)/width)*Math.PI/2)**2
  if(layout==='w16'&&view==='boost')return .52*pulse(7.4,2.6) // Second turbo pair spools up.
  if(id==='velostern'&&view==='gearbox')return .46*pulse(8.1,.76) // Rev-matching blip.
  if(id==='ioniq5n'&&view==='gearbox')return -.52*pulse(7.5,.45) // Simulated torque cut.
  return 0
}

// Compress a charging and engine-off interval into a repeatable demonstration.
// Only the assembled overview cycles. Isolated components and narrated shots
// retain their own power states. A 48 V assist is not an EV drive mode.
function idleCycle(t,mild){
  // A warm full hybrid enters READY on battery. Briefly demonstrate a
  // charging request, then give the electric system the rest of the cycle.
  const [delay,duration,period]=mild?[0,16,20]:[8,6,24]
  const phase=t%period-delay
  const firing=phase>=0&&phase<duration
  const start=mild&&t<period?1:phase/.55
  const stop=(duration-phase)/.55
  const level=firing?Math.min(1,start,stop):0
  const runningTime=Math.floor(t/period)*duration+Math.min(duration,Math.max(0,phase))
  return {firing,level,runningTime,rate:1-.32*(1-level)**2}
}

// Mute never changes the combustion gate for vibration and condensation.
export function vehicleActivity(id,state){
  const {kind,rpm,induction,layout}=vehicleProfile(id)
  const {film,time=0,engineTime=0}=state
  if(!film&&state.operation){
    const {key,combustion,time:t,stationary}=state.operation
    const firing=Number(combustion)
    const moving=!stationary,regen=key==='regen'
    const boost=key==='launch'&&(induction==='turbo'||induction==='supercharged') ? .4 : 0
    const motor=Number((kind==='ev'||kind==='hybrid'||kind==='mild'||id==='rs7r')&&
      key!=='brake'&&key!=='cruise'&&key!=='idle'&&(key!=='charge'||id==='rav4'))
    const bench=teslaDrives[id]
    const drive=bench&&moving&&motor ? {
      time:mechanismTime(state.operation),shaftHz:bench.outputHz*bench.ratio*mechanismRate(state.operation)
    } : null
    return {combustion:firing,rpm:rpm*firing,crank:firing*t*2*Math.PI,machinery:.68*firing,
      boost,cooling:.18,gears:moving?.54:0,motor,
      drive,motorSpeed:drive?drive.shaftHz/40:motor?(stationary?.18:regen?mechanismRate(state.operation):.68):0,
      engineGain:firing,engineRate:key==='idle'?1:key==='launch'?1.45:1.2}
  }
  const t=film?time:engineTime
  const view=subject(id,state)
  const load=film?tourLoad(id,layout,view,time):0
  const inspection=!film && view==='all'
  const overview=inspection&&!state.amount&&!state.transition
  const cycle=overview&&(kind==='hybrid'||kind==='mild')?idleCycle(t,kind==='mild'):null
  const combustion=Number(cycle?.firing??engineRunning(id,kind,view,film,time))
  const electric=kind==='ev'||kind==='hybrid'||kind==='mild'
  // The RAV4's variable-speed demonstration does not land on a whole
  // revolution at shutdown. Hold its actual angle until MG1 restarts it.
  const elapsed=cycle?.runningTime??t
  const crank=id==='rav4'&&(cycle||combustion)
    ? elapsed*3.4+1.5*(1-Math.cos(.75*elapsed))
    : combustion*t*2*Math.PI
  const boost=combustion*(view==='blower'||view==='boost' ? 1 : view==='air' ? .58 : 0)
  const machinery=combustion*(mechanicalFocus[view]??(inspection ? .68 : .12))
  const liquidCoolers=view==='air'&&(layout==='w16'||id==='durango')
  const cooling=coolingFocus[view]??(liquidCoolers ? .52 : electric ? .32 : .09)
  const gears=gearFocus[view]??(inspection ? .46 : 0)
  const electricLaunch=kind==='hybrid'&&view==='all'&&!combustion
  const motor=electric&&!(kind==='mild'&&cycle&&!combustion)
    ? (motorFocus[view]??(inspection||electricLaunch ? .72 : 0)) : 0
  const drive=!film&&state.xray&&teslaDrives[id]&&motor ? teslaRun(id,t) : null
  const motorSpeed=drive ? drive.shaftHz/40 : motor?rotorSpeed(id,view,time,film):0
  // The IONIQ's virtual shift briefly changes torque, not its fixed gear ratio.
  return {combustion,rpm:combustion*rpm,crank,machinery,boost,cooling,gears,
    motor:motor*(1+Math.min(load,0)),motorSpeed,drive,
    engineGain:cycle?.level??combustion,engineRate:cycle?.rate??(1+Math.max(load,0))}
}
