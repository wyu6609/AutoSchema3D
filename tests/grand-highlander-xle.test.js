import assert from 'node:assert/strict'
import test from 'node:test'
import {Box3,Group,Raycaster,Vector3} from 'three'
import {bodyFinish} from '../src/paint.js'
import {performanceChassis} from '../src/cars/performanceChassis.js'
import {directoryConfig} from '../src/directory/engineering.js'
import {exterior} from '../src/directory/exterior.js'
import {vehicles} from '../src/directory/vehicles.js'

const id='grandhighlander',vehicle=vehicles[id]
const bounds=g=>new Box3().setFromObject(g,true)
const near=(a,b,d=.0005)=>assert.ok(Math.abs(a-b)<d,`${a} expected ${b} ± ${d}`)

function model(tier){
  const scene=new Group(),config=directoryConfig(id)
  const part=(name,system,offset)=>{
    const g=new Group()
    g.name=name
    g.userData={system,offset}
    scene.add(g)
    return g
  }
  performanceChassis({part,id,config,profile:{tier}})(0,0,'all')
  exterior({id,vehicle,config,part,profile:{tier}})
  scene.updateMatrixWorld(true)
  const body=scene.children.filter(n=>n.userData.system==='body')
  const get=name=>{
    const parts=scene.children.filter(p=>p.name===name)
    assert.equal(parts.length,1,name)
    return parts[0]
  }
  return {scene,body,config,get}
}

for(const tier of ['Low','Medium','High']){
  test('Grand Highlander XLE '+tier+' body, split lamps and concealed outlet',()=>{
    const {scene,body,config,get}=model(tier)
    const shell=new Box3()
    for(const g of body){
      if(!/mirror/.test(g.name))shell.union(bounds(g))
      assert.ok(g.userData.offset.every(Number.isFinite),g.name)
      for(const m of g.children){
        assert.ok(m.geometry.attributes.position.array.every(Number.isFinite),g.name)
        assert.ok(m.geometry.attributes.normal.array.every(Number.isFinite),g.name)
      }
    }
    // US Toyota brochure p. 20 has separate values with and without the antenna.
    near(shell.min.x,config.front)
    near(shell.max.x,config.rear)
    near(shell.max.z-shell.min.z,1.989)
    near(bounds(get('Roof outer pressing')).max.y,1.781,.003)
    near(bounds(get('Roof antenna')).max.y,1.831)
    near(shell.max.y,1.831)
    assert.equal(body.filter(g=>g.name.endsWith(' door')).length,4)
    assert.equal(config.running.tips,1)
    assert.equal(config.running.spokes,10)
    assert.equal(config.running.rim,18)
    near(2*config.axis,2.949)
    const tip=bounds(get('Exhaust outlet trim'))
    assert.ok(tip.max.x<config.rear-.2)
    assert.ok(tip.min.y>config.clearance)
    assert.ok(tip.intersectsBox(bounds(get('Rear silencer and tailpipe'))))
    assert.ok(bounds(get('Centre pipe and resonator')).intersectsBox(bounds(get('Rear silencer and tailpipe'))))

    for(const side of ['Left','Right']){
      const front=get(side+' headlamp'),rear=get(side+' tail lamp')
      assert.ok(bounds(front).max.x>-2.01)
      assert.ok(bounds(rear).min.x<2.18)
      assert.ok(bounds(rear).max.x>2.57)
      // A single sampled cover must straddle the return instead of a
      // detached triangular appendage with daylight below the shoulder.
      const sign=side==='Left'?1:-1
      for(const [group,x1,x2,y] of [[front,-2.115,-2.026,1.067],[rear,2.347,2.243,1.102]]){
        const lens=group.children.filter(m=>m.material.transparent)
        assert.equal(lens.length,1)
        for(let k=0;k<=12;k++){
          const x=x1+(x2-x1)*k/12
          const ray=new Raycaster(new Vector3(x,y,1.09*sign),new Vector3(0,0,-sign),0,.24)
          assert.ok(ray.intersectObjects(lens,true).length,group.name+' open at '+x)
        }
      }
      const rail=get(side+' silver roof rail')
      assert.ok(rail.children.some(m=>m.material.name==='Satin aluminum'))
      for(const axle of ['front','rear']){
        const center=new Vector3(config.axis*(axle==='front'?-1:1),config.tire,.83*sign)
        const arch=get(side+' '+axle+' wheel arch')
        for(let step=-8;step<=8;step++){
          const t=step*Math.PI/18
          const hit=new Raycaster(center,new Vector3(Math.sin(t),Math.cos(t),0)).intersectObject(arch,true)[0]
          assert.ok(hit&&hit.distance-config.tire>.04,arch.name+' clearance '+step)
        }
      }
    }
    const cover=get('Front bumper cover')
    const cooling=get('Upper grille and lower cooling intake')
    for(const z of [-.32,0,.32]){
      const ray=new Raycaster(new Vector3(-3,.59,z),new Vector3(1,0,0))
      assert.equal(ray.intersectObject(cover,true).length,0,'paint inside opening')
      const hit=ray.intersectObjects(cooling.children.filter(m=>m.material.name==='Air guides'))[0]
      assert.ok(hit&&hit.point.x>config.front+.06,'missing recessed intake backing')
    }
    const lid=get('Liftgate lower panel')
    const panel=lid.children.filter(m=>m.material.name==='Metallic pearl')
    const trace=z=>new Raycaster(new Vector3(3,.965,z),new Vector3(-1,0,0)).intersectObjects(panel)[0].point.x
    assert.ok(trace(.38)-trace(0)>.026,'plate pocket lacks depth')
    assert.ok(bounds(lid).min.y>bounds(get('Rear bumper and diffuser')).min.y+.38)
    const color=0xb72328
    bodyFinish(scene,id).apply(color)
    for(const g of body)for(const m of g.children){
      assert.equal(m.material.color.getHex()===color,m.material.name==='Metallic pearl',g.name)
    }
  })
}
