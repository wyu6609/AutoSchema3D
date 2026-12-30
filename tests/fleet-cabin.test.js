import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,PerspectiveCamera,Raycaster,Scene,Vector3} from 'three'
import {renderProfile} from '../src/renderQuality.js'
import {createGlassFade} from '../src/animation/transparency.js'

// Regress the two distinct openings: below the wipers, and at the sensor
// cutout under the roof header. All probes use the assembled viewer scene.
// [cowl X, min depth Y, optional centre of sensor recess X, min Y]
const locations={
  rs7r:[-.986,.85,-.441,1.21],
  elantran:[-1.029,.84,-.49,1.2],
  zr1:[-.662,.7,-.089,1.07],
  m2:[-.756,.792,-.284,1.12],
  gt3rs:[-.862,.72,-.317,1.07],
  civictyper:[-1.009,.77,-.51,1.16],
  gryaris:[-1.052,.8,-.52,1.24],
  grcorolla:[-1.137,.79],
  sienna:[-1.382,.91],
  '4runner':[-.984,1.1],
  fk8:[-1.115,.79],
  everest:[-1.023,1.03],
  raptor:[-1.289,1.16],
}

for(const [id,[x,min,mount,header]] of Object.entries(locations)){
  test(id+' windshield and cowl separate the glass from the running gear',async t=>{
    const old=globalThis.requestAnimationFrame
    globalThis.requestAnimationFrame=fn=>queueMicrotask(fn)
    t.after(()=>{if(old)globalThis.requestAnimationFrame=old
      else delete globalThis.requestAnimationFrame})
    const world=new Scene(),scene=new Group(),camera=new PerspectiveCamera(18,1.6)
    world.add(scene)
    const {loadCar}=await import('../src/'+id+'.js')
    const profile=renderProfile({dpr:1,cores:4,memory:4},'Low')
    const car=await loadCar({profile,scene,camera,grid:{},shadow:{},renderer:{},glassFade:createGlassFade(),progress(){}})
    t.after(()=>car.dispose())
    const pose={yaw:-90,pitch:78,zoom:1}
    function draw(doors){
      car.draw({mode:'all',amount:0,doors},pose)
      scene.updateMatrixWorld(true)
    }
    draw()
    const wind=scene.getObjectByName('Windshield')
    const probe=(x,z,objects=scene.children)=>new Raycaster(new Vector3(x,3,z),new Vector3(0,-1,0))
      .intersectObjects(objects.filter(o=>o.visible)).find(h=>!h.object.material.transparent)
    if(mount){
      for(const z of [-.025,0,.025]){
        const hit=probe(mount,z,[wind])
        assert.ok(hit?.point.y>header,'Open sensor mount at '+[mount,z])
      }
    }
    for(const z of [-.184,0,.184]){
      const hit=probe(x,z)
      assert.ok(hit?.point.y>min,'See-through cowl at '+[x,z]+' above '+hit?.object.parent.name)
    }
    if(id==='rs7r'){
      const cab=scene.getObjectByName('Cabin floor and insulation')
      for(const [x,z,y] of [[-.53,0,.454],[.35,.21,.395],[-.56,.28,.246]]){
        assert.ok(probe(x,z,[cab])?.point.y>y,'Exposed propeller shaft or exhaust shield')
      }
      for(const name of ['Driver RS seat','Passenger RS seat']){
        const seat=scene.getObjectByName(name)
        const thread=seat.children.find(m=>m.material.name==='Contrast stitching')
        const p=thread.geometry.attributes.position
        let outer=0
        for(let i=0;i<p.count;i++)if(p.getY(i)>.914&&p.getY(i)<.956&&Math.abs(p.getZ(i))>.469)outer++
        assert.ok(outer>8,'Missing full-width RS7-R embroidery')
      }
      draw({front:1,rear:1,hood:1,hatch:1})
      assert.ok(probe(-.97,0,[cab])?.point.y>.84,'Cowl moved with the hood')
    }
  })
}
