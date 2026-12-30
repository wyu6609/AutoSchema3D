import {alphabeticalIds,modelName,models} from './cars/models.js'

export const featured=alphabeticalIds.map(id=>({id}))
export const defaultFeaturedId='models'

// Keep four real neighbors on each side of the first visit's nine-wide
// strip. Rotate at a make boundary without changing the directory order.
const makeOf=({id})=>models[id]?.make??modelName(id).split(' ')[0]
const initial=featured.findIndex(car=>car.id===defaultFeaturedId)
const firstMake=makeOf(featured.at(initial-4))
const start=featured.findIndex(car=>makeOf(car)===firstMake)
export const slides=[...featured.slice(start),...featured.slice(0,start)]

export function resolveFeaturedIndex(id=defaultFeaturedId){
  const saved=slides.findIndex(car=>car.id===id)
  return saved>=0?saved:slides.findIndex(car=>car.id===defaultFeaturedId)
}

const normalize=text=>text.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'')
export function filterCars(cars,query,make){
  const tokens=query.trim().toLowerCase().split(/\s+/).map(normalize).filter(Boolean)
  return alphabeticalIds.map(id=>cars[id]).filter(car=>{
    if(!car || (make && car.make!==make))return false
    if(query.trim()&&!tokens.length)return false
    const text=normalize([car.make,car.name,car.title,car.spec,car.id,car.aliases].join(' '))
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
