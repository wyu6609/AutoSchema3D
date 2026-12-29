import test from 'node:test'
import assert from 'node:assert/strict'
import {Group} from 'three'
import {vehicles} from '../src/directory/vehicles.js'
import {directoryConfig} from '../src/directory/engineering.js'
import {exterior} from '../src/directory/exterior.js'
import {continuousTrim} from '../src/directory/continuousTrim.js'

test('smooth trim shares rings, keeps its section and caps only the ends',()=>{
  const path=Array.from({length:12},(_,i)=>[.2*Math.sin(i/10),.2*Math.cos(i/10),.01*i])
  const caps=[]
  let skin
  const run=continuousTrim({
    bead:()=>assert.fail('unexpected fallback'),
    panel:(_,points,project)=>caps.push(points.map(([x,y])=>project(x,y))),
    skin:(_,rows)=>{skin=rows}
  })
  run('satin',path,.004,8)
  assert.equal(skin.length,path.length)
  for(const [i,row] of skin.entries()){
    assert.equal(row.length,9)
    assert.deepEqual(row[0],row.at(-1))
    for(const p of row)assert.ok(Math.abs(Math.hypot(...p.map((v,j)=>v-path[i][j]))-.004)<1e-8)
  }
  assert.deepEqual(caps,[skin[0].slice(0,-1),skin.at(-1).slice(0,-1)])
})

test('short, sharp, repeated and closed trim paths retain the original builder',()=>{
  const a=[0,0,0],b=[1,0,0],c=[2,0,0],d=[3,0,0]
  for(const path of [[a,b],[a,b,c,d,[3,1,0]],[a,b,b,c,d],[a,b,c,d,a]]){
    const calls=[]
    continuousTrim({bead:(...args)=>calls.push(args)})('seal',path,.01,5)
    assert.deepEqual(calls,[['seal',path,.01,5]])
  }
})

function meshes(id,tier){
  const list=[]
  exterior({id,vehicle:vehicles[id],config:directoryConfig(id),profile:{tier},part(name){
    const group=new Group()
    group.name=name
    list.push(group)
    return group
  }})
  const layout=[]
  let bytes=0,triangles=0
  for(const part of list)for(const {geometry:g,material} of part.children){
    g.computeBoundingBox()
    const {min,max}=g.boundingBox
    layout.push([part.name,material.name,...min.toArray(),...max.toArray()])
    for(const a of [g.index,...Object.values(g.attributes)])bytes+=a.array.byteLength
    triangles+=g.index.count/3
    g.dispose()
    material.dispose()
  }
  return {layout,bytes,triangles}
}

test('Medium trim reduces buffers without losing a service part or changing panel fit',()=>{
  for(const [id,v] of Object.entries(vehicles)){
    if(v.style)continue
    const high=meshes(id,'High'),medium=meshes(id,'Medium')
    assert.ok(medium.bytes<high.bytes*.9,id)
    assert.ok(medium.triangles<high.triangles,id)
    assert.equal(medium.layout.length,high.layout.length,id)
    medium.layout.forEach(([part,finish,...bounds],i)=>{
      const [name,material,...original]=high.layout[i]
      assert.equal(part,name,id)
      assert.equal(finish,material,id)
      // A rotated hexagonal trim section can shift its extrema slightly.
      assert.ok(bounds.every((x,j)=>Math.abs(x-original[j])<.002),id+' '+name)
    })
  }
})
