import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,Vector3,Raycaster} from 'three'
import {loadFleet} from '../src/cars/fleetBody.js'

test('4Runner window reflections follow the broad facets of each fitted pane',async t=>{
  const body=await loadFleet('4runner'),parts=new Map()
  t.after(()=>body.dispose())
  body.install(name=>{
    const group=new Group()
    parts.set(name,group)
    return group
  })
  const a=new Vector3(),face=new Vector3(),c=new Vector3()
  let count=0
  for(const [name,part] of parts){
    if(!/^(Windshield|Rear glass|(?:Passenger|Driver) (?:front door|rear door|quarter) glass)$/.test(name))continue
    const {geometry}=part.children.find(m=>m.material.transparent)
    const {position,normal}=geometry.attributes,idx=geometry.index.array
    let area=0,bad=0
    // Limit the sample to broad exterior surfaces, excluding the rolled
    // borders, seals and hardware included in the window atlas.
    for(let i=0;i<idx.length;i+=3){
      a.fromBufferAttribute(position,idx[i])
      face.fromBufferAttribute(position,idx[i+1]).sub(a)
      c.fromBufferAttribute(position,idx[i+2]).sub(a)
      const size=face.cross(c).length()/2
      if(size<.0002)continue
      face.normalize()
      const outward=name==='Windshield'?-.54*face.x+.84*face.y:
        name==='Rear glass'?.86*face.x+.51*face.y:.955*Math.abs(face.z)+.296*face.y
      if(outward<.965)continue
      area+=size
      for(let j=i;j<i+3;j++){
        if(face.angleTo(a.fromBufferAttribute(normal,idx[j]))>Math.PI/18)bad+=size/3
      }
    }
    assert.ok(area>.18 && bad/area<.01,name+' has '+100*bad/area+'% over 10 degrees')
    count++
  }
  assert.equal(count,8)
})

test('4Runner painted shoulders are continuous across atlas cuts and both wheel arches',async t=>{
  const body=await loadFleet('4runner'),parts=[]
  t.after(()=>body.dispose())
  body.install(()=>{
    const group=new Group()
    parts.push(group)
    return group
  })
  const panels=parts.flatMap(part=>part.children.filter(m=>m.material.userData.bodyPaint))
  const shared=new Map()
  let pairs=0,splits=0
  for(const {geometry} of panels){
    const {position,normal}=geometry.attributes
    for(let i=0;i<position.count;i++){
      const key=[position.getX(i),position.getY(i),position.getZ(i)].join(',')
      const n=new Vector3().fromBufferAttribute(normal,i)
      assert.ok(Math.abs(n.length()-1)<.001,'invalid paint normal')
      if(!shared.has(key))shared.set(key,[])
      const seam=shared.get(key)
      for(const other of seam){
        const angle=n.angleTo(other)*180/Math.PI
        // Exclude deliberate hard folds, returns and rolled edges.
        if(angle>3&&angle<45)splits++
        pairs++
      }
      seam.push(n)
    }
  }
  assert.ok(pairs>1000&&splits/pairs<.025,splits+' discontinuities across '+pairs+' pairs')

  // Check the actual visible surface at 8 mm intervals. This also detects
  // missing triangles, collapsed flares and asymmetric edits to either side.
  const ray=new Raycaster()
  for(const side of [-1,1]){
    ray.ray.direction.set(0,0,-side)
    for(const [start,end,height] of [[-1.67,-1.16,1.015],[1.26,1.79,1.12]]){
      let previous
      for(let x=start;x<=end;x+=.008){
        ray.ray.origin.set(x,height,side*1.6)
        const hit=ray.intersectObjects(panels,false)[0]
        assert.ok(hit&&hit.point.z*side>.92&&hit.point.z*side<.96,'wheel shoulder at '+x)
        if(previous)assert.ok(hit.normal.angleTo(previous)<Math.PI/180,'crease at '+x)
        previous=hit.normal
      }
    }
  }
})
