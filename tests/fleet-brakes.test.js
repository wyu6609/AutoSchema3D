import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Group,Vector3} from 'three'
import {castingKit} from '../src/cars/castings.js'
import {rearDrum} from '../src/cars/nissanDrum.js'
import {brakeHydraulics} from '../src/cars/brakeHydraulics.js'

const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,a+' vs '+b)
const bounds=node=>new Box3().setFromObject(node,true)

for(const [id,diameter,width,lugs] of [['kicks',.2032,.03,4],['versa',.2032,.03,4],['sentra',.2286,.04,5]]){
  for(const low of [true,false])test(id+' rear shoes, fixed cylinders and rotating drums at '+(low?'low':'high')+' detail',()=>{
    const parts=new Map()
    const part=name=>{
      assert.ok(!parts.has(name))
      const group=new Group()
      parts.set(name,group)
      return group
    }
    const kit=castingKit(part)
    const x=1.31,z=.73,radius=.32
    const corners=[]
    for(const side of [1,-1]){
      const label=side===1?'Rear left ':'Rear right '
      rearDrum({id,item:kit.item,running:{lugs},low},{x,z,radius},side,label)
      corners.push({x:-x,y:radius,z:z*side,clamp:[-x,radius,z*side]})
    }
    kit.finish()
    for(const side of [1,-1]){
      const label=side===1?'Rear left ':'Rear right '
      const clamp=parts.get(label+'wheel cylinder and bleeder').userData.hydraulicPort
      assert.ok(bounds(parts.get(label+'wheel cylinder and bleeder')).containsPoint(new Vector3(...clamp)))
      corners.push({x,y:radius,z:z*side,clamp,drum:true})
      for(const type of ['leading','trailing']){
        const shoe=parts.get(label+type+' brake shoe')
        const box=bounds(shoe)
        // Sample the outer friction arc, excluding the hold-down spring and pin.
        const vertices=shoe.children[0].geometry.attributes.position
        const surface=[]
        for(let i=0;i<vertices.count;i++){
          if(Math.hypot(vertices.getX(i)-x,vertices.getY(i)-radius)>diameter/2-.0008)
            surface.push(vertices.getZ(i))
        }
        close(Math.max(...surface)-Math.min(...surface),width)
        close(type==='leading'?x-box.min.x:box.max.x-x,diameter/2-.0007)
      }
    }
    kit.spin(.78)
    for(const [name,g] of parts){
      const moving=/brake drum|hub flange/.test(name)
      assert.equal(g.children[0].quaternion.w!==1,moving,name)
    }
    brakeHydraulics(part,corners,id)
    for(const {clamp,z,drum} of corners){
      if(!drum)continue
      const line=parts.get('Brake line and flex hose - rear '+(z>0?'left':'right'))
      const points=line.children[0].geometry.attributes.position
      const port=new Vector3(...clamp),point=new Vector3()
      let gap=Infinity
      for(let i=0;i<points.count;i++)gap=Math.min(gap,point.fromBufferAttribute(points,i).distanceTo(port))
      assert.ok(gap<.008,'flex hose must reach the wheel cylinder')
    }
  })
}
