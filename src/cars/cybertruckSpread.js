// Full-vehicle offsets in metres. The pack lid belongs between the modules
// and the floor, and the bed must clear the rear inverter and contactors.
export function truckTarget(name,offset){
  if(name.startsWith('Structural underbody'))return {y:-1.40}
  if(name==='Lower aerodynamic shield')return {y:-1.60}
  if(name.endsWith('glycol cooling pipes'))return {y:-1.03}
  if(name==='Structural pack top and seat crossmembers')return {x:-.42,y:.56,z:0}
  if(name==='Ancillary bay and insulated bus supports')return {y:.38}
  if(name==='High and low side current shunts')return {z:-.44}
  if(name.endsWith('pack contactor'))return {x:.12,y:.71}
  if(name==='Passenger floor and sill covers')return {x:-.12,y:.63,z:0}
  if(name==='Cargo bed and bulkhead')return {x:1.42,y:.82,z:0}
  if(name==='Cargo bed liner and tie-down rails')return {x:1.24,y:1.50,z:0}
  if(name==='Rear left charging socket and onboard charger')return {x:.89,y:1.24,z:.86}

  // Keep both axles symmetrical. Separate the motor internals from the
  // rack and cables, and the dampers from the suspension uprights.
  const end=name.startsWith('Front ')?-1:1
  if(name.endsWith('stator windings'))return {x:end*.36,z:-.57}
  if(name.includes('motor rotor'))return {y:.15,z:-.71}
  if(name.endsWith('locking differential actuator'))return {z:-.49}
  if(name.endsWith('steer-by-wire rack and actuator'))return {x:end,y:.48}
  if(name.endsWith('anti-roll bar and end links'))return {x:end*.97,y:-.38}
  if(name.endsWith('air spring and adaptive damper'))return {y:.75}
  if(name.endsWith('wheel arch trim'))return {z:Math.sign(offset.z)*1.86}

  if(name.endsWith(' seat'))return {y:1.61}
  if(name.startsWith('Minimal dashboard'))return {y:.96}
  if(name.startsWith('Landscape touchscreen'))return {y:1.53}
  if(name.startsWith('Rearview mirror'))return {y:1.43}
  if(name==='Steering yoke and control column')return {x:-.41,y:1.26,z:.43}
  if(name.endsWith(' pedal'))return {x:-.45,y:-.27}
}
