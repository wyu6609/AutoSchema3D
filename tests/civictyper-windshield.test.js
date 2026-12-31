import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Group,MeshStandardMaterial,Triangle,Vector3} from 'three'
import {loadFleet} from '../src/cars/fleetBody.js'
import {decodeBody} from '../src/cars/importedBody.js'

function section(geometry,axis,value){
  const p=geometry.attributes.position,ids=geometry.index.array,hits=[]
  for(let i=0;i<ids.length;i+=3)for(let k=0;k<3;k++){
    const a=new Vector3().fromBufferAttribute(p,ids[i+k])
    const b=new Vector3().fromBufferAttribute(p,ids[i+(k+1)%3])
    if(a[axis]===b[axis]||value<Math.min(a[axis],b[axis])||value>Math.max(a[axis],b[axis]))continue
    hits.push(a.clone().lerp(b,(value-a[axis])/(b[axis]-a[axis])))
  }
  return hits
}
function distance(point,meshes){
  const tri=new Triangle(),closest=new Vector3();let best=Infinity
  for(const {geometry:g} of meshes){
    const p=g.attributes.position,idx=g.index.array
    for(let i=0;i<idx.length;i+=3){
      tri.a.fromBufferAttribute(p,idx[i]);tri.b.fromBufferAttribute(p,idx[i+1]);tri.c.fromBufferAttribute(p,idx[i+2])
      tri.closestPointToPoint(point,closest);best=Math.min(best,point.distanceTo(closest))
    }
  }
  return best
}

test('FL5 windshield meets the fixed header, both A-posts and cowl without changing its finish or topology',async()=>{
  const body=await loadFleet('civictyper'),root=new Group()
  body.install(name=>{const g=new Group();g.name=name;root.add(g);return g})
  const glass=root.getObjectByName('Windshield').children[0]
  const fixed=[]
  for(const name of ['Roof panel and side frames','Body shell and wheel arches'])
    root.getObjectByName(name).traverse(m=>{if(m.material?.userData.bodyPaint)fixed.push(m)})
  for(const z of [-.55,-.4,-.2,.2,.4,.55]){
    const edge=section(glass.geometry,'z',z).sort((a,b)=>b.x-a.x)[0]
    assert.ok(distance(edge,fixed)<.025,'header gap at '+z)
  }
  for(const y of [1,1.05,1.1,1.15,1.2,1.25])for(const sign of [-1,1]){
    const edge=section(glass.geometry,'y',y).sort((a,b)=>sign*(b.z-a.z))[0]
    assert.ok(distance(edge,fixed)<.03,'A-post gap at '+[y,sign])
  }
  const bytes=readFileSync('public/civictyper/body.bin')
  const raw=await decodeBody(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),()=>new MeshStandardMaterial(),10000)
  const original=raw.get('windshield').children[0].geometry
  assert.deepEqual(glass.geometry.index.array,original.index.array)
  assert.deepEqual(glass.geometry.attributes.uv?.array,original.attributes.uv?.array)
  assert.equal(glass.material.opacity,.46)
  assert.equal(glass.material.color.getHex(),0x203347)
  assert.equal(glass.material.depthWrite,false)
  const a=section(glass.geometry,'z',0).sort((a,b)=>a.x-b.x)[0]
  const b=section(original,'z',0).sort((a,b)=>a.x-b.x)[0]
  assert.ok(a.distanceTo(b)<.003,'lower cowl stays anchored')
  for(const {geometry} of root.getObjectByName('Windshield').children)
    assert.ok([...geometry.attributes.position.array,...geometry.attributes.normal.array].every(Number.isFinite))
  root.traverse(m=>{m.geometry?.dispose();m.material?.dispose()});body.dispose()
  for(const g of raw.values())g.traverse(m=>{m.geometry?.dispose();m.material?.dispose()})
})
