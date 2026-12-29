import * as T from 'three'

// TRAF v1. Five independent indexed meshes, each with a vertex and index
// count, XYZ signed millimetres, RGB sRGB bytes, even padding and uint16
// triangle indices. Red marks brake lamps and blue marks rotating spokes.
export function decodeTraffic(buffer){
  const view=new DataView(buffer)
  let offset=0
  const u16=()=>{const v=view.getUint16(offset,true);offset+=2;return v}
  const i16=()=>{const v=view.getInt16(offset,true);offset+=2;return v}
  const invalid=()=>{throw new Error('Invalid traffic geometry')}
  if(view.getUint32(0)!==0x54524146)invalid()
  offset=4
  if(u16()!==1||u16()!==5)invalid()
  const tint=new T.Color(),cars=[]
  for(let car=0;car<5;car++){
    const n=u16(),count=u16()
    if(!n||!count||count%3||offset+9*n+2*count>view.byteLength)invalid()
    const xyz=new Float32Array(n*3),rgb=new Float32Array(n*3)
    for(let i=0;i<xyz.length;i++)xyz[i]=i16()/1000
    for(let i=0;i<rgb.length;i+=3){
      const r=view.getUint8(offset++),g=view.getUint8(offset++),b=view.getUint8(offset++)
      if(r===255&&g===0&&b===0)tint.setRGB(2,0,0)
      else if(r===0&&g===0&&b===255)tint.setRGB(0,0,2)
      else tint.setRGB(r/255,g/255,b/255,T.SRGBColorSpace)
      tint.toArray(rgb,i)
    }
    offset+=offset%2
    const index=new Uint16Array(count)
    for(let i=0;i<count;i++){
      index[i]=u16()
      if(index[i]>=n)invalid()
    }
    const geometry=new T.BufferGeometry()
    geometry.setAttribute('position',new T.BufferAttribute(xyz,3))
    geometry.setAttribute('color',new T.BufferAttribute(rgb,3))
    geometry.setIndex(new T.BufferAttribute(index,1))
    cars.push(geometry)
  }
  if(offset!==view.byteLength)invalid()
  return cars
}

// Keep just the source bytes between tours. Each studio owns and disposes
// its own GPU buffers. Vite gives this file a content-addressed URL.
let source
export function loadTraffic(){
  if(typeof window==='undefined')return Promise.resolve(null)
  source??=fetch(new URL('./tesla-traffic.bin',import.meta.url))
    .then(response=>{
      if(!response.ok)throw Error('Traffic pack unavailable')
      return response.arrayBuffer()
    }).catch(()=>{
      source=undefined
      return null
    })
  return source
}
