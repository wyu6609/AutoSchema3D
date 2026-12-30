// The 4Runner was scanned as a single skin. Work after decimation at the
// actual packed coordinates, before handing the independently hinged parts
// to the viewer. All coordinates and distance tolerances here are metres.
import {Vector3,Group} from 'three'
import {decodeBody} from '../src/cars/importedBody.js'
import {spline,curve,builder} from '../src/cars/bodyKit.js'
import {alignWinding,transfer,splitPanel} from '../src/cars/fleetFit.js'
import {refineRunnerHatch} from './runner-hatch.mjs'
import {refineRunnerGlass} from './runner-glass.mjs'

// Pack the three signed, quantized coordinates into one exact integer.
const pointKey=v=>Math.round(v.x*1e4)*2**32+Math.round(v.y*1e4)*65536+Math.round(v.z*1e4)

// The blue Limited reference has a continuous painted shoulder above each
// wheel opening. Fit both sides to the same ridge, outer lip and inset.
// Stations are measured from the registered scan in chassis coordinates.
const front={
  rim:spline([[-1.9,.86],[-1.81,.927],[-1.64,.96],[-1.39,.971],[-1.2,.968],[-1.04,.952],[-.93,.886]]),
  ridge:spline([[-1.9,1.02],[-1.78,1.08],[-1.65,1.10],[-1.38,1.105],[-1.13,1.098],[-.94,1.07]]),
  depth:spline([[-1.9,.887],[-1.73,.917],[-1.5,.928],[-1.21,.936],[-.93,.94]]),
  lip:spline([[-1.9,.961],[-1.8,.972],[-1.43,.979],[-1.18,.983],[-.93,.986]]),
}
const rear={
  rim:spline([[.94,.868],[1.05,.968],[1.2,1.001],[1.44,1.007],[1.62,1.004],[1.78,.991],[1.9,.95],[2.02,.81]]),
  ridge:spline([[1,1.10],[1.22,1.143],[1.52,1.148],[1.81,1.141],[1.97,1.119],[2.19,1.056]]),
  depth:spline([[1,.948],[1.18,.951],[1.46,.943],[1.75,.936],[2,.925],[2.19,.909]]),
  lip:spline([[.94,.989],[1,.991],[1.22,.986],[1.53,.979],[1.8,.976],[1.93,.974],[2.02,.954]]),
}
function shoulder({x,y,z},n,locked){
  const f=x<0,profile=f?front:rear
  const strength=f?curve(-1.86,-1.71,x)*curve(-.94,-1.11,x):curve(1.10,1.24,x)*curve(2.09,1.84,x)
  if(!strength||Math.abs(z)<.85||y<.87||y>1.25||Math.abs(n.z)<.48)return
  const rim=profile.rim(x),d=y-profile.ridge(x)
  const weight=strength*curve(rim-.06,rim-.03,y)*curve(.084,.027,d)
  if(!weight)return
  const section=(u,h)=>{
    const upper=profile.ridge(u),lower=profile.rim(u),base=profile.lip(u),top=profile.depth(u)
    const v=h-upper
    if(v>=0)return top-.205*v-1.15*v*v
    const groove=upper-(f?.047:.049)
    if(h>=groove)return top+v*(f?.341:.404)
    if(h>=lower)return base+(top-(f?.016:.020)-base)*(h-lower)/(groove-lower)
    return base+(h-lower)*(f?.067:.046)
  }
  const offset=section(x,y)-Math.abs(z)
  if(Math.abs(offset)>.013)return
  const k=weight*curve(.013,.004,Math.abs(offset)),s=Math.sign(z)
  const h=.009
  const normal=new Vector3(section(x-h,y)-section(x+h,y),section(x,y-h)-section(x,y+h),s*2*h).normalize()
  n.lerp(normal,k*.82).normalize()
  return locked?0:s*k*offset*.85
}

