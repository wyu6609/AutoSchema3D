// Bake the user-supplied modified M3 into rigid, selectable parts. No simplification.
// Usage: node tools/import-m3.mjs SOURCE.glb OUTPUT.glb MESHOPT_MODULE
import fs from 'node:fs';
import crypto from 'node:crypto';
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {pathToFileURL} from 'node:url';
const [source,destination,encoderPath]=process.argv.slice(2);
if(!source||!destination||!encoderPath)throw Error('Source, destination and meshopt encoder module required');
const {MeshoptEncoder:E}=await import(pathToFileURL(encoderPath));await E.ready;
globalThis.self=globalThis;
// Geometry-only parsing: the original embedded image bytes are copied below.
globalThis.createImageBitmap=async()=>({width:1,height:1,close(){}});
const bytes=fs.readFileSync(source),length=bytes.readUInt32LE(12);
if(crypto.createHash('sha256').update(bytes).digest('hex')!=='3c5716bd8816d46960e03ab4f2e3cb39bd17b907498d39aa71aca9df89c4c5a4')throw Error('Unexpected M3 source: verify semantic node mapping before importing');
const original=JSON.parse(bytes.subarray(20,20+length)),binary=bytes.subarray(28+length);
const gltf=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'');
gltf.scene.updateMatrixWorld(true);
const sourceNodes=new Map();gltf.scene.traverse(m=>{if(m.isMesh){m.skeleton?.update();sourceNodes.set(gltf.parser.associations.get(m).nodes,m)}});
const bounds=i=>new T.Box3().setFromObject(sourceNodes.get(i));
const front= bounds(257),rear=bounds(264),fc=front.getCenter(new T.Vector3()),rc=rear.getCenter(new T.Vector3());
const scale=2.857/(rc.z-fc.z),mid=(rc.z+fc.z)/2,grade=(rear.min.y-front.min.y)/(rc.z-fc.z);
const floor=front.min.y+grade*(mid-fc.z);
// Source faces -Z; viewer faces -X, with +Z on the driver's side.
const fit=new T.Matrix4().set(0,0,scale,-mid*scale,0,scale,-grade*scale,-floor*scale,-scale,0,0,0,0,0,0,1);
const point=v=>v.clone().applyMatrix4(fit);
const wheelNodes={wheelFL:[256,257,258,260,261,262],wheelRL:[264,266,267,268,269,270],wheelFR:[402,403,404,406,407,408],wheelRR:[410,412,413,414,415,416]};
const tireNodes={wheelFL:257,wheelRL:264,wheelFR:403,wheelRR:410};
const pivots=Object.fromEntries(Object.entries(tireNodes).map(([key,i])=>[key,point(bounds(i).getCenter(new T.Vector3())).toArray()]));
const groups=new Map(),p=new T.Vector3(),n=new T.Vector3(),bone=new T.Matrix4(),skin=new T.Matrix4(),world=new T.Matrix4(),normal=new T.Matrix3();
function groupFor(i,x,y,z){
  for(const [key,ids] of Object.entries(wheelNodes))if(ids.includes(i))return key;
  if([259,265,405,411].includes(i)||(i>=168&&i<=176)||(i>=392&&i<=400))return null; // Replace static discs/hubs with working brakes.
  if(i>=8&&i<=10||i===33)return 'hood';
  if(i>=17&&i<=18)return 'aero';
  if(i===375)return 'roof';
  if(i>=382&&i<=385)return 'wing';
  if(i>=35&&i<=43)return 'trunk';
  if(i>=83&&i<=99)return 'doorFL';if(i>=101&&i<=114)return 'doorRL';
  if(i>=116&&i<=132)return 'doorFR';if(i>=134&&i<=147)return 'doorRR';
  if([272,274,276].includes(i))return i===276?'quarterL':i===272?'glassFL':'glassRL';
  if([278,280,282].includes(i))return i===282?'quarterR':i===278?'glassFR':'glassRR';
  if(i===284)return 'windshield';if(i===286)return 'backlight';
  if(i===149)return x<0?'headL':'headR';
  if(i>=160&&i<=162)return 'headL';if(i>=164&&i<=166)return 'headR';
  if(i>=248&&i<=250||i>=45&&i<=46)return 'tailL';if(i>=252&&i<=254||i>=50&&i<=51)return 'tailR';
  if(i===48)return 'stop';
  if(i>=152&&i<=155)return null; // Existing S58 assembly replaces the donor's sealed engine mesh.
  if(i>=79&&i<=81||[75,76,157,158].includes(i))return null; // Earlier display replaced by the MY2024 Curved Display.
  if(i>=233&&i<=246)return 'steering';
  if(i>=216&&i<=231)return z>.70?'rearSeat':x<0?'seatL':'seatR';
  if(i>=53&&i<=77){
    // Remove only the old instrument hood and projecting centre screen; preserve lower dashboard.
    if(z<-.36&&z>-.55&&y>.43&&x>-.51&&x<.12)return null;
    if(y>.72)return 'headliner';
    if(z<-.28&&y>.28)return 'dash';
    return 'cabin';
  }
  if(i===151)return 'shell'; // Misleading source node name: this is the painted widebody, not engine hardware.
  return 'shell';
}
let inputTriangles=0,keptTriangles=0;
for(const [node,m] of sourceNodes){
  const g=m.geometry,position=g.attributes.position,count=position.count,positions=new Float32Array(count*3),normals=new Float32Array(count*3);
  world.copy(fit).multiply(m.matrixWorld);
  for(let v=0;v<count;v++){
    m.getVertexPosition(v,p).applyMatrix4(world);p.toArray(positions,v*3);
    n.fromBufferAttribute(g.attributes.normal,v);
    if(m.isSkinnedMesh){
      skin.elements.fill(0);
      for(let j=0;j<4;j++){
        const weight=g.attributes.skinWeight.getComponent(v,j);if(!weight)continue;
        bone.fromArray(m.skeleton.boneMatrices,g.attributes.skinIndex.getComponent(v,j)*16);
        for(let k=0;k<16;k++)skin.elements[k]+=bone.elements[k]*weight;
      }
      skin.premultiply(m.bindMatrixInverse).multiply(m.bindMatrix);
      normal.getNormalMatrix(skin);n.applyNormalMatrix(normal);
    }
    n.applyNormalMatrix(normal.getNormalMatrix(world)).toArray(normals,v*3);
  }
  const selected=new Map(),ix=g.index?.array??Uint32Array.from({length:count},(_,i)=>i),mat=original.meshes[gltf.parser.associations.get(m).meshes].primitives[gltf.parser.associations.get(m).primitives].material;
  inputTriangles+=ix.length/3;
  for(let t=0;t<ix.length;t+=3){
    const center=new T.Vector3();for(let j=0;j<3;j++)center.add(new T.Vector3().fromArray(positions,ix[t+j]*3));center.multiplyScalar(1/3).applyMatrix4(fit.clone().invert());
    const key=groupFor(node,...center.toArray());if(!key)continue;
    if(!selected.has(key))selected.set(key,[]);selected.get(key).push(...ix.subarray(t,t+3));keptTriangles++;
  }
  for(const [key,indices] of selected){
    const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(positions.slice(),3));geo.setAttribute('normal',new T.BufferAttribute(normals.slice(),3));
    for(const attr of ['uv','uv1'])if(g.attributes[attr])geo.setAttribute(attr,g.attributes[attr].clone());else geo.setAttribute(attr,new T.BufferAttribute(new Float32Array(count*2),2));
    // A reflected world transform reverses the front face, just as Three's renderer does for the source.
    if(world.determinant()<0)for(let k=0;k<indices.length;k+=3)[indices[k+1],indices[k+2]]=[indices[k+2],indices[k+1]];
    geo.setIndex(indices);
    if(pivots[key])geo.translate(...pivots[key].map(x=>-x));
    const bucket=key+'/'+mat;if(!groups.has(bucket))groups.set(bucket,[]);groups.get(bucket).push(geo);
  }
}
const json={asset:{version:'2.0',generator:'AutoSchema3D rigid M3 adaptation',extras:{...original.asset.extras,sourceSha256:crypto.createHash('sha256').update(bytes).digest('hex'),modification:'Rigid skin bake, axle registration, selectable parts; original textures and triangle detail retained. Static donor drivetrain replaced by illustrated working assemblies.'}},scene:0,scenes:[{nodes:[]}],nodes:[],meshes:[],materials:structuredClone(original.materials),textures:structuredClone(original.textures),samplers:original.samplers,images:[],accessors:[],bufferViews:[],buffers:[{}, {byteLength:0,extensions:{EXT_meshopt_compression:{fallback:true}}}],extensionsUsed:[...new Set([...(original.extensionsUsed??[]),'EXT_meshopt_compression'])],extensionsRequired:['EXT_meshopt_compression']};
const chunks=[];let cursor=0,fallback=0;
function append(b){const at=cursor;chunks.push(Buffer.from(b));cursor+=b.byteLength;const pad=(4-cursor%4)%4;if(pad){chunks.push(Buffer.alloc(pad));cursor+=pad}return at}
const images=new Map();for(const im of original.images){const v=original.bufferViews[im.bufferView],b=binary.subarray(v.byteOffset??0,(v.byteOffset??0)+v.byteLength),hash=crypto.createHash('sha256').update(b).digest('hex');let view=images.get(hash);if(view===undefined){view=json.bufferViews.push({buffer:0,byteOffset:append(b),byteLength:b.length})-1;images.set(hash,view)}json.images.push({...im,bufferView:view})}
function accessor(array,itemSize,type,mode='ATTRIBUTES'){
  const data=new Uint8Array(array.buffer,array.byteOffset,array.byteLength),stride=itemSize*array.BYTES_PER_ELEMENT,count=array.length/itemSize;
  const packed=E.encodeGltfBuffer(data,count,stride,mode),view=json.bufferViews.push({buffer:1,byteOffset:fallback,byteLength:data.byteLength,...(mode==='ATTRIBUTES'?{byteStride:stride}:{}),extensions:{EXT_meshopt_compression:{buffer:0,byteOffset:append(packed),byteLength:packed.length,byteStride:stride,count,mode,filter:'NONE'}}})-1;fallback+=data.byteLength;
  const a={bufferView:view,componentType:array instanceof Float32Array?5126:5125,count,type};
  if(type==='VEC3'){a.min=[Infinity,Infinity,Infinity];a.max=[-Infinity,-Infinity,-Infinity];for(let i=0;i<count;i++)for(let j=0;j<3;j++){a.min[j]=Math.min(a.min[j],array[i*3+j]);a.max[j]=Math.max(a.max[j],array[i*3+j])}}
  return json.accessors.push(a)-1;
}
const nodes=new Map();for(const [bucket,geos] of groups){const split=bucket.lastIndexOf('/'),key=bucket.slice(0,split),mat=+bucket.slice(split+1),g=mergeGeometries(geos);let indices=Uint32Array.from(g.index.array);const [remap,total]=E.reorderMesh(indices,true,true);const attributes={};for(const [name,label,size,type] of [['position','POSITION',3,'VEC3'],['normal','NORMAL',3,'VEC3'],['uv','TEXCOORD_0',2,'VEC2'],['uv1','TEXCOORD_1',2,'VEC2']]){const a=g.attributes[name],next=new Float32Array(total*size);for(let i=0;i<a.count;i++)if(remap[i]!==0xffffffff)for(let j=0;j<size;j++)next[remap[i]*size+j]=a.getComponent(i,j);attributes[label]=accessor(next,size,type)}
  if(!nodes.has(key)){const mesh=json.meshes.push({name:key,primitives:[]})-1,node=json.nodes.push({name:key,mesh,extras:{part:key},...(pivots[key]?{translation:pivots[key]}:{})})-1;json.scenes[0].nodes.push(node);nodes.set(key,mesh)}
  json.meshes[nodes.get(key)].primitives.push({attributes,indices:accessor(indices,1,'SCALAR','TRIANGLES'),material:mat});
}
json.buffers[0].byteLength=cursor;json.buffers[1].byteLength=fallback;
const report={inputTriangles,keptTriangles,parts:nodes.size,draws:groups.size,sourceBytes:bytes.length,scale,pivots,sourceSha256:json.asset.extras.sourceSha256};
json.asset.extras.registration=report;
const text=Buffer.from(JSON.stringify(json));const padded=Buffer.alloc(Math.ceil(text.length/4)*4,32);text.copy(padded);const bin=Buffer.concat(chunks),out=Buffer.alloc(28+padded.length+bin.length);out.writeUInt32LE(0x46546c67,0);out.writeUInt32LE(2,4);out.writeUInt32LE(out.length,8);out.writeUInt32LE(padded.length,12);out.writeUInt32LE(0x4e4f534a,16);padded.copy(out,20);out.writeUInt32LE(bin.length,20+padded.length);out.writeUInt32LE(0x004e4942,24+padded.length);bin.copy(out,28+padded.length);fs.mkdirSync(new URL('.',pathToFileURL(destination)),{recursive:true});fs.writeFileSync(destination,out);console.log(JSON.stringify({...report,bytes:out.length},null,2));
