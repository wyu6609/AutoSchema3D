import {vehicles} from '../directory/vehicles.js'
import {core} from './core.js'
import {europe} from './europe.js'
import {asia} from './asia.js'

const directory=Object.fromEntries(Object.entries(vehicles).map(([id,v])=>[id,{...v,body:v.kind,fuel:v.hybrid?'hybrid':'gas'}]))
export const specs = {...core, ...europe, ...asia, ...directory}

const bodies = {
  coupe:'Coupe', wagon:'Wagon', suv:'SUV', coupeSuv:'Coupe SUV', sedan:'Sedan', fastback:'Sportback',
  pickup:'Crew cab pickup', roadster:'Roadster', hatchback:'Hatchback',
}
const fuels = {
  gas:'Gasoline', hybrid:'Hybrid', mild:'Mild hybrid', phev:'Plug-in hybrid', ev:'Electric',
}
const transmissions = {
  automatic:'automatic', manual:'manual', dct:'dual-clutch', eCVT:'Electronic CVT',
  single:'Single-speed', hybrid:'Hybrid direct drive',
}

// Keep EPA city/highway/combined ratings separate. A plug-in hybrid has
// a second set of gasoline-only estimates, independent of the MPGe values.
export function specDetails(id) {
  const car = specs[id]
  const {body,fuel,engine,transmission,speeds,drive,torque,hp,seats,mpg,mpge,range,sources} = car
  const efficiency = mpge || mpg
  const unit = mpge ? 'MPGe' : 'MPG'
  const metrics = [
    hp ? [fuel==='gas'?'Power':'System power',hp,'hp'] : ['EPA range',range,'mi'],
    efficiency ? ['Combined',efficiency[2],unit] : ['Wheelbase',car.wheelbaseMm,'mm'],
    ['Seating',seats,'seats'],
  ]
  const rows = [
    ['Body style',bodies[body]],
    ['Powertrain',fuels[fuel]],
    [fuel==='ev'?'Motors':'Engine',engine],
    ['Drivetrain',drive],
    ['Transmission',directory[id]?transmission:(speeds ? speeds+'-speed ' : '')+transmissions[transmission]],
  ]
  if(car.hybrid)rows.push(
    ['Traction motor',car.motorKW+' kW'],['Hybrid battery',car.batteryVolts+' V'],
    ['Engine torque',car.engineTorque+' lb-ft'],['Motor torque',car.motorTorque+' lb-ft'],
  )
  if(torque)rows.push(['Torque',torque+' lb-ft'])
  if(efficiency)rows.push(['City / highway',efficiency[0]+' / '+efficiency[1]+' '+unit])
  if(fuel==='phev')rows.push(
    ['Gas only',mpg[2]+' MPG combined'],
    ['Electric range','Up to '+range+' mi'],
  )
  return {metrics,rows,sources,hasRatings:Boolean(efficiency)}
}
