// Only metadata is resident at startup. Geometry is imported per vehicle.
export const models={
  f150:{name:'Ford F-150',title:'Ford F-150 Raptor R',part:'v8'},
  crv:{"name":"Honda CR-V","spec":"2026  ·  Sport Touring Hybrid AWD","title":"Honda CR-V Sport Touring Hybrid","part":"i4","systems":[["engine","2.0L engine"],["hybrid","Hybrid motors"],["battery","Battery"],["gearbox","Transaxle"],["drive","AWD"],["intake","Air intake"]]},
}
export const ids=['rav4','juniper',...Object.keys(models)]
export const modelName=id=>models[id]?.title??(id==='juniper'?'Tesla Model Y Juniper':'Toyota RAV4 Hybrid')
