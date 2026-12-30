import {collectionModels} from './cars/collectionModels.js'
import {alphabeticalIds,models} from './cars/models.js'
import { chapters, duration, parseCaptions } from './animation/timeline.js'
import subtitles from './animation/en.srt?raw'
import {extendedTeslas,savingsDuration,savingsStart} from './animation/teslaSequence.js'
import film from './juniper-tour.json'

const brakeControls=['brakeControls','Brake controls']
const brakeViews=[['brakes','Brakes'],brakeControls,['wheelBrake','Disc brake']]
const lights=[['headlights','Headlights'],['taillights','Taillights']]

export const cars = {
  rav4: {
    id: 'rav4', make: 'Toyota', name: 'Toyota RAV4', spec: '2022  ·  Hybrid SE AWD',
    chapters, duration, captions: parseCaptions(subtitles),
    systems: [
      ['all','Full vehicle'], ['engine','Engine'], ['hybrid','Hybrid system'],
      ['transaxle','Transaxle'], ['battery','Battery'], ['suspension','Suspension'],
      ['frontBrake','Brake'], ['brakeSystem','Brake system'], brakeControls, ['frame','Chassis'], ['frontWheel','Wheel'],
      ['inverter','Inverter'], ['rear','Rear drive'], ['exhaust','Exhaust'],
      ['cooling','Cooling'], ...lights,
    ],
  },
  f150: {
    id:'f150', make:models.f150.make, name:models.f150.name, spec:'2026  ·  Raptor R  ·  5.2L V8',
    duration:90,
    systems:[
      ['all','Full vehicle'], ['engine','V8 engine'], ['blower','Supercharger'],
      ['gearbox','Transmission'], ['drive','Drivetrain'], ['frame','Chassis'],
      ['suspension','Suspension'], ...brakeViews, ['wheels','Wheels'],
      ['cooling','Cooling & intake'], ['exhaust','Exhaust'], ['cab','Interior'], ['body','Body'], ...lights,
    ],
  },
  ...Object.fromEntries(Object.entries(models).filter(([,m])=>m.systems).map(([id,m])=>[id,{
    ...m,id,duration:extendedTeslas.has(id)?savingsStart(id)+savingsDuration:90,systems:[
      ['all','Full vehicle'],...m.systems,
      ...(['Tesla','BYD'].includes(m.make) ? [['frontUnit','Drive unit (front)'],['rearUnit','Drive unit (rear)']] : []),
      ...(m.make==='Tesla' ? [['switchgear','Battery controls']] : []),
      ['frame','Chassis'],['suspension','Suspension'],
      ...brakeViews,...(['venue','sentra','kicks','versa'].includes(id)?[['drum','Drum brake']]:[]),
      ['wheels','Wheels'],['cooling','Cooling'],...(m.electric?[]:[['exhaust','Exhaust']]),
      ['cab','Interior'],...(m.cockpit?[['cockpit',m.hud===false?'Dashboard':'Dashboard & HUD'],['seats','Seats']]:[]),
      ['body','Body'],...lights,
    ],
  }])),
  juniper: {
    id: 'juniper', make: 'Tesla', name: 'Tesla Model Y', spec: '2026  ·  Juniper Premium AWD',
    chapters: film.map(([name], i) => [18 * i, name]),
    duration: savingsStart('juniper')+savingsDuration,
    captions: film.flatMap((lines,i) => {
      const cuts = [0,5.8,11.7,18]
      return lines.slice(1).map((text,j) => ({start:i*18+cuts[j], end:i*18+cuts[j+1], text}))
    }),
    systems: [
      ['all','Full vehicle'], ['cut','Powertrain'], ['pack','Battery'], ['switchgear','Battery controls'],
      ['front','Front drive'], ['rear','Rear drive'], ['suspension','Suspension'],
      ...brakeViews, ['charging','Charging'], ['thermal','Thermal system'], ['sensors','Cameras'],
      ['cabin','Interior'], ['structure','Chassis'], ['wheels','Wheels'], ...lights,
    ],
  }
}

const vehicles=alphabeticalIds.map(id=>cars[id])
export const manufacturers=[...new Set(vehicles.map(car=>car.make))].sort((a,b)=>a.localeCompare(b,'en'))
export function vehiclesForMake(make) {
  return make ? vehicles.filter(car=>car.make===make) : vehicles
}

export function home(mode, film = false, id) {
  if (film) return {yaw: 0, pitch: 0, zoom: 1}
  if(id==='wrx'||id==='g700'||id==='santafe'||Object.hasOwn(collectionModels,id)){
    if(mode==='cab')return {yaw:id==='gt86'?-74:74,pitch:36,zoom:1}
    if(mode==='seats')return {yaw:id==='gt86'?-40:40,pitch:22,zoom:1}
  }
  const [yaw,pitch] = ({
    all: [50, 11.5], cockpit:[176,12], seats:[42,16], frontBrake:[58,17], frontWheel:[58,17], lampLeft:[42,14],
    headlights:[24,11], taillights:[156,11],
    wheelBrake:[57,17], drum:[65,14], frontUnit:[67,23], rearUnit:[111,24], switchgear:[33,47], brakeControls:[43,28], ipu:[41,35], brakeSystem:[47,31],
    frame:[47,31], battery:[38,24], pack:[38,24],
    charging:[133,30], rear:[135,22], cut:[45,26], cabin:[55,25],
  })[mode] || [44,20]
  return {yaw, pitch, zoom:1}
}
