// Set AUTO_BUILD to a folder with meshoptimizer 1.3. Run at the project root:
// node tools/import-santafe.mjs path/to/2024_hyundai_santa_fe.glb
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {readBody,regions,encodeBody} from './import-body.mjs'
import {directoryConfig} from '../src/directory/engineering.js'

const source='9de9e4f0ca3116d8579a41fe758a9ba3f5e436640a6c1560d338814f51c6df6c'
const {doc,data}=readBody(process.argv[2],source)
const {axis,front,rear,width,height,floor}=directoryConfig('santafe')
const bins=new Map(),v=new T.Vector3(),n=new T.Vector3()
const lerp=T.MathUtils.lerp

// Calibrate to both wheel arch centres, rather than the four uneven display
// tires. Source +Z points forward, +X points left. The viewer faces -X.
const scaleY=(height-floor)/(1.792926-.419)
const scaleZ=width/(1.031625+1.031433)
function vertex(bin,p,normal){
  const [x0,x1,a,b]=p.z>1.355?[1.355,2.283657,-axis,front]:
    p.z< -1.443?[-1.443,-2.572761,axis,rear]:[1.355,-1.443,-axis,axis]
  const scaleX=(b-a)/(x1-x0)
  bin.points.push(a+(p.z-x0)*scaleX,floor+(p.y-.419)*scaleY,p.x*scaleZ)
  n.set(normal.z/scaleX,normal.y/scaleY,normal.x/scaleZ).normalize().toArray(bin.normals,bin.normals.length)
}
function section(name,mat){
  const key=name+':'+mat
  if(!bins.has(key))bins.set(key,{name,mat,points:[],normals:[],uvs:[],faces:[]})
  return bins.get(key)
}

// The supplied scene contains several alternative engines, transmissions,
// axle sets, brake assemblies, wheel designs and duplicate grille variants.
// Keep one shell. The SE's running gear and 18-inch wheels come from the rig.
const panels={
  11:'pedals',15:'pedals',17:'rearCardL',19:'rearCardR',21:'frontCardR',31:'frontCardL',
  25:'rearR',27:'frontR',29:'rearL',33:'frontL',37:'fender',40:'fender',43:'fender',
  199:'fender',203:'fender',207:'headR',209:'headL',211:'head',
  214:'gateTailR',216:'gateTailL',218:'overhead',220:'mirrorL',226:'roof',
  228:'overhead',230:'overhead',232:'wheel',235:'nose',240:'dash',
  244:'tailL',246:'tailR',248:'tailL',251:'gateTailL',253:'nose',
  266:'nose',268:'nose',270:'nose',272:'bumper',274:'fender',276:'rearBench',
  281:'dash',300:'mirrorR',306:'seatL',309:'nose',314:'tailR',317:'rearview',
  319:'hood',323:'stop',327:'floor',335:'seatR',338:'rearCardL',
  346:'frontCardR',355:'wheel',361:'dash',373:'frontCardL',381:'bumper',
  391:'gateTailR',393:'rearCardR',410:'roof',416:'frontR',421:'lid',427:'rearR',
  432:'frontL',438:'rearL',
}
const materials={
  1:'rubber',2:'paint',4:'rubber',5:'alloy',6:'red',7:'optic',8:'amber',11:'trim',
  18:'alloy',19:'trim',20:'black',21:'led',22:'red',23:'led',24:'chrome',
  25:'insert',26:'trim',27:'led',28:'cluster',30:'smoked',31:'trim',32:'black',
  33:'chrome',34:'bolster',35:'carpet',36:'screen',53:'led',54:'red',55:'hide',
  56:'trim',57:'gunmetal',58:'legend',59:'trim',60:'legend',61:'led',62:'red',
}
function classify(id,mat,box){
  let name=panels[id],finish=materials[mat]
  const {x,y,z}=box.getCenter(v),side=x>0?'L':'R'
  if(id===211){
    name='head'+side
    // Two narrow rectangular projector faces sit behind each H-shaped guide.
    // Separate the beam optics from the black housing and their metal cups.
    const span=box.max.x-box.min.x
    if(mat===20&&span>.08&&span<.09&&box.min.z>1.987&&box.max.z<2.014)finish='projector'
    if(mat===20&&span>.1&&span<.12&&box.min.z>1.93&&box.max.z<2.01)finish='gunmetal'
  }
  if(id===410){
    if(mat===1)name=y>1.1?'wipers':'fender'
    if(mat===19)name='fender'
    if(mat===18&&y>1.2)finish='black'
    // Rebuild the roof without the two sunroof apertures or their seals.
    if(mat===20&&box.min.y>1.72&&box.max.x>.4)return
    if(mat===20&&box.min.z>0&&box.min.x<0&&box.max.x>0)name='windshield'
  }
  if(id===327){
    if(mat===1&&y>1.45)name='rearview'
    if((mat===25&&y>1.1)||mat===56)name='headlining'
    if(mat===5||mat===20)name='overhead'
  }
  if(id===361&&box.min.x>-.2&&box.max.x<.2&&z<.54)name='console'
  if(id===432&&mat===20){
    if(x>.94)name='mirrorL'
    if(y<1)name='frontCardL'
  }
  if(id===432&&mat===26)name='frontCardL'
  if(id===416&&mat===20&&y<1)name='frontCardR'
  if(id===276){
    if(z< -1.24)name='thirdRow'
    // Delete the individual inboard armrests for the three-place SE bench.
    else if(mat===34&&Math.abs(x)<.15)return
  }
  if((id===306||id===335||id===276)&&mat===34&&box.getSize(n).x<.5)finish='insert'
  // Keep the upper rear strip body-colored around the recessed hatch release.
  if(id===421&&mat===1&&box.max.y<.9)finish='paint'
  if(id===381){
    if(mat===31)finish='smoked'
    if(mat===23||mat===53)finish='red'
  }
  assert.ok(name&&finish,id+' material '+mat)
  return [name,finish]
}