// The atlas assigned paint and black plastic by triangle centroid, leaving
// saw teeth across both bumpers. Cut both finishes at the same molded line.
function trimLines(groups){
  const paint={k:1,bodyPaint:true},rubber={k:3}
  const frontEdge=spline([[-2.31,.50],[-2.22,.486],[-2.11,.485],[-2.02,.507],[-1.94,.559],[-1.88,.57]])
  const rearEdge=spline([[1.93,.57],[2.15,.567],[2.32,.551],[2.45,.504],[2.59,.493]])
  const rearLeg=spline([[.55,.943],[.626,.975],[.72,.995],[.8,1.018],[.846,1.038]])
  const frontLeg=spline([[.55,-.927],[.61,-.94],[.72,-.953],[.81,-.973],[.848,-.996]])
  const leg=(x,y)=>x>0?rearLeg(y)-x:x-frontLeg(y)
  const inLeg=(x,y,w)=>Math.abs(x)>.876&&Math.abs(x)<1.06&&y<.84&&w>.89
  for(const [key,group] of groups){
    if(/^(front|rear|fender)[LR]$/.test(key)||key==='shell'||key==='bumper'){
      // Remove fragments of the photographed background in the door recess.
      const scraps=new Group()
      const atlas=group.children.find(m=>m.material.k===0)?.material
      if(atlas)transfer(group,scraps,(x,y,z)=>{
        if(/^(front|rear)[LR]$/.test(key)&&y>1.08&&y<1.222&&Math.abs(z)>.89)return true
        return y<.81&&Math.abs(z)>(key==='bumper'?.75:.85)
      },atlas)
      for(const mesh of [...scraps.children]){
        mesh.material=paint
        mesh.geometry.deleteAttribute('uv')
        group.add(mesh)
      }
    }
    if(!['shell','nose','bumper','frontL','frontR','rearL','rearR','fenderL','fenderR'].includes(key))continue
    const trim=(x,y,z)=>{
      const w=Math.abs(z)
      const level=x< -1.86?frontEdge(x):x>1.88?rearEdge(x):.535+.006*x
      if(inLeg(x,y,w))return Math.min(leg(x,y),y-.552)
      return Math.max(y-level,(x< -1.86?.604:x>1.88?.691:.845)-w)
    }
    for(const mesh of [...group.children]){
      const {k}=mesh.material
      if(k!==1&&k!==3)continue
      const separate=new Group(),source=new Group()
      source.add(mesh)
      // Limit the black-to-paint conversion to the outer face. The liners
      // tucked behind it, grille, sill and actual panel seals remain dark.
      splitPanel(source,separate,mesh.material,(x,y,z)=>{
        if(k===1)return -trim(x,y,z)
        const w=Math.abs(z)
        if(key==='shell'&&inLeg(x,y,w))return Math.min(leg(x,y),y-.552,w-.894,.84-y)
        if(x< -1.925)return -Math.max(frontEdge(x)-y,y-.587,.638-w)
        if(x>2.17)return -Math.max(rearEdge(x)-y,y-.59,.699-w)
        return -1
      })
      group.add(...source.children)
      for(const cut of [...separate.children]){
        cut.material=k===1?rubber:paint
        group.add(cut)
      }
    }
  }
}

// Flatten the fused grips back into their pockets, then keep the new
// pulls on the same moving door as the pocket. The rear grip sits on the
// higher, wider shoulder of the rear wheel arch.
function pocket(row,x,y,w){
  const front=row==='front'
  const v=y-(front?1.119:1.166)
  if(w<.852||Math.abs(x-(front?0:1))>.29||Math.abs(v)>.11)return
  const t=front?curve(.184,.161,Math.abs(x))*curve(.065,.031,Math.abs(v)):
    curve(.743,.863,x)*curve(1.183,1.145,x)*curve(1.065,1.115,y)*curve(1.247,1.216,y)
  return t*curve(.852,.874,w)
}
function doorDepth(row,x,y){
  const front=row==='front'
  const u=x-(front?.007:1.021),v=y-1.119
  const waist=.913-.35*v-1.6*v*v
  // The rear swage rises from the waist to the fender. Blend out the
  // rectangular block left by the scan while retaining the higher grip.
  const height=front?waist:waist-.005+curve(.758,1.044,x)*(.036+.021*curve(1.112,1.186,y))
  return height-.009*curve(1,.28,Math.hypot(u/.118,(v-(front?0:.047))/.046))
}
function handles(groups){
  const trim={k:5},satin={k:6}
  for(const side of ['L','R'])for(const row of ['front','rear']){
    const group=groups.get(row+side),s=side==='L'?1:-1,front=row==='front'
    const x=front?.007:1.021,y=front?1.119:1.166
    const z=(front?.913:.944)-(s<0?.005:0)
    const {begin,box,finish}=builder(()=>group)
    begin(row+side)
    const span=front?.215:.186
    for(const end of [-1,1])box(trim,x+end*(span/2-.021),y,(z+.011)*s,.038,.032,.055,.012)
    box(trim,x,y,(z+.035)*s,span+.008,.037,.03,.014)
    box(satin,x,y+.003,(z+.043)*s,span,.029,.022,.011)
    finish()
  }
}

