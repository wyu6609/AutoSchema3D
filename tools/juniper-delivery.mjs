import {gzipSync,gunzipSync} from 'node:zlib'
import {decode,generatedWheel} from '../src/flux.js'

// Export only the indexed sections the viewer actually reads. Keep all
// wheel names, locations, motion and description records for teslaAero.
export function deliveryArchive(source,packed){
  const raw=gunzipSync(packed)
  const unpack=decode(source,raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength))
  let vertices=0,indices=0
  const sections=source.sections.map(s=>{
    const keep=!generatedWheel(s)
    const section={...s,first:vertices,start:indices,length:keep?s.length:0,count:keep?s.count:0}
    vertices+=section.length
    indices+=section.count
    return section
  })
  const out=Buffer.alloc(12*vertices+4*indices)
  const channels=new Int16Array(out.buffer,0,6*vertices)
  const faces=new Int32Array(out.buffer,12*vertices,indices)
  for(const [i,{first,start,length}] of sections.entries()){
    if(!length)continue
    const {position,normal,index}=unpack(source.sections[i])
    for(let j=0;j<length;j++)for(let axis=0;axis<3;axis++){
      channels[axis*vertices+first+j]=Math.round(position[3*j+axis]*12000)
      channels[(axis+3)*vertices+first+j]=normal[3*j+axis]
    }
    for(let j=0;j<index.length;j++)faces[start+j]=first+index[j]
  }
  for(let i=channels.length-1;i>0;i--)if(i%vertices)channels[i]-=channels[i-1]
  for(let i=faces.length-1;i>0;i--)faces[i]-=faces[i-1]
  return {data:{...source,vertices,indices,sections},bytes:gzipSync(out,{level:8})}
}
