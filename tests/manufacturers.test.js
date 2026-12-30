import test from 'node:test'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {createServer} from 'vite'
import {ids} from '../src/cars/models.js'

test('manufacturer filter covers the full picker and preserves vehicle identity',async t=>{
  // The catalog includes Vite raw caption imports.
  const vite=await createServer({configFile:false,server:{middlewareMode:true,hmr:false,watch:null},optimizeDeps:{noDiscovery:true}})
  t.after(()=>vite.close())
  const {cars,manufacturers,vehiclesForMake}=await vite.ssrLoadModule('/src/catalog.js')
  const all=vehiclesForMake('')
  const expected=Object.values(cars).sort((a,b)=>a.name.localeCompare(b.name,'en',{numeric:true,sensitivity:'base'}))
  assert.deepEqual(all,expected)
  assert.deepEqual(manufacturers,['Audi','BMW','Bugatti','BYD','Chevrolet','Dodge','Ford','Honda','Hyundai','Kia','Lamborghini','Lexus','Mazda','Mercedes-Benz','Nissan','Porsche','Subaru','Tesla','Toyota'])
  const rav4=Object.fromEntries(cars.rav4.systems)
  assert.equal(rav4.frontBrake,'Brake')
  assert.equal(rav4.frontLeft,undefined)
  assert.equal(rav4.rear,'Rear drive')
  assert.deepEqual(cars.juniper.systems.filter(([k])=>['front','rear'].includes(k)),[['front','Front drive'],['rear','Rear drive']])
  for(const car of all){
    const labels=car.systems.map(([,label])=>label)
    assert.equal(new Set(labels).size,labels.length)
    for(const label of labels)if(!['rav4','juniper'].includes(car.id))
      assert.doesNotMatch(label,/^(front|rear|left|right|driver|passenger) /i)
  }
  const grouped=manufacturers.flatMap(make=>{
    const logo=new URL('../public/makes/'+make.toLowerCase()+'.svg',import.meta.url)
    assert.match(readFileSync(logo,'utf8'),/<svg\b[^>]*viewBox=/,make)
    const matches=vehiclesForMake(make)
    assert.ok(matches.length)
    for(const car of matches) {
      assert.equal(car,cars[car.id])
      if(make==='Mercedes-Benz')assert.match(car.name,/^Mercedes-(?:Benz|AMG) /)
      else assert.ok(car.name.startsWith(make+' '))
    }
    return matches.map(car=>car.id)
  })
  assert.deepEqual(grouped.sort(),[...ids].sort())
  assert.deepEqual(vehiclesForMake('BMW').map(car=>car.id),['m2','m3','g90','f90','x6'])
  assert.deepEqual(vehiclesForMake('Lexus').map(c=>c.id).sort(),['gx550','is350','is500','ls500h','nx350h'])
  assert.deepEqual(vehiclesForMake('Chevrolet').map(c=>c.id),['captiva','zr1'])
  assert.deepEqual(vehiclesForMake('BYD').map(c=>c.id),['seal','u9'])
  assert.deepEqual(vehiclesForMake('Tesla').map(c=>c.id).sort(),['cybertruck','juniper','model3','models','modelx'])
})
