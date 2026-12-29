// Only metadata is resident at startup. Geometry is imported per vehicle.
export const models={
  f150:{name:'Ford F-150',title:'Ford F-150 Raptor R',part:'v8'},
  crv:{"name":"Honda CR-V","spec":"2026  ·  Sport Touring Hybrid AWD","title":"Honda CR-V Sport Touring Hybrid","part":"i4","systems":[["engine","2.0L engine"],["hybrid","Hybrid motors"],["battery","Battery"],["gearbox","Transaxle"],["drive","AWD"],["intake","Air intake"]]},
  camry:{"name":"Toyota Camry","spec":"2024  ·  TRD  ·  3.5L V6","title":"Toyota Camry TRD V6","part":"v6","systems":[["engine","V6 engine"],["intake","Air intake"],["gearbox","Transmission"],["drive","Front drive"]]},
  f90:{"cockpit":true,"audio":"en","name":"BMW M5 Competition","spec":"2023  ·  F90  ·  M xDrive","title":"BMW M5 Competition F90","part":"v8","systems":[["engine","S63 V8"],["boost","Twin turbos"],["intake","Intake"],["gearbox","M Steptronic"],["drive","M xDrive"]]},
  g90:{"cockpit":true,"audio":"en","name":"BMW M5","spec":"2025  \u00b7  G90  \u00b7  M Hybrid","title":"BMW M5 G90 M Hybrid","part":"v8","systems":[["engine","S68 V8"],["boost","Twin turbos"],["hybrid","Electric motor"],["battery","Battery"],["intake","Intake"],["gearbox","M Steptronic"],["drive","M xDrive"]]},
  x6:{"cockpit":true,"audio":"en","name":"BMW X6","spec":"2024  \u00b7  M60i xDrive  \u00b7  G06","title":"BMW X6 M60i xDrive","part":"v8","systems":[["engine","S68 V8"],["boost","Twin turbos"],["hybrid","Starter-generator"],["battery","48 V battery"],["intake","Intake"],["gearbox","Steptronic"],["drive","xDrive"]]},
  m3:{"cockpit":true,"audio":"en","name":"BMW M3 Competition","spec":"2024  \u00b7  G80  \u00b7  Rear-wheel drive","title":"BMW M3 Competition G80","part":"i6","systems":[["engine","S58 inline-six"],["boost","Twin turbos"],["intake","Intake"],["gearbox","M Steptronic"],["drive","Rear drive"],["differential","Active M differential"]]},
  "rs5":{"cockpit":true,"hud":true,"audio":"en","name":"Audi RS 5","spec":"2024  \u00b7  Sportback  \u00b7  quattro","title":"Audi RS 5 Sportback","part":"v6","systems":[["engine","2.9 TFSI V6"],["boost","Twin turbos"],["intake","Intake"],["gearbox","Tiptronic"],["drive","quattro"],["differential","Sport differential"]]},
  "rs3":{"cockpit":true,"hud":true,"audio":"en","name":"Audi RS 3","spec":"2024  \u00b7  Sedan  \u00b7  quattro","title":"Audi RS 3 Sedan","part":"i5","systems":[["engine","2.5 TFSI five-cylinder"],["boost","Turbocharger"],["intake","Intake"],["gearbox","S tronic"],["drive","quattro"],["differential","Torque splitter"]]},
}
export const ids=['rav4','juniper',...Object.keys(models)]
export const modelName=id=>models[id]?.title??(id==='juniper'?'Tesla Model Y Juniper':'Toyota RAV4 Hybrid')
