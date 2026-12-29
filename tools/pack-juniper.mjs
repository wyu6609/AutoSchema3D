// Convert the public Flux export, preserving its generator axes, pivots and triangle order.
import fs from 'node:fs'
import {join} from 'node:path'
import {gzipSync} from 'node:zlib'
import assert from 'node:assert/strict'
const base=join(process.argv[2],'Content/Flux/Data')
const data=JSON.parse(fs.readFileSync(join(base,'Car.json'),'utf8'))
const {vertices,indices,sections}=data
const input=fs.readFileSync(join(base,'Car.bin'))
assert.equal(input.length,24*vertices+4*indices)
const floats=new Float32Array(input.buffer,input.byteOffset,6*vertices)
const faces=new Uint32Array(input.buffer,input.byteOffset+24*vertices,indices)
const out=Buffer.alloc(12*vertices+4*indices)
const coords=new Int16Array(out.buffer,0,6*vertices)
const index=new Int32Array(out.buffer,12*vertices,indices)
let count=0, cursor=0
for(const section of sections){
  let min=Infinity,max=-1
  assert.equal(section.start,cursor)
  for (let i=section.start;i<section.start+section.count;i++){
    min=Math.min(min,faces[i]);max=Math.max(max,faces[i])
    index[i]=faces[i]-(i?faces[i-1]:0)
  }
  section.first=min
  section.length=max-min+1
  assert.ok(min>=count && max<vertices)
  count=max+1
  cursor+=section.count
}
assert.equal(cursor,indices)
for(let axis=0;axis<6;axis++){
  let previous=0
  for(let v=0;v<vertices;v++){
    const x=Math.round(floats[v*6+axis]*(axis<3?12:32767))
    assert.ok(x>=-32768 && x<=32767)
    coords[axis*vertices+v]=x-previous
    previous=x
  }
}
const packed=gzipSync(out,{level:9})
fs.writeFileSync('tools/juniper-base/geometry.dat',packed)
fs.writeFileSync('tools/juniper-base/assemblies.json',JSON.stringify(data))
fs.copyFileSync(join(base,'Tour.json'),'src/juniper-tour.json')
console.log({vertices,indices,parts:new Set(sections.map(s=>s.key)).size, compressed:packed.length})
