import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {MeshStandardMaterial} from 'three'
import {collectionModels} from '../src/cars/collectionModels.js'
import {decodeBody} from '../src/cars/importedBody.js'
import {instrumentFinish} from '../src/cars/collectionDisplays.js'

test('the cabin displays use the original surfaces, with upright UVs as seen from the seats',async()=>{
  for(const id of [...Object.keys(collectionModels),'wrx']){
    const bytes=readFileSync('public/'+id+'/body.bin')
    const groups=await decodeBody(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),
      name=>new MeshStandardMaterial({name}))
    const displays=[]
    for(const group of groups.values())for(const mesh of group.children){
      const {material,geometry}=mesh
      const kind=material.name
      if(!['cluster','dial','screen'].includes(kind))continue
      displays.push(kind)
      instrumentFinish(mesh,id,kind)
      assert.equal(material.map,null,'no canvas required in Node')
      const {position,uv}=geometry.attributes
      assert.equal(uv.count,position.count)
      const box=Array.from({length:position.count},(_,i)=>i)
      const rear=i=>id==='gt63'&&position.getX(i)>0
      const face=box.filter(i=>!rear(i))
      const span=(sample,accessor)=>sample.map(accessor).reduce(([a,b],v)=>[Math.min(a,v),Math.max(b,v)],[Infinity,-Infinity])
      assert.deepEqual(span(face,i=>uv.getX(i)),[0,1],id+' '+kind)
      assert.deepEqual(span(face,i=>uv.getY(i)),[0,1],id+' '+kind)
      const left=face.find(i=>uv.getX(i)===0),right=face.find(i=>uv.getX(i)===1)
      const top=face.find(i=>uv.getY(i)===1),bottom=face.find(i=>uv.getY(i)===0)
      assert.ok(position.getZ(left)>position.getZ(right))
      assert.ok(position.getY(top)>position.getY(bottom))
      if(id==='wrx'&&kind==='screen'){
        assert.equal(position.count,4,'single portrait display')
        const width=position.getZ(left)-position.getZ(right)
        const height=Math.hypot(position.getX(top)-position.getX(bottom),position.getY(top)-position.getY(bottom))
        assert.ok(height>width)
        assert.ok(Math.abs(Math.hypot(width,height)-11.6*.0254)<.0002)
      }
      if(id==='gt63'){
        const climate=box.filter(rear)
        assert.ok(climate.length>0)
        assert.ok(climate.every(i=>Math.abs(uv.getX(i)-.5)<.061&&Math.abs(uv.getY(i)-.5)<.181))
      }
    }
    assert.ok(displays.includes('cluster'),id)
    assert.equal(displays.includes('screen'),!['chiron','ioniq5n','gt63'].includes(id),id)
    assert.equal(displays.includes('dial'),['chiron','divo','wrx','velostern','gt86'].includes(id),id)
  }
})
