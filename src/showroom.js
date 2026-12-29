export const featured=[
  {id:'grcorolla',front:['Turbocharger',34,51],rear:['GR-FOUR AWD',76,64]},
  {id:'m3',front:['Twin-turbo six',35,40],rear:['Rear differential',80,54]},
  {id:'juniper',front:['Battery pack',55,72],rear:['Rear motor',76,58]},
  {id:'f150',front:['Supercharger',34,38],rear:['Driveshaft',66,60]},
]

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
  if(car.id==='m3')return year+' · Competition'
  if(car.id==='juniper')return year+' · Premium AWD'
  return year+' · '+trim
}
