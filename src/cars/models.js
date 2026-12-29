import {directoryModels} from '../directory/catalog.js'
// Only metadata is resident at startup. Geometry is imported per vehicle.
export const models={
  f150:{make:'Ford',name:'Ford F-150',title:'Ford F-150 Raptor R',part:'v8'},
  crv:{make:'Honda',"name":"Honda CR-V","spec":"2026  ·  Sport Touring Hybrid AWD","title":"Honda CR-V Sport Touring Hybrid","part":"i4","systems":[["engine","2.0L engine"],["hybrid","Hybrid motors"],["battery","Battery"],["gearbox","Transaxle"],["drive","AWD"],["intake","Air intake"]]},
  camry:{make:'Toyota',"name":"Toyota Camry","spec":"2024  ·  TRD  ·  3.5L V6","title":"Toyota Camry TRD V6","part":"v6","systems":[["engine","V6 engine"],["intake","Air intake"],["gearbox","Transmission"],["drive","Drivetrain"]]},
  camryhybrid:{make:'Toyota',cockpit:true,hud:false,name:'Toyota Camry Hybrid',spec:'2025  ·  Hybrid FWD  ·  2.5L',title:'Toyota Camry Hybrid FWD',part:'i4',systems:[['engine','2.5L engine'],['hybrid','Motor generators'],['gearbox','Hybrid transaxle'],['battery','Hybrid battery'],['drive','Drivetrain'],['intake','Air intake'],['valves','Valvetrain']]},
  f90:{make:'BMW',"cockpit":true,"name":"BMW M5 Competition","spec":"2023  ·  F90  ·  M xDrive","title":"BMW M5 Competition F90","part":"v8","systems":[["engine","S63 V8"],["boost","Twin turbos"],["intake","Intake"],["gearbox","M Steptronic"],["drive","M xDrive"]]},
  g90:{make:'BMW',"cockpit":true,"name":"BMW M5","spec":"2025  \u00b7  G90  \u00b7  M Hybrid","title":"BMW M5 G90 M Hybrid","part":"v8","systems":[["engine","S68 V8"],["boost","Twin turbos"],["hybrid","Electric motor"],["battery","Battery"],["intake","Intake"],["gearbox","M Steptronic"],["drive","M xDrive"]]},
  x6:{make:'BMW',"cockpit":true,"name":"BMW X6","spec":"2024  \u00b7  M60i xDrive  \u00b7  G06","title":"BMW X6 M60i xDrive","part":"v8","systems":[["engine","S68 V8"],["boost","Twin turbos"],["hybrid","Starter-generator"],["battery","48 V battery"],["intake","Intake"],["gearbox","Steptronic"],["drive","xDrive"]]},
  supra:{make:'Toyota',cockpit:true,hud:true,name:'Toyota GR Supra',spec:'2025  ·  3.0 Premium  ·  Rear-wheel drive',title:'Toyota GR Supra 3.0 Premium',part:'i6',systems:[['engine','B58 inline-six'],['boost','Twin-scroll turbo'],['intake','Intake'],['gearbox','8-speed automatic'],['drive','Drivetrain'],['differential','Active differential']]},
  m3:{make:'BMW',"cockpit":true,"name":"BMW M3 Competition","spec":"2024  \u00b7  G80  \u00b7  Rear-wheel drive","title":"BMW M3 Competition G80","part":"i6","systems":[["engine","S58 inline-six"],["boost","Twin turbos"],["intake","Intake"],["gearbox","M Steptronic"],["drive","Drivetrain"],["differential","Active M differential"]]},
  "rs5":{make:'Audi',"cockpit":true,"hud":true,"name":"Audi RS 5","spec":"2024  \u00b7  Coupe  \u00b7  quattro","title":"Audi RS 5 Coupe","part":"v6","systems":[["engine","2.9 TFSI V6"],["boost","Twin turbos"],["intake","Intake"],["gearbox","Tiptronic"],["drive","quattro"],["differential","Sport differential"]]},
  "rs3":{make:'Audi',"cockpit":true,"hud":true,"name":"Audi RS 3","spec":"2024  \u00b7  Sedan  \u00b7  quattro","title":"Audi RS 3 Sedan","part":"i5","systems":[["engine","2.5 TFSI five-cylinder"],["boost","Turbocharger"],["intake","Intake"],["gearbox","S tronic"],["drive","quattro"],["differential","Torque splitter"]]},
  "4runner":{make:'Toyota',"cockpit":true,"hud":false,"name":"Toyota 4Runner","spec":"2024  \u00b7  TRD Pro  \u00b7  4WD","title":"Toyota 4Runner TRD Pro","part":"v6","systems":[["engine","1GR-FE V6"],["intake","Intake"],["gearbox","5-speed automatic"],["drive","Part-time 4WD"],["differential","Locking differential"]]},
  "k5":{make:'Kia',"cockpit":true,"hud":false,"name":"Kia K5 GT","spec":"2026  \u00b7  GT1  \u00b7  Front-wheel drive","title":"Kia K5 GT","part":"i4","systems":[["engine","2.5L four-cylinder"],["boost","Turbocharger"],["intake","Intake"],["gearbox","8-speed wet DCT"],["drive","Drivetrain"]]},
  "miata":{make:'Mazda',"cockpit":true,"hud":false,"name":"Mazda MX-5 Miata","spec":"2024  \u00b7  Club  \u00b7  6-speed manual","title":"Mazda MX-5 Miata Club","part":"i4","systems":[["engine","SKYACTIV-G 2.0"],["intake","Intake"],["gearbox","6-speed manual"],["drive","Drivetrain"],["differential","Asymmetric LSD"]]},
  "grcorolla":{make:'Toyota',"cockpit":true,"hud":false,"name":"Toyota GR Corolla","spec":"2024  \u00b7  Circuit Edition  \u00b7  GR-FOUR","title":"Toyota GR Corolla Circuit Edition","part":"i3","systems":[["engine","G16E-GTS three-cylinder"],["boost","Turbocharger"],["intake","Intake"],["gearbox","6-speed manual"],["drive","GR-FOUR"],["differential","Differential"]]},
  modelx:{make:'Tesla',name:'Tesla Model X Plaid',title:'Tesla Model X Plaid',spec:'2026  ·  Plaid  ·  Tri motor AWD',electric:true,part: 'motor',cockpit:true,hud:false,systems:[['hybrid','Electric motor'],['battery','Battery'],['gearbox','Reduction gears'],['drive','AWD drivetrain'],['charging','Charging']]},
  model3:{make:'Tesla',name:'Tesla Model 3',title:'Tesla Model 3 Highland Long Range AWD',spec:'2024  ·  Long Range AWD  ·  Highland',electric:true,part: 'motor',cockpit:true,hud:false,systems:[['hybrid','Electric motor'],['battery','Battery'],['gearbox','Reduction gears'],['drive','AWD drivetrain'],['charging','Charging']]},
  cybertruck:{make:'Tesla',name:'Tesla Cybertruck',title:'Tesla Cybertruck Premium AWD',spec:'2026  ·  Premium AWD  ·  Dual motor',electric:true,part: 'motor',cockpit:true,hud:false,systems:[['hybrid','Electric motor'],['battery','Battery'],['gearbox','Reduction gears'],['drive','AWD drivetrain'],['charging','Charging']]},
  ...directoryModels,
}
export const ids=['rav4','juniper',...Object.keys(models)]
export const modelName=id=>models[id]?.title??(id==='juniper'?'Tesla Model Y Juniper':'Toyota RAV4 Hybrid')

// Display names include the make. Use natural numbering (CX-9 before CX-50)
// without changing the registry order used by routes and build scripts.
const byName=new Intl.Collator('en',{numeric:true,sensitivity:'base'})
const displayName=id=>models[id]?.name??modelName(id)
export const alphabeticalIds=[...ids].sort((a,b)=>byName.compare(displayName(a),displayName(b)))
