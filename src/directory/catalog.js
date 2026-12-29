import {vehicles} from './vehicles.js'

export function modelFor(v){
  const make=v.make,name=v.name,boost=/turbo/i.test(v.engine)
  const part=/boxer/i.test(v.engine)?'h4':v.engine.match(/I[34]|V[68]/i)[0].toLowerCase()
  return {
    make,name,title:name+' '+v.trim,spec:[v.year,v.trim,v.drive].join('  ·  '),part,cockpit:true,hud:false,
    systems:[['engine',v.engine],
      ...(v.hybrid?[['hybrid',v.motorKW+' kW traction motor'],['battery',v.batteryVolts+' V battery']]:[]),
      ...(boost?[['boost','Turbocharger']]:[]),['intake','Intake'],
      ['valves','Valve train'],['gearbox',v.transmission],['drive',v.drive+' drivetrain']],
  }
}
export const directoryModels=Object.fromEntries(Object.entries(vehicles).map(([id,v])=>[id,modelFor(v)]))
