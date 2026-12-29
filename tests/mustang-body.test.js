import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Group,Raycaster,Vector3} from 'three'
import {directoryConfig} from '../src/directory/engineering.js'
import {vehicles} from '../src/directory/vehicles.js'
import {exterior} from '../src/directory/exterior.js'
import {surfaces} from '../src/directory/mustangSections.js'

const near=(a,b,e=.0001)=>assert.ok(Math.abs(a-b)<e,a+' vs '+b)
const box=o=>new Box3().setFromObject(o,true)
const ray=(o,p,d)=>new Raycaster(new Vector3(...p),new Vector3(...d)).intersectObject(o,true)
const config=directoryConfig('mustang')
const vehicle=vehicles.mustang

test('Mustang GT bumper returns meet the fenders and deck at shared stations',()=>{
  const {side,nose,tail,fx,rx,backlight,belt}=surfaces(config)
  for(const s of [-1,1]){
    for(const [fn,x,low,high] of [[nose,fx,.18,.764],[tail,rx,.216,.994]]){
      for(let i=0;i<=64;i++){
        const y=low+(high-low)*i/64
        fn(s,y).forEach((p,j)=>near(p,side(s,x,y)[j],1e-9))
      }
    }
    backlight(0,s).forEach((p,j)=>near(p,side(s,rx,belt(rx))[j],1e-9))
  }
  near(nose(0,.186)[0],config.front)
  near(tail(0,.716)[0],config.rear)
  near(tail(0,.884)[0],config.rear-.16)
})

for(const tier of ['Low','High']){
  test(tier+' 300A body, open extractor, grille, glass, mirrors and tri-bar lamps',()=>{
    const parts=new Map(),shell=new Group(),mirrors=new Group()
    function part(name,system,offset){
      assert.ok(!parts.has(name),name)
      const g=new Group()
      g.name=name
      parts.set(name,g)
      assert.ok(offset.every(Number.isFinite),name)
      if(system==='body')(/ mirror$/.test(name)?mirrors:shell).add(g)
      return g
    }
    exterior({id:'mustang',part,config,vehicle,profile:{tier}})
    const b=box(shell),m=box(mirrors)
    near(b.min.x,config.front)
    near(b.max.x,config.rear)
    near(b.max.x-b.min.x,4.81076)
    near(b.max.y,1.397)
    near(b.max.z-b.min.z,1.91516)
    near(m.max.z-m.min.z,2.08026)
    const mesh=(name,mat)=>parts.get(name).children.find(o=>o.material.name===mat)
    const triangles=o=>o.geometry.index.count/3
    const grille=mesh('Upper grille and lower cooling intake','GT grille lattice')
    const budget=triangles(grille)+triangles(mesh('Front bumper cover','GT grille lattice'))
    assert.ok(budget>1200&&budget<=(tier==='High'?8000:1800))
    near(box(grille).min.z,-box(grille).max.z)
    assert.ok(box(grille).max.z>.57)
    const hood=parts.get('Hood'),insert=parts.get('Hood heat extractor')
    const down=[0,-1,0]
    for(const x of [-1.985,-1.95,-1.91])for(const z of [-.24,-.116,.116,.24]){
      const p=[x,1,z]
      assert.equal(ray(hood,p,down).length,0,'paint across the vent')
      assert.ok(ray(insert,p,down).length,'missing extractor')
    }
    for(const x of [-2.106,-1.785])assert.ok(ray(hood,[x,1,0],down).length)
    const vanes=mesh('Hood heat extractor','Extractor vanes')
    const v=vanes.geometry.attributes.position
    const spans=[]
    for(let i=0;i<v.count;i+=4*33)spans.push(v.getZ(i+32)-v.getZ(i))
    assert.equal(spans.length,3)
    assert.ok(spans.every(w=>w>.604))
    for(const s of [-1,1]){
      const side=s>0?'Left':'Right'
      const lens=mesh(side+' headlamp','Projection optic')
      assert.equal(triangles(lens),3*4*(tier==='High'?14:8))
      const bars=mesh(side+' tail lamp','Red LED tri-bar')
      for(const y of [.83,.937]){
        let count=0,on=false
        for(let i=0;i<=99;i++){
          const hit=ray(bars,[3,y,s*(.48+i*.004)],[-1,0,0]).length>0
          if(hit&&!on)count++
          on=hit
        }
        assert.equal(count,3)
      }
      for(let i=0;i<72;i++){
        const t=i*Math.PI/36,r=.04445
        const o=[3,.302+r*Math.sin(t),s*.675+r*Math.cos(t)]
        assert.equal(ray(parts.get('Rear bumper and diffuser'),o,[-1,0,0]).length,0)
      }
      assert.ok(box(parts.get(side+' door')).max.x>.75)
      assert.ok(box(parts.get(side+' quarter glass')).max.x>1.14)
    }
    assert.ok(parts.has('Fuel filler flap')&&box(parts.get('Fuel filler flap')).min.z>0)
    assert.ok(parts.has('Clutch, brake and accelerator pedals'))
    assert.equal([...parts.keys()].filter(name=>/^Row \d seat/.test(name)).length,4)
    for(const g of parts.values())for(const o of g.children){
      for(const a of Object.values(o.geometry.attributes))assert.ok(a.array.every(Number.isFinite),g.name)
      o.geometry.dispose()
      o.material.dispose()
    }
  })
}
