// Restrict shortcuts to the vehicle's published component list. The same
// label can refer to different rigs in a hand-authored car and the fleet.
const choices={
  'Engine':['engine'],'Accessories':['engine'],'Engine + motor':['hybrid','engine'],
  'Battery':['battery','pack'],'Generator':['hybrid','transaxle'],'Inverter':['inverter','hybrid','cut'],
  'Motor':['hybrid','front','cut'],'Rear motor':['rear','rearUnit','drive','hybrid'],
  'Transmission':['gearbox','transaxle'],'Clutches':['gearbox'],'Launch gear':['gearbox'],'Belt drive':['gearbox'],
  'High lock-up':['gearbox'],'Low lock-up':['gearbox'],'Charge port':['charging','battery','pack'],
  'Wheels':['wheels','frontWheel'],'Rear wheels':['rear','wheels'],'Pedal':['brakeControls'],
  'Hydraulics':['brakeControls'],'ABS valves':['brakeControls'],
  'Wheel brakes':['brakes','brakeSystem'],'Left front brake':['wheelBrake','frontBrake'],
}
export function operationTarget(car,step){
  return choices[step]?.find(target=>car.systems.some(([name])=>name===target))
}
