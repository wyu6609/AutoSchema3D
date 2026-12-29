import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Group,Vector3} from 'three'
import {performanceMotor} from '../src/cars/performanceMotor.js'
import {performanceChassis} from '../src/cars/performanceChassis.js'
import {directoryConfig} from '../src/directory/engineering.js'
import {articulation} from '../src/directory/suspension.js'
import {exterior} from '../src/directory/exterior.js'
import {vehicles} from '../src/directory/vehicles.js'

const id='palisade'
for(const tier of ['Low','High']){
  test(tier+' Palisade SE has a separate vertical guide outboard of the two stacked projectors',()=>{
    const lamps=[]
    exterior({id,vehicle:vehicles[id],config:directoryConfig(id),profile:{tier},part(name){
      const group=new Group()
      if(name.endsWith(' headlamp'))lamps.push(group)
      return group
    }})
    assert.equal(lamps.length,2)
    for(const lamp of lamps){
      const optic=name=>lamp.children.find(m=>m.material.name===name)
      const guide=new Box3().setFromObject(optic('Opal light guide'),true)
      assert.ok(guide.max.y-guide.min.y>.22)
      const {index,attributes:{position:p}}=optic('Projection optic').geometry
      const inboard=Math.min(Math.abs(guide.min.z),Math.abs(guide.max.z))
      // Project whole triangles onto the vertical axis so subdivisions of
      // the same lens cannot be counted as additional projectors.
      const spans=[]
      for(let i=0;i<index.count;i+=3){
        const vertices=[0,1,2].map(j=>index.getX(i+j))
        const y=vertices.map(v=>p.getY(v))
        if(Math.min(...y)>guide.max.y)continue // exclude the brow
        for(const v of vertices)assert.ok(Math.abs(p.getZ(v))<inboard)
        spans.push([Math.min(...y),Math.max(...y)])
      }
      let top=-Infinity,count=0
      for(const [lo,hi] of spans.sort((a,b)=>a[0]-b[0])){
        if(lo>top+.005)count++
        top=Math.max(hi,top)
      }
      assert.equal(count,2)
    }
  })

  test(tier+' Palisade SE 18-inch alloys clear the 340 and 305 mm brake assemblies',()=>{
    const config=directoryConfig(id),parts=new Map()
    assert.equal(config.running.rimWidth,7.5)
    const animate=articulation(performanceChassis,{config,id,profile:{tier},part(name){
      const group=new Group()
      parts.set(name,group)
      return group
    }})
    for(const front of [true,false])for(const left of [true,false]){
      const label=(front?'Front ':'Rear ')+(left?'left ':'right ')
      const hub=parts.get(label+'18-inch wheel and tire').children[0]
      const disc=parts.get(label+(front?'ventilated':'solid')+' rotor').children[0]
      const caliper=parts.get(label+(front?2:1)+'-piston brake caliper and pads')
      const p=disc.geometry.attributes.position
      let radius=0
      for(let i=0;i<p.count;i++)radius=Math.max(radius,Math.hypot(p.getX(i),p.getY(i)))
      assert.ok(Math.abs(2*radius-(front?.34:.305))<.0001)
      animate(0,0,'all')
      const bounds=new Box3().setFromObject(caliper,true)
      const outer=left?bounds.max.z-hub.position.z:hub.position.z-bounds.min.z
      const face=hub.children[1].geometry.attributes.position
      const spokes=new Set()
      for(let i=0;i<face.count;i++){
        const x=face.getX(i),y=face.getY(i),r=Math.hypot(x,y)
        if(r<.09||r>.209)continue
        assert.ok(face.getZ(i)>outer&&face.getZ(i)<config.running.width/2)
        spokes.add((Math.round(Math.atan2(y,x)*5/Math.PI)+10)%10)
      }
      assert.equal(spokes.size,10)
      animate(4,0,'suspension')
      assert.ok(hub.position.distanceTo(disc.position)<1e-6)
    }
  })
}

test('Palisade V6 keeps each intake open into compression in its Atkinson demonstration',()=>{
  const intakes=new Map()
  const animate=performanceMotor({id,config:directoryConfig(id),profile:{tier:'Low'},part(name){
    const group=new Group()
    const match=name.match(/intake valve train, cylinder (\d+)$/)
    if(match)intakes.set(Number(match[1]),group)
    return group
  }})
  assert.equal(intakes.size,6)
  // One crank revolution per second. Compare the moving valve assembly
  // against its seated position, independent of bank orientation.
  for(const [number,group] of intakes){
    const fire=(number-1)/3
    const position=time=>{
      animate(fire+time)
      return new Box3().setFromObject(group,true).getCenter(new Vector3())
    }
    const seated=position(0)
    const lift=position(1.55).distanceTo(seated)
    assert.ok(lift>.0005 && lift<position(1.3).distanceTo(seated))
    assert.ok(position(1.75).distanceTo(seated)<1e-6)
    assert.ok(Math.abs(position(1.55).distanceTo(seated)-lift)<1e-6)
  }
})