// Provide a narrow transition on each side of the crease. Interpolating
// directly across the original long triangles produces a sawtooth highlight.
function supportFolds(groups){
  for(const key of ['shell','fenderL','fenderR']){
    const group=groups.get(key),f=key!=='shell',profile=f?front:rear
    for(const mesh of [...group.children]){
      if(!mesh.material.bodyPaint)continue
      const source=new Group(),below=new Group()
      source.add(mesh)
      for(const [level,tol] of [['rim',.009],['groove',.007],['ridge',.008]]){
        for(const offset of [-tol,tol]){
          splitPanel(source,below,mesh.material,(x,y,z)=>{
            if(Math.abs(z)<.77||(f?x< -1.94||x>-.83:x<.97||x>2.15))return -1
            const line=level==='rim'?profile.rim(x):profile.ridge(x)-(level==='groove'?(f?.047:.049):0)
            return line+offset-y
          })
        }
      }
      group.add(...source.children,...below.children)
    }
  }
}

function fairPaint(groups){
  const points=new Map(),p=new Vector3(),n=new Vector3(),patches=[]
  // Share the fit across UV cuts and panel boundaries. Leave real split
  // normals in their own smoothing groups and pin material boundaries.
  for(const group of groups.values())for(const {geometry,material} of group.children){
    if(!material.bodyPaint)continue
    const {position,normal}=geometry.attributes,vertices=[]
    for(let i=0;i<position.count;i++){
      const key=pointKey(p.fromBufferAttribute(position,i))
      n.fromBufferAttribute(normal,i).normalize()
      if(!points.has(key))points.set(key,[])
      const coincident=points.get(key)
      let v=coincident.find(v=>v.n.dot(n)>.9998)
      if(!v){
        v={p:p.clone(),n:n.clone(),near:new Set(),faces:[],locked:coincident.length>0}
        if(coincident.length)coincident[0].locked=true
        coincident.push(v)
      }
      vertices.push(v)
    }
    patches.push({geometry,vertices})
  }
  for(const group of groups.values())for(const {geometry,material} of group.children){
    if(material.bodyPaint)continue
    const {position}=geometry.attributes
    for(let i=0;i<position.count;i++){
      const seam=points.get(pointKey(p.fromBufferAttribute(position,i)))
      if(seam)for(const v of seam)v.locked=true
    }
  }

  const vertices=[...points.values()].flat()
  for(const {geometry,vertices} of patches){
    const index=geometry.index.array
    for(let i=0;i<index.length;i+=3){
      const a=vertices[index[i]],b=vertices[index[i+1]],c=vertices[index[i+2]]
      const normal=b.p.clone().sub(a.p).cross(p.subVectors(c.p,a.p))
      const area=normal.length()
      if(area<1e-8)continue
      normal.divideScalar(area)
      const face={normal,area}
      for(const v of [a,b,c]){
        v.faces.push(face)
        if(!v.lead||v.lead.area<area)v.lead=face
      }
      a.near.add(b).add(c)
      b.near.add(a).add(c)
      c.near.add(a).add(b)
    }
  }

  // Weight the principal sheet, rejecting steep returns at the reveals.
  // An area cap keeps a single long triangle from flattening a curved edge.
  for(const v of vertices){
    const fit=new Vector3()
    if(!v.lead)continue
    for(const {normal,area} of v.faces){
      const dot=v.lead.normal.dot(normal)
      if(dot<.84)continue
      fit.addScaledVector(normal,Math.min(.001,area)*(dot-.84))
    }
    fit.normalize()
    if(v.n.dot(fit)>.25)v.n.lerp(fit,.85).normalize()
  }

  // Bilateral relaxation across shallow changes of direction. The weight
  // tapers to zero at a fold, including the squared edges of the flares.
  for(let pass=0;pass<5;pass++){
    for(const v of vertices){
      n.set(0,0,0)
      for(const u of v.near){
        const dot=v.n.dot(u.n)
        if(dot<.89)continue
        n.addScaledVector(u.n,(dot-.89)**2/(1+v.p.distanceToSquared(u.p)/.0036))
      }
      v.next=n.lengthSq()?v.n.clone().lerp(n.normalize(),.65).normalize():v.n
    }
    for(const v of vertices)v.n=v.next
  }

  // Project only along the local normal. Estimate the chord midpoint
  // tangent from both ends so the crowns don't shrink on every pass.
  for(const v of vertices){
    if(v.locked||v.near.size<3)continue
    let s=0,w=0
    for(const u of v.near){
      const dot=v.n.dot(u.n)
      if(dot<.94)continue
      p.subVectors(u.p,v.p)
      const error=p.dot(n.addVectors(v.n,u.n))*.5
      const weight=(dot-.94)**2/(1+(error/.0025)**2+p.lengthSq()/.0025)
      s+=weight*error
      w+=weight
    }
    if(w)v.shift=Math.max(-.002,Math.min(.002,.8*s/w))
  }
  for(const v of vertices){
    v.dz=shoulder(v.p,v.n,v.locked)||0
    const {x,y,z}=v.p,row=x>.5?'rear':'front'
    const t=pocket(row,x,y,Math.abs(z))
    if(!t)continue
    // Project both sides of each fused return to a single continuous
    // surface. Derive the reflection from the same profile as the skin.
    const s=Math.sign(z),h=.012
    const depth=doorDepth(row,x,y)-(s<0?.005:0)
    v.dz=s*t*(depth-Math.abs(z))
    v.shift=(v.shift||0)*(1-t)
    n.set(doorDepth(row,x-h,y)-doorDepth(row,x+h,y),
      doorDepth(row,x,y-h)-doorDepth(row,x,y+h),2*h*s).normalize()
    v.n.lerp(n,t).normalize()
  }
  for(const {geometry,vertices} of patches){
    const {position,normal}=geometry.attributes
    vertices.forEach((v,i)=>{
      p.copy(v.p).addScaledVector(v.n,v.shift||0)
      position.setXYZ(i,p.x,p.y,p.z+v.dz)
      normal.setXYZ(i,v.n.x,v.n.y,v.n.z)
    })
    alignWinding(geometry)
  }
}

