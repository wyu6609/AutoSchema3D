import {ids} from './cars/models.js'

// Locations on the illustrative cutaways, in percent of the image frame.
const markers={
  modelx:[['Battery pack',65,69],['Rear motors',81,56]],
  cybertruck:[['Battery pack',54,67],['Rear motor',73,61]],
  grcorolla:[['Turbocharger',34,51],['GR-FOUR AWD',76,64]],
  m3:[['Twin-turbo six',35,40],['Rear differential',80,54]],
  juniper:[['Battery pack',55,72],['Rear motor',76,58]],
  f150:[['Supercharger',34,38],['Driveshaft',66,60]],
  rav4:[['Hybrid drive',33,51],['Rear motor',77,70]],
  crv:[['2.0L hybrid',33,48],['AWD drive',77,68]],
  camry:[['3.5L V6',33,49],['Exhaust',69,72]],
  f90:[['Twin-turbo V8',35,46],['M xDrive',77,66]],
  g90:[['Twin-turbo V8',35,45],['Battery pack',69,75]],
  x6:[['4.4L V8',34,47],['xDrive',77,66]],
  rs5:[['2.9L V6',33,47],['Sport diff',77,65]],
  rs3:[['Inline-five',34,48],['Torque splitter',76,65]],
  '4runner':[['4.0L V6',35,47],['Rear axle',75,69]],
  k5:[['Turbo four',34,50],['Exhaust',69,73]],
  miata:[['2.0L engine',34,48],['Rear diff',77,66]],
  civic:[['2.0L engine',34,50],['Exhaust',67,72]],
  accord:[['1.5L turbo',34,48],['Exhaust',67,72]],
  corolla:[['2.0L engine',34,48],['Exhaust',68,72]],
  altima:[['2.5L engine',34,48],['Exhaust',69,72]],
  sentra:[['2.0L engine',34,48],['Exhaust',69,72]],
  elantra:[['2.0L engine',34,48],['Exhaust',69,71]],
  mazda3:[['2.5L engine',34,47],['Exhaust',69,72]],
  mustang:[['5.0L V8',35,46],['Rear diff',76,66]],
  rogue:[['Turbo three',34,48],['Exhaust',69,72]],
  tucson:[['2.5L engine',34,48],['Exhaust',69,72]],
  sportage:[['2.5L engine',34,48],['Exhaust',69,72]],
  cx5:[['2.5L engine',34,48],['Rear diff',76,67]],
  cx50:[['2.5L engine',34,48],['Rear diff',76,67]],
  forester:[['Boxer four',34,49],['Rear diff',76,67]],
  outback:[['Boxer four',34,49],['Rear diff',76,67]],
  highlander:[['2.4L turbo',34,47],['Exhaust',69,72]],
  pilot:[['3.5L V6',34,47],['Exhaust',69,72]],
  telluride:[['3.8L V6',34,47],['Exhaust',69,72]],
  palisade:[['3.8L V6',34,47],['Exhaust',69,72]],
  explorer:[['2.3L turbo',34,47],['Rear diff',76,67]],
  hrv:[["2.0L engine",33,51],["Exhaust",69,72]],
  passport:[["3.5L V6",33,50],["Rear diff",76,68]],
  corollacross:[["2.0L engine",33,50],["Exhaust",68,72]],
  grandhighlander:[["2.4L turbo",33,49],["Exhaust",68,72]],
  cx30:[["2.5L engine",33,53],["Rear diff",76,66]],
  kicks:[["1.6L engine",32,51],["Exhaust",68,72]],
  murano:[["3.5L V6",32,51],["Exhaust",68,72]],
  pathfinder:[["3.5L V6",32,51],["Exhaust",68,72]],
  crosstrek:[["Boxer four",32,53],["Rear diff",74,67]],
  ascent:[["Turbo boxer",32,52],["Rear diff",75,68]],
  kona:[["2.0L engine",32,51],["Exhaust",68,72]],
  seltos:[["2.0L engine",33,51],["Rear diff",76,68]],
  forte:[["2.0L engine",32,52],["Exhaust",68,72]],
  cx9:[["2.5L turbo",32,51],["Rear diff",76,68]],
  soul:[["2.0L engine",31,52],["Exhaust",68,72]],
  venue:[["1.6L engine",31,52],["Exhaust",68,72]],
  edge:[["2.0L turbo",32,51],["Rear diff",76,68]],
  broncosport:[["1.5L turbo",32,53],["Rear diff",76,68]],
  sorento:[["2.5L engine",33,51],["Exhaust",68,72]],
  versa:[["1.6L engine",32,52],["Exhaust",68,72]],
  impreza:[["Boxer four",32,52],["Rear diff",76,68]],
  legacy:[["Boxer four",32,52],["Rear diff",76,68]],
  wrx:[["Turbo boxer",32,52],["Rear diff",76,68]],
  brz:[["Boxer four",33,51],["Rear diff",76,68]],
  gr86:[["Boxer four",33,51],["Rear diff",76,68]],
  corollahatch:[["2.0L engine",32,52],["Exhaust",68,72]],
  santafe:[["2.5L turbo",32,52],["Exhaust",68,72]],
  sonata:[["2.5L engine",32,52],["Exhaust",68,72]],
  k4:[["2.0L engine",32,52],["Exhaust",68,72]],
  mazda3hatch:[["2.5L engine",32,52],["Exhaust",68,72]],
}

// Use the catalog for membership. The four launch vehicles keep their order.
const lineup=new Set(['grcorolla','m3','juniper','f150',...ids])
export const featured=Array.from(lineup).filter(id=>ids.includes(id)).map(id=>{
  const [front,rear]=markers[id]||[]
  return {id,front,rear}
})

const firstRow=['m3','juniper','f150','rav4']
const normalize=text=>text.toLowerCase().replace(/[^a-z0-9]/g,'')
export function filterCars(cars,query,make){
  const tokens=query.trim().toLowerCase().split(/\s+/).map(normalize).filter(Boolean)
  const order=new Set([...firstRow,...Object.keys(cars)])
  return Array.from(order,id=>cars[id]).filter(car=>{
    if(!car || (make && car.make!==make))return false
    if(query.trim()&&!tokens.length)return false
    const text=normalize([car.name,car.title,car.spec,car.id].join(' '))
    return tokens.every(token=>text.includes(token))
  })
}

export function summary(car){
  const [year,trim]=car.spec.split('·').map(s=>s.trim())
  if(car.id==='f90')return year+' · F90 Competition'
  if(car.id==='m3')return year+' · Competition'
  if(car.id==='juniper')return year+' · Premium AWD'
  return year+' · '+trim
}
