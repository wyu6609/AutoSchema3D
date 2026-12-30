import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Color,Group,Matrix4,PerspectiveCamera,Quaternion,Vector3} from 'three'
import {loadCar as juniper} from '../src/juniper.js'
import {createGlassFade} from '../src/animation/transparency.js'
import {mechanismTime,startOperation} from '../src/operatingModes.js'
import {teslaMotors,teslaChassis} from '../src/cars/tesla2026Systems.js'
import {highlandMotor,highlandChassis} from '../src/cars/model3Systems.js'
import {bydMotors} from '../src/cars/bydDrive.js'
import {u9Chassis} from '../src/cars/u9Mechanical.js'
import {bz4xPower} from '../src/cars/toyotaElectricDrive.js'
import {dimensions as bz4x} from '../src/bz4x.js'
import {dimensions as seal} from '../src/seal.js'

const close=(a,b,name)=>assert.ok(Math.abs(a-b)<1e-6,name+' '+a+' vs '+b)
const axis=new Vector3(0,0,1)
const angle=(mesh,radians)=>close(mesh.quaternion.angleTo(new Quaternion().setFromAxisAngle(axis,radians)),0,mesh.parent.name)

for(const [id,motor,count,dimensions] of [
  ['model3',highlandMotor,2],['models',teslaMotors,3],['modelx',teslaMotors,3],['cybertruck',teslaMotors,2],
  ['seal',bydMotors,2,seal],['u9',bydMotors,4],['bz4x',bz4xPower,2,bz4x],
]){
  test(id+' returns power without reversing the shafts and parks during charging',t=>{
    const root=new Group()
    const part=(name,system)=>{
      const node=new Group()
      node.name=name
      node.userData.system=system
      root.add(node)
      return node
    }
    t.after(()=>root.traverse(node=>{
      if(node.isInstancedMesh)node.dispose()
      if(node.isMesh){node.material.dispose();node.geometry.dispose()}
    }))
    const ctx={id,part,dimensions,profile:{tier:'Low'}}
    const spin=motor(ctx)
    const chassis=id==='u9'?u9Chassis:id==='model3'?highlandChassis:motor===teslaMotors?teslaChassis:null
    const drive=chassis?.(ctx)
    const all=re=>root.children.filter(g=>re.test(g.name)).map(g=>g.children[0])
    const paths=root.children.filter(g=>g.userData.powerPath)
    assert.equal(paths.length,count)
    for(const g of paths){
      const path=g.userData.powerPath
      assert.ok(path.every(p=>p.length===3&&p.every(Number.isFinite)))
      assert.ok(Math.abs(path[0][0])<Math.abs(path.at(-1)[0]),g.name)
    }
    if(chassis){
      const plugs=root.children.filter(g=>g.userData.chargePath)
      assert.equal(plugs.length,id==='u9'?2:1)
      for(const g of plugs){
        const path=g.userData.chargePath
        assert.ok(Math.abs(path.at(-1)[2])>.6)
      }
    }
    const rotors=all(/motor rotor/i)
    assert.equal(rotors.length,count)
    const outputs=all(/final drive and differential|independent final drive|reduction gear and (?:wheel output|differential)/)
    assert.equal(outputs.length,count)
    const wheels=all(/CV half shaft|wheel and tire|ventilated brake rotor|carbon ceramic brake rotor/i)
    for(const key of ['ev','regen','brake','charge']){
      const op=startOperation(id,key)
      op.time=.031
      const time=mechanismTime(op)
      spin(time,0,op.phase)
      drive?.(time,0,op.phase)
      const theta=key==='charge'?0:1.6*time
      for(const m of [...outputs,...wheels])angle(m,theta)
      for(const m of rotors)assert.ok(key==='charge'?m.rotation.z===0:m.rotation.z>theta,m.parent.name)
    }
    if(id==='cybertruck'){
      // Regress the old nominal-vs-visible ratio drift after 100 wheel turns.
      const wheel=2*Math.PI*100+.182
      spin(wheel/1.6,0,'regen')
      const ratio=(62/16)**2
      assert.equal(ratio.toFixed(2),'15.02')
      for(const m of [...rotors,...all(/input pinion/)])angle(m,wheel*ratio)
      for(const m of all(/reduction gear and countershaft/))angle(m,-wheel*62/16)
    }
    const banks=root.children.flatMap(g=>g.children.filter(m=>m.isInstancedMesh))
    if(['models','modelx','cybertruck'].includes(id)){
      const truck=id==='cybertruck'
      assert.equal(banks.length,truck?4:5)
      assert.equal(new Set(banks.map(m=>m.geometry)).size,1)
      assert.equal(banks.reduce((n,m)=>n+m.count,0),truck?1344:7920)
      for(const m of banks){
        assert.ok(m.boundingBox.max.y<.5)
        const size=m.boundingBox.getSize(new Vector3())
        assert.ok(size.x<(truck?2.407:.384)&&size.z<(truck?.328:1.404))
      }
    }
  })
}

test('Juniper routes charge from inlet, regeneration toward pack and ABS to a single corner',async t=>{
  const scene=new Group(),camera=new PerspectiveCamera(18,1.5)
  t.mock.method(globalThis,'fetch',async path=>new Response(readFileSync(new URL('../public/'+path,import.meta.url))))
  const car=await juniper({scene,camera,shadow:{material:{}},glassFade:createGlassFade(),
    build:it=>{while(!it.next().done){}},progress(){}})
  t.after(()=>car.dispose())
  const batches=[],pulses=[]
  scene.traverse(m=>{
    if(m.isBatchedMesh)batches.push(m)
    if(m.userData.route)pulses.push(m)
  })
  function draw(key,time,amount=0){
    const operation=key?{...startOperation('juniper',key),time}:null
    car.draw({mode:'all',amount,xray:true,operation},{yaw:39,pitch:20,zoom:1})
    return pulses.filter(p=>p.visible)
  }
  function pose(key){
    const mesh=batches.find(m=>m.userData.keys.includes(key))
    const instance=mesh.userData.keys.indexOf(key)
    const color=new Color()
    mesh.getColorAt(instance,color)
    return {matrix:mesh.getMatrixAt(instance,new Matrix4()),color}
  }
  draw(null,0)
  const base=pose('fl_caliper').color
  const off=pose('rear_rotor').matrix
  const charge=draw('charge',0)
  assert.equal(charge.length,1)
  assert.equal(charge[0].userData.route,'charge')
  const inlet=charge[0].position.x
  draw('charge',1.3)
  assert.ok(charge[0].position.x<inlet)
  assert.ok(pose('rear_rotor').matrix.equals(off))
  const axes=draw('ev',0)
  assert.equal(axes.length,2)
  const pack=axes[0].position.clone()
  draw('regen',0)
  assert.ok(axes[0].position.distanceTo(pack)>.35)
  draw('regen',1.51)
  assert.ok(axes[0].position.distanceTo(pack)<.035)
  assert.ok(!pose('rear_rotor').matrix.equals(off))
  assert.equal(draw('abs',1.2).length,8,'all four branches display during release')
  assert.equal(draw('abs',1.6).length,6,'isolated left front holds without a flow indication')
  const release=pose('fl_caliper').color
  const other=pose('fr_caliper').color
  assert.equal(draw('abs',2.1).length,8,'all branches display on reapplication')
  draw('abs',2.74)
  assert.ok(pose('fl_caliper').color.r>release.r)
  assert.ok(pose('fr_caliper').color.equals(other))
  assert.equal(draw('brake',.8,.7).length,0)
  draw(null,0)
  assert.ok(pose('fl_caliper').color.equals(base))
})