export async function refineRunner(model,encoder){
  const size=model.readUInt32LE(0),header=JSON.parse(model.subarray(4,size+4))
  const groups=await decodeBody(model.buffer.slice(model.byteOffset,model.byteOffset+model.length),
    k=>({k,bodyPaint:k===1,transparent:k===2}),10000)
  // Lift the collapsed underside of the valance to meet the skid plate.
  for(const key of ['nose','shell'])for(const {geometry} of groups.get(key).children){
    const p=geometry.attributes.position
    for(let i=0;i<p.count;i++)if(p.getX(i)<-1.86&&p.getY(i)<.426){
      const d=p.getY(i)-.39
      p.setY(i,.376+d*(d<0?.06:.05/.036))
    }
  }
  for(const mesh of groups.get('roof').children)if(mesh.material.bodyPaint)alignWinding(mesh.geometry)
  trimLines(groups)
  handles(groups)
  supportFolds(groups)
  fairPaint(groups)
  refineRunnerGlass(groups)
  refineRunnerHatch(groups)

  // Preserve texture coordinates and atlas bytes. Re-use the importer's
  // stream format even when a trim line cuts through an existing face.
  const offset=header.sections.reduce((n,s)=>n+s[5]+s[6],size+4)
  const scaleById=new Map(header.sections.map(s=>[s[1],s[7]]))
  const batches=new Map()
  // Rejoin material batches within each part so the extra cuts don't add
  // draw calls. Do not collapse vertices at UV seams or panel openings.
  for(const [key,group] of groups)for(const {geometry,material} of group.children){
    const {position,normal,uv}=geometry.attributes
    const count=position.count,stride=uv?16:12,scale=scaleById.get(material.k)
    if(!geometry.index.count)continue
    const id=material.k,batch=key+':'+id
    if(!batches.has(batch))batches.set(batch,{key,id,stride,scale,count:0,vertices:[],indices:[]})
    const dst=batches.get(batch)
    const packed=Buffer.alloc(count*stride),n=new Vector3()
    for(let i=0;i<count;i++){
      const base=i*stride
      n.fromBufferAttribute(normal,i)
      if(material.bodyPaint)n.normalize()
      for(let j=0;j<3;j++){
        packed.writeInt16LE(Math.round(position.array[3*i+j]*10000),base+2*j)
        packed.writeInt16LE(Math.round(n.getComponent(j)*32767),base+6+2*j)
      }
      if(uv)for(let j=0;j<2;j++)packed.writeInt16LE(Math.round(uv.array[2*i+j]*scale),base+12+j*2)
    }
    dst.vertices.push(packed)
    for(const i of geometry.index.array)dst.indices.push(i+dst.count)
    dst.count+=count
  }
  header.sections=[]
  const blobs=[]
  for(const {key,id,stride,scale,count,vertices,indices} of batches.values()){
    const index=Uint32Array.from(indices)
    const a=encoder.encodeGltfBuffer(Buffer.concat(vertices),count,stride,'ATTRIBUTES')
    const b=encoder.encodeGltfBuffer(new Uint8Array(index.buffer),index.length,4,'TRIANGLES')
    header.sections.push([key,id,count,stride,index.length,a.length,b.length,scale])
    blobs.push(a,b)
  }
  const json=Buffer.from(JSON.stringify(header)),length=Buffer.alloc(4)
  length.writeUInt32LE(json.length)
  return Buffer.concat([length,json,...blobs,model.subarray(offset)])
}
