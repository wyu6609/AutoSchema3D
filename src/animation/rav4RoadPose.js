import { rav4Road } from './powertrain.js'
import { Matrix4, MeshBasicMaterial } from 'three'
import { brakePressure } from '../brakePressure.js'
import { operatingFlow } from '../cars/operatingFlow.js'

// Keep the installed wheels and hydraulic parts. The tour replaces only
// the engine, hybrid drives and power electronics with the animated rig.
export function rav4RoadPose(root,scene) {
  const lines=root.children.filter(mesh=>mesh.userData.brakePath)
    .map(group=>({group,name:group.userData.ranges[0].name}))
  const signals=operatingFlow(scene,lines)
  const pressure = [false,true].map(()=>new MeshBasicMaterial({
    color:0xef4136,toneMapped:false,transparent:true,depthWrite:false,
  }))
  const brakes=[], wheels=[], turn=new Matrix4(), origin=new Matrix4()
  for(const mesh of root.children){
    const first=mesh.userData.ranges?.[0]
    if(!first)continue
    const disc=mesh.name==='brakes' && /brake disc/i.test(first.name)
    const clamp=mesh.name==='brakes'&&mesh.userData.ranges.some(p=>p.name==='Caliper')
    if(mesh.name==='wheels'||disc){
      const x=first.bounds.min.x<0?-1.345:1.345
      wheels.push({mesh,x,rest:new Matrix4()})
    }else if(mesh.name==='hydraulics'||mesh.name==='brakeControls'||clamp){
      const frontLeft=mesh.name==='hydraulics'?/front left$/i.test(first.name):
        mesh.name==='brakes'&&first.bounds.min.x<0&&first.bounds.min.z>0
      // The fixed-corner batch also contains the dust shield and bracket.
      // Colour only the pads, piston and caliper during brake inspection.
      const bands=clamp?mesh.userData.ranges.map(p=>({
        start:p.indexStart,count:p.until-p.indexStart,
        materialIndex:/brake pad$|^Caliper$|^Caliper piston$/i.test(p.name)?1:0,
      })):null
      brakes.push({mesh,frontLeft,bands,groups:mesh.geometry.groups,
        materials:[null,pressure[+frontLeft]],finish:null})
    }
  }
  let turning=false
  function reset(){
    if(turning)for(const {mesh,rest} of wheels){
      mesh.matrix.copy(rest)
      mesh.matrixWorldNeedsUpdate=true
    }
    turning=false
    signals.show(null)
    for(const b of brakes)if(b.finish){
      b.mesh.material=b.finish
      if(b.bands)b.mesh.geometry.groups=b.groups
      b.finish=null
    }
  }
  function update({operation,mode,amount,selected,thumbnail,transition,reducedMotion}){
    if(!operation||thumbnail||transition||selected)return
    signals.show(operation,mode==='brakeSystem'?'brakes':mode,!!amount)
    if(operation.key==='brake')for(const [i,material] of pressure.entries())
      material.opacity=.15+.85*brakePressure(operation,!!i)
    if(operation.key==='brake')for(const b of brakes){
      if(!b.mesh.visible || !['all','brakeSystem','brakeControls','frontBrake','rearBrake'].includes(mode))continue
      b.finish=b.mesh.material
      if(b.bands){
        b.materials[0]=b.finish
        b.mesh.geometry.groups=b.bands
        b.mesh.material=b.materials
      }else b.mesh.material=pressure[+b.frontLeft]
    }
    if(amount||reducedMotion?.matches||!['all','brakeSystem','frontBrake','rearBrake','frontWheel','rearWheel'].includes(mode))return
    const angle=rav4Road(operation)
    if(!angle)return
    turning=true
    for(const {mesh,x,rest} of wheels){
      rest.copy(mesh.matrix)
      turn.makeRotationZ(angle).setPosition(x,.364,0)
      mesh.matrix.multiplyMatrices(turn,origin.makeTranslation(-x,-.364,0)).multiply(rest)
      mesh.matrixWorldNeedsUpdate=true
    }
  }
  return {reset,update,dispose(){reset();signals.dispose();for(const m of pressure)m.dispose()}}
}
