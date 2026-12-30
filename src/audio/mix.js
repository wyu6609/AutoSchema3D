import {teslaDrives} from '../animation/teslaDrive.js'
import {vehicleProfile} from './activity.js'

// The existing five-language MP3s stay on their native media element.
// Most average -26 dBFS. These earlier mixes differ by up to 9 dB.
// Trim only the effects under the quieter voices. The RAV4 already has foley.
const trims={
  f150:{en:.4,cmn:.52,zh:.44,'bn-BD':.65},
  crv:{en:.42,cmn:.48,zh:.36,hi:.8},
  camry:{en:.48,zh:.58,'bn-BD':.77},
  f90:{en:.46},g90:{en:.44},
}
// [loop, reference rpm]. Select by layout and induction before pitch correction.
// A V8 plug-in retains its twin-turbo sound when the engine comes online.
const engines={
  i3:['triple',820],i4:['four',755],h4:['boxer',750],i5:['five',780],
  i6:['straightSix',720],v6:['six',710],h6:['flatSix',860],v8:['eight',680],
  v10:['v10',900],w16:['w16',750],transaxleV8:['turboEight',680],
  race:['raceEight',1020],sport:['sportFour',805],large:['largeFour',725],
  diesel:['diesel',760],supercharged:['superEight',680],truck:['truckV6',700],
  powerSplit:['powerSplit',1020],twoMotor:['twoMotor',1050],parallel:['parallel',960],
  hybridV6:['hybridV6',920],maxFour:['maxFour',910],
}
const turbo={i4:['turboFour',780],h4:['turboBoxer',770],v6:['turboV6',720],v8:['turboEight',680]}

export function engineSample({kind,layout,induction,liters,hybrid,sport}){
  if(kind==='diesel')return engines.diesel
  if(hybrid&&engines[hybrid])return engines[hybrid]
  if(induction==='supercharged')return engines.supercharged
  if(layout==='i4'&&sport&&induction==='turbo')return engines.sport
  if(layout==='i4'&&liters>=2.4&&induction==='natural')return engines.large
  if(layout==='v8'&&liters>=6&&induction==='natural')return engines.race
  if(induction==='turbo'){
    if(layout==='v6'&&liters>=3.4)return engines.truck
    if(turbo[layout])return turbo[layout]
  }
  return engines[layout]
}

export function tourGain(id,lang){
  return .132*(trims[id]?.[lang]??(id==='f90'||id==='g90' ? .59 : 1))
}

// The idle loops carry the real-time firing rhythm (cylinders * rpm / 120).
// The lighter tappet accent follows the slower crank visible in a cutaway.
export function stroke(crank,cylinders){
  return Math.floor(crank*cylinders/(4*Math.PI))
}

// All Tesla cutaways share the same drive sounds. Mix each loop just once
// to avoid beating between multiple copies of the same tone.
function mixTesla(id,mode,a,gain,side,front,layer){
  const {twinRear,teeth}=teslaDrives[id]
  const {shaftHz}=a.drive
  const rate=shaftHz/30
  const frontOnly=mode==='front'||mode==='frontUnit'
  const rearOnly=mode==='rear'||mode==='rearUnit'
  const axle=frontOnly ? -1 : rearOnly ? 1 : twinRear ? .33 : .16
  const pan=.32*side*axle
  const volume=gain*(.6+.4*a.motor)*(1-.12*axle*front)
  const rotor=volume*(.095+.06*a.motor)
  // Track the dominant sideband, 4 shaft harmonics above the fixed carrier.
  const whineRate=(4994+4*shaftHz)/(4994+4*30)
  layer('teslaRotor',rotor*.9,rate,pan)
  layer('teslaWhine',rotor*(rearOnly ? .039 : .036),whineRate,pan)
  if(mode==='gearbox'&&teeth)layer('helical',rotor*.1,rate*(teeth[0]/20),pan)
}

