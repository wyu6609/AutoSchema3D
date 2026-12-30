import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,BufferGeometry,Float32BufferAttribute,Group,Mesh,Triangle,Vector3} from 'three'
import {loadFleet} from '../src/cars/fleetBody.js'
import {createPanelMotion} from '../src/cars/panelMotion.js'
import {splitPanel} from '../src/cars/fleetFit.js'

// Furthest rearward point and lowest point of the moving front doors in
// metres. Long rockers, quarter windows, exhausts and steps exceed these.
const limits={
  grcorolla:[.34,.235],gt3rs:[.67,.25],m2:[.66,.24],fk8:[.36,.24],
  rs7r:[.45,.23],amggt3:[.92,.30],zr1:[.86,.23],captiva:[.33,.27]
}
for(const [id,[end,floor]] of Object.entries(limits)){
  test(id+' keeps the sill on the body in the opening shot and manual view',async t=>{
    const car=await loadFleet(id),parts=[]
    t.after(()=>car.dispose())
    car.install(name=>{
      const group=new Group()
      parts.push({name,group})
      return group
    })
    for(const p of parts)p.bounds=new Box3().setFromObject(p.group,true)
    const get=name=>parts.find(p=>p.name===name)
    const motion=createPanelMotion(parts,id)
    const body=get('Body shell and wheel arches').group
    const closed=body.matrix.clone()
    for(const side of ['Driver','Passenger']){
      const door=get(side+' front door'),glass=get(side+' front door glass')
      assert.ok(door.bounds.max.x<end&&door.bounds.min.y>=floor-1e-6,side)
      assert.ok(door.bounds.max.x-door.bounds.min.x>.8)
      if(id==='grcorolla'){
        const sign=side==='Driver'?1:-1
        assert.ok(body.children.some(m=>{
          const b=new Box3().setFromObject(m,true)
          return b.min.x<-.9&&b.max.x>.9&&b.max.y<.4&&b.min.z*sign>.8
        }),side+' rocker is still present on the chassis')
      }
      if(id==='zr1')assert.ok(glass.bounds.max.x<.80)
      motion.apply(3)
      const opened=door.group.matrix.clone()
      assert.ok(!opened.equals(closed))
      assert.ok(glass.group.matrix.equals(opened))
      assert.ok(body.matrix.equals(closed))
      motion.apply(8.5)
      assert.ok(door.group.matrix.equals(closed))
      motion.set({front:1})
      assert.ok(door.group.matrix.equals(opened))
      assert.ok(body.matrix.equals(closed))
      motion.restore()
      assert.ok(glass.group.matrix.equals(closed))
    }
  })
}

test('a cut through a triangle vertex keeps both sides and interpolates UVs',()=>{
  const front=new Group(),shell=new Group(),g=new BufferGeometry()
  g.setAttribute('position',new Float32BufferAttribute([-1,0,0,1,0,0,0,1,0],3))
  g.setAttribute('uv',new Float32BufferAttribute([0,0,1,0,.5,1],2))
  g.setIndex([0,1,2])
  const mesh=new Mesh(g)
  front.add(mesh)
  splitPanel(front,shell,mesh.material,x=>x)
  for(const group of [front,shell]){
    const {index,attributes:{position,uv}}=group.children[0].geometry
    assert.equal(index.count,3)
    const points=Array.from(index.array,i=>new Vector3().fromBufferAttribute(position,i))
    assert.equal(new Triangle(...points).getArea(),.5)
    for(let i=0;i<position.count;i++)assert.equal(uv.getX(i),(position.getX(i)+1)/2)
  }
})