let total=0
const root=new T.Matrix4().fromArray(doc.nodes[0].matrix).multiply(new T.Matrix4().fromArray(doc.nodes[1].matrix))
for(const id of doc.nodes[2].children){
  if(!panels[id])continue
  const node=doc.nodes[id],matrix=root.clone().multiply(new T.Matrix4().fromArray(node.matrix))
  const normalMatrix=new T.Matrix3().getNormalMatrix(matrix)
  const reverse=matrix.determinant()<0
  for(const child of node.children){
    for(const {attributes,indices,material} of doc.meshes[doc.nodes[child].mesh].primitives){
      const p=data(attributes.POSITION).slice(),normals=data(attributes.NORMAL),faces=data(indices)
      total+=faces.length/3
      for(let j=0;j<p.length;j+=3)v.fromArray(p,j).applyMatrix4(matrix).toArray(p,j)
      // The door stampings continue up behind the window surrounds.
      // Finish the upper return in gloss black to keep the glass band continuous.
      const door=material===2&&[416,427,432,438].includes(id)
      const pieces=door?[[],[]]:regions(p,faces)
      if(door)for(let j=0;j<faces.length;j+=3){
        const tri=faces.subarray(j,j+3)
        const upper=tri.every(i=>p[3*i+1]>1.222)
        pieces[upper?1:0].push(...tri)
      }
      for(const chunk of pieces){
        const b=new T.Box3()
        for(const k of chunk)b.expandByPoint(v.fromArray(p,3*k))
        const part=classify(id,material,b)
        if(!part)continue
        if(door&&chunk===pieces[1])part[1]='black'
        const [name,finish]=part
        // The source has a pair of captain's chairs and a folded third row.
        // Form three adjacent cushions, backs and headrests from row two.
        const row=name==='rearBench',left=b.min.x>0
        const copies=row&&left&&material===34?[.48,0]:[row?(left ? .48 : -.48):null]
        for(const center of copies){
          const bin=section(name,finish),seen=new Map()
          for(let j=0;j<chunk.length;j++){
            const i=chunk[reverse?j+[1,-1,0][j%3]:j]
            if(!seen.has(i)){
              seen.set(i,bin.points.length/3)
              v.fromArray(p,3*i)
              n.fromArray(normals,3*i).applyNormalMatrix(normalMatrix)
              // The original artwork uses coincident overlays. Separate the
              // display faces and lamp guides from the opaque support surfaces.
              if(id===240||id===281)v.z-=.0015
              if(id===207||id===209)v.x+=Math.sign(v.x)*.004
              if(id===214||id===216)v.z-=.002
              if(id===244||id===246)v.x+=Math.sign(v.x)*.0025
              if(id===381&&(material===23||material===53))v.z-=.0025
              if(row){
                v.x=center+(v.x-(left ? .436 : -.436))*.844
                n.x/=.844
              }
              vertex(bin,v,n)
            }
            bin.faces.push(seen.get(i))
          }
        }
      }
    }
  }
}

// The upload supplies window frames and seals with no glazing. Sweep curved
// surfaces between the measured openings, one pane per moving panel.
function patch(name,mat,cols,rows,at,reverse=false){
  const points=[],faces=[]
  for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
    points.push(...at(i/cols,j/rows))
    if(i&&j){
      const a=j*(cols+1)+i,b=a-cols-1
      faces.push(b-1,b,a,b-1,a,a-1)
    }
  }
  if(reverse)faces.reverse()
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(points,3))
  g.setIndex(faces)
  g.computeVertexNormals()
  const bin=section(name,mat),offset=bin.points.length/3
  for(let i=0;i<points.length/3;i++)vertex(bin,v.fromArray(points,i*3),n.fromBufferAttribute(g.attributes.normal,i))
  for(const i of faces)bin.faces.push(offset+i)
  total+=faces.length/3
}