export function mixVehicle(state,layer){
  const {carId:id,activity:a,film,mode,orbit,amount,lang}=state
  const p=vehicleProfile(id)
  const close=film&&state.transparency===0 ? .38 : 1
  const gain=film?tourGain(id,lang):.43*(1-.56*amount)
  const side=film?0:Math.sin(orbit.yaw*Math.PI/180)
  const front=film?0:Math.cos(orbit.yaw*Math.PI/180)
  if(a.drive)return mixTesla(id,mode,a,gain,side,front,layer)
  if(!film&&state.xray&&teslaDrives[id]){
    // In a stationary battery or charging inspection only the cooling loop runs.
    layer('pump',gain*(.022+.096*a.cooling),.87+.19*a.cooling,-.23*side)
    return
  }
  const rearEngine=id==='gt3rs'||id==='sto'||p.layout==='w16'
  const engineSide=rearEngine?side:-side
  const engineFront=rearEngine?-front:front
  const detail=a.machinery*close
  const diesel=p.kind==='diesel'
  const ready=(p.hybrid||p.kind==='mild')&&!film&&mode==='all'
  const quiet=ready&&p.hybrid
  const engineGain=gain*a.engineGain*(quiet ? .44 : 1)
  if(a.combustion){
    const [sample,rpm]=engineSample(p)
    const exhaust=!film&&mode==='exhaust'
    const body=p.hybrid ? .76 : diesel ? .68 : p.sport ? 1.05 : p.cylinders<5 ? .9 : 1
    const rate=a.rpm*a.engineRate
    const distance=diesel ? .85-.18*detail-.16*front : .93-.07*detail-.105*front
    layer(sample,engineGain*body*(exhaust?1.16:distance),rate/rpm,.32*side)
    if(diesel)layer('valves',engineGain*(.055+.32*detail)*(1+.15*front),.76+rate/3500,.31*engineSide)
    else {
      // Accessory belt and muted valve motion. Keep the hard injector clack
      // out of the gasoline mix, especially in a whole-car inspection.
      const focus=mode==='engine'||mode==='valves'||film&&a.machinery===1
      const level=.016+(focus ? .14 : .055)*detail
      layer('accessory',engineGain*level*(1+.24*engineFront),.73+rate/3150,.31*engineSide)
    }
    if(a.boost){
      const pressure=engineGain*a.boost*close
      if(id==='durango'){
        // Follow the rig's crank pulley and three-lobe drive rotor. Place
        // the eighth harmonic of the passes on our 600 Hz gear tone.
        layer('helical',pressure*.045,rate/60*2.36*3*8/600,.27*engineSide)
        layer('air',pressure*.16,a.engineRate,.27*engineSide)
      }else{
        layer('air',pressure*.21,1.35+.65*(a.engineRate-1),.27*engineSide)
      }
    }
  }
  if(quiet){
    // Keep a faint electrical bed with a little cooling under load. The
    // motor-generator spins up with the engine, then falls silent in READY.
    const pitch=p.hybrid==='twoMotor'?1.11:p.hybrid==='parallel' ? .94 : p.hybrid==='powerSplit'?1:.87
    layer('inverter',gain*.034,pitch,-.18*side)
    layer('pump',gain*(.018+.027*a.engineGain),.83+.08*a.engineGain,-.23*side)
    if(a.combustion)layer('rotor',gain*.047*a.engineGain,pitch*.89*a.engineRate,-.16*side)
  }else if(ready){
    // A stopped 48 V starter-generator cannot provide EV traction.
    const off=1-a.engineGain
    layer('inverter',gain*(.043+.056*off),.87*(.96+.05*off),-.18*side)
    if(a.combustion)layer('rotor',gain*.064*a.engineGain,.81*a.engineRate,-.16*side)
  }else{
    if(a.cooling>.1)layer('pump',gain*(.21+.36*a.cooling),.87+.19*a.cooling,-.23*side)
    if(a.motor)layer('rotor',gain*.47*a.motor*close,.64+.87*a.motorSpeed,
      (mode==='rear' ? .3 : -.16)*side)
  }
  if(a.gears&&!ready){
    const mesh=diesel ? .265 : p.kind==='ev' ? .029
      : a.motor&&!a.combustion ? .045 : a.gears>.6 ? .075 : .014
    layer('mesh',gain*mesh*a.gears*close,1.19+.48*a.motorSpeed,-.08*side)
  }
  if(a.machinery>.4){
    const level=diesel ? .23 : a.machinery===1 ? .034 : .011
    return {beat:stroke(a.crank,p.cylinders),level:engineGain*detail*level}
  }
}
