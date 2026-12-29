import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Group} from 'three'
import {directoryConfig} from '../src/directory/engineering.js'
import {exterior} from '../src/directory/exterior.js'
import {vehicles} from '../src/directory/vehicles.js'

for(const id of ['is500','is350'])for(const tier of ['High','Low']){
  test(id+' '+tier+' joins the two removable rear guides and wraps them around the quarters',()=>{
    const parts=new Map()
    const part=name=>{
      const g=new Group()
      g.name=name
      parts.set(name,g)
      return g
    }
    exterior({id,part,config:directoryConfig(id),vehicle:vehicles[id],profile:{tier}})
    const bounds=(group,finish)=>{
      const mesh=parts.get(group).children.find(m=>m.material.name===finish)
      assert.ok(mesh,group+' needs '+finish)
      return new Box3().setFromObject(mesh,true)
    }
    const letters=bounds('Rear bumper and diffuser','Raised rear lettering')
    assert.ok(id==='is500'?letters.max.z<.07:letters.max.z>.2)
    const lip=bounds('Trunk lid','Black chrome')
    assert.ok(lip.max.z-lip.min.z>1.2)
    const joints=[]
    for(const side of ['Left','Right']){
      const lamp=side+' tail lamp'
      const band=bounds(lamp,'L-shaped rear light guide')
      assert.ok(band.max.z-band.min.z>.74)
      assert.ok(band.max.y-band.min.y>.09)
      const lens=bounds(lamp,'Laminated red optic')
      assert.ok(lens.max.x-lens.min.x>.3)
      const points=parts.get(lamp).children.find(m=>m.material.name==='Laminated red optic').geometry.attributes.position
      const center=[]
      for(let i=0;i<points.count;i++){
        if(Math.abs(points.getZ(i))<.0001)center.push([points.getX(i),points.getY(i)])
      }
      assert.ok(center.length>=2)
      joints.push(center)
    }
    assert.deepEqual(joints[0],joints[1])
  })
}
