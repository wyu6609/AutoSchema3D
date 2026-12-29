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
  assert.deepEqual(all,Object.values(cars))
  assert.deepEqual(manufacturers,['Audi','BMW','Ford','Honda','Kia','Mazda','Tesla','Toyota'])
  const grouped=manufacturers.flatMap(make=>{
    const logo=new URL('../public/makes/'+make.toLowerCase()+'.svg',import.meta.url)
    assert.match(readFileSync(logo,'utf8'),/<svg\b[^>]*viewBox=/,make)
    const matches=vehiclesForMake(make)
    assert.ok(matches.length)
    for(const car of matches) {
      assert.equal(car,cars[car.id])
      assert.ok(car.name.startsWith(make+' '))
    }
    return matches.map(car=>car.id)
  })
  assert.deepEqual(grouped.sort(),[...ids].sort())
  assert.deepEqual(vehiclesForMake('BMW').map(car=>car.id),['f90','g90','x6','m3'])
  assert.deepEqual(vehiclesForMake('Tesla'),[cars.juniper])
})
