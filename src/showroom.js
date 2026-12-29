import {ids} from './cars/models.js'

// Use the catalog for membership. The four launch vehicles keep their order.
const lineup=new Set(['grcorolla','m3','juniper','f150',...ids])
export const featured=Array.from(lineup).filter(id=>ids.includes(id)).map(id=>({id}))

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