patch('windshield','window',30,10,(u,t)=>{
  const s=2*u-1,x=s*lerp(.841,.691,t)
  return [x,lerp(1.234-.050*x*x,1.663-.023*x*x,t),lerp(1.049-.246*x*x,.375-.316*x*x,t)+.045*t*(1-t)]
})
patch('backlight','window',24,8,(u,t)=>{
  const x=(2*u-1)*lerp(.665,.631,t)
  return [x,1.269+.318*t,-2.456+.098*t+.164*x*x-.012*t*(1-t)]
},true)
for(const [suffix,side] of [['L',1],['R',-1]]){
  patch('frontPane'+suffix,'window',12,9,(u,t)=>{
    const z=lerp(-.198-.088*t,.756-.605*t,u)
    const y=lerp(1.233-.031*z,1.651,t)
    return [side*(.892-.149*t-.027*z),y,z]
  },side===1)
  patch('rearPane'+suffix,'window',12,9,(u,t)=>{
    const z=lerp(-1.262,-.294-.066*t,u)
    return [side*(.894-.15*t-.006*z*z+.014*t*(1-t)),lerp(1.23-.013*z,1.661+.018*z,t),z]
  },side===1)
  patch('quarter'+suffix,'window',12,9,(u,t)=>{
    const z=lerp(-2.25+.068*t,-1.324,u)
    return [side*(.873-.126*t+.045*(z+1.45)-.048*(z+1.45)**2),lerp(1.273,1.606+.055*(z+1.55),t),z]
  },side===1)
}

// A painted insert and inner trim bridge each missing roof section.
for(const [start,end,lo,hi] of [[-1.347,-.578,1.763,1.774],[-.357,.096,1.772,1.752]]){
  for(const inside of [false,true]){
    patch(inside?'headlining':'roof',inside?'insert':'paint',20,10,(u,t)=>{
      const x=(2*u-1)*(inside ? .482 : .472)
      return [x,lerp(lo,hi,t)-.079*x*x+.01*t*(1-t)-(inside ? .039 : 0),lerp(start,end,t)]
    },!inside)
  }
}

// Close the sills behind the opening doors. The source's accessory running
// boards project outside the standard body, so use the inner rocker profile.
for(const side of [-1,1]){
  patch('sill','trim',8,3,(u,t)=>[side*lerp(.777,.95,t),.386-.07*t,lerp(-1,.913,u)],side<0)
  patch('sill','trim',8,3,(u,t)=>[side*.779,lerp(.384,.433,t),lerp(-1,.913,u)],side>0)
}

// Seal the underside of the stowed seat well above the rear subframe.
patch('floor','trim',5,5,(u,t)=>[(2*u-1)*.618,.409+.053*t,lerp(-1.142,-2.396,t)],true)
for(const s of [-1,1]){
  patch('floor','trim',4,3,(u,t)=>[s*.618,lerp(.409+.053*u,.67,t),lerp(-1.142,-2.396,u)],s<0)
}
patch('floor','trim',4,3,(u,t)=>[(2*u-1)*.618,lerp(.462,.686,t),-2.396],true)

// Blank US plate in the lower bumper pocket. The pocket leans back
// 11 degrees. Keep the frame and upper fasteners on that same plane.
function detail(key,kind,g){
  const bin=section(key,kind),base=bin.points.length/3
  const {position,normal}=g.attributes
  for(let i=0;i<position.count;i++)vertex(bin,v.fromBufferAttribute(position,i),n.fromBufferAttribute(normal,i))
  for(const i of g.index?.array??Array.from({length:position.count},(_,i)=>i))bin.faces.push(base+i)
  total+=(g.index?.count??position.count)/3
}
function mount(kind,g){
  detail('bumper',kind,g.rotateX(.195).translate(0,.549,-2.501))
}
mount('black',new RoundedBoxGeometry(.362,.177,.022,2,.008))
mount('trim',new RoundedBoxGeometry(.305/scaleZ,.152/scaleY,.004,2,.002).translate(0,0,-.0125))
for(const s of [-1,1]){
  const x=s*.089/scaleZ
  mount('gunmetal',new T.CylinderGeometry(.009,.009,.003,16).rotateX(-Math.PI/2).translate(x,.06,-.016))
  mount('alloy',new T.CylinderGeometry(.006,.0065,.004,6).rotateX(-Math.PI/2).translate(x,.06,-.019))
}
detail('lid','black',new RoundedBoxGeometry(.221,.033,.013,2,.005).translate(0,.812,-2.492))

const model=encodeBody(bins,{total,metadata:{source},protectedMaterials:['paint','window','led','red','optic','chrome','alloy','black','trim','smoked','projector']})
const out=new URL('../public/santafe/',import.meta.url)
mkdirSync(out,{recursive:true})
writeFileSync(new URL('body.bin',out),model)
