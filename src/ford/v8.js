import * as T from 'three'

// Dimensions below are in millimetres relative to the crank centre. Ford's
// F-150 5.2L specs give a 94 x 93 bore/stroke, 90° banks, forged I-beam rods
// and a 92 mm throttle. The rest of the packaging is illustrative.
// https://www.ford.com/trucks/f150/2026/models/raptor/
// https://www.fordservicecontent.com/Ford_Content/Catalog/owner_information/2026_F-150_OM_enUSA_V1.pdf#page=553
// https://www.eaton.com/us/en-us/catalog/engine-solutions/tvs-r2650.html
const PI = Math.PI, TAU = 2*PI, half = PI/2
const {sin,cos,sqrt,atan2,hypot} = Math
const pins = [-165,-55,55,165]
const throws = [-PI/4,PI/4,-3*PI/4,3*PI/4]
const order = [1,5,4,8,6,3,7,2]
const radius = 46.5, length = 151, rotorY = 315
const iron = 0x51565b, alloy = 0x9ca5aa, silver = 0xdce2e3, nickel = 0xb9c1c6
const shadow = 0x191c21, black = 0x272b32, dark = 0x373d46, copper = 0xb66932
const red = 0xc22921, amber = 0xf7b725, bronze = 0xac8d65

function pivot(parent, x=0, y=0, z=0, angle=0) {
  const child = new T.Group()
  child.position.set(x,y,z)
  child.rotation.x = angle
  parent.add(child)
  return child
}

// A continuous belt through the outside tangents of the pulley pitch circles.
// Points are [height, lateral offset, radius], ordered counterclockwise.
function beltPath(circles) {
  const normals = circles.map(([y,z,r], i) => {
    const [y2,z2,r2] = circles[(i+1)%circles.length]
    return atan2(z2-z,y2-y)-Math.acos((r-r2)/hypot(y2-y,z2-z))
  })
  const path = []
  circles.forEach(([y,z,r],i)=>{
    const a = normals[(i+circles.length-1)%circles.length]
    const arc = (normals[i]-a+TAU)%TAU
    const segments = Math.max(2,Math.ceil(arc*12))
    for(let n=0;n<=segments;n++){
      const t = a+arc*n/segments
      path.push([y+r*cos(t),z+r*sin(t)])
    }
  })
  return path
}

// Keep each rigid assembly to one indexed draw, including fasteners. Reuse
// primitive templates during construction without retaining them at runtime.
function foundry() {
  const colors = new Map(), shapes = new Map()
  const metallic = new T.MeshStandardMaterial({vertexColors:true,metalness:.56,roughness:.38})
  const enamel = new T.MeshStandardMaterial({vertexColors:true,metalness:.25,roughness:.32})
  const mat = new T.Matrix4(), nm = new T.Matrix3(), vec = new T.Vector3()
  const base = new T.BoxGeometry()
  const cyl = n => {
    if(!shapes.has(n))shapes.set(n,new T.CylinderGeometry(1,1,1,n))
    return shapes.get(n)
  }
  function cast(parent, build, painted=false) {
    const xyz=[], normals=[], rgb=[], faces=[]
    function stamp(g,c,x=0,y=0,z=0,sx=1,sy=1,sz=1,rot=0) {
      if(!colors.has(c))colors.set(c,new T.Color(c))
      const color=colors.get(c)
      if(rot==='x') mat.makeRotationZ(-half)
      else mat.makeRotationX(rot==='z'?half:rot)
      mat.scale(vec.set(sx,sy,sz)).setPosition(x,y,z)
      nm.getNormalMatrix(mat)
      const {position,normal}=g.attributes, start=xyz.length/3
      for(let i=0;i<position.count;i++){
        vec.fromBufferAttribute(position,i).applyMatrix4(mat)
        xyz.push(vec.x,vec.y,vec.z)
        vec.fromBufferAttribute(normal,i).applyNormalMatrix(nm)
        normals.push(vec.x,vec.y,vec.z)
        rgb.push(color.r,color.g,color.b)
      }
      if(g.index)for(const index of g.index.array)faces.push(start+index)
      else for(let i=0;i<position.count;i++)faces.push(start+i)
    }
    function box(c,x,y,z,w,h,d,rot=0) {
      stamp(base,c,x,y,z,w,h,d,rot)
    }
    function drum(c,x,y,z,r,h,axis=0,n=20) {
      stamp(cyl(n),c,x,y,z,r,h,r,axis)
    }
    function ring(c,x,y,z,r,t,axis=0,n=20) {
      const key=[r,t,n].join('/')
      if(!shapes.has(key))shapes.set(key,new T.TorusGeometry(r,t,6,n))
      const g=shapes.get(key)
      if(axis==='x'){
        const tag=key+'x'
        if(!shapes.has(tag))shapes.set(tag,g.clone().rotateY(half))
        stamp(shapes.get(tag),c,x,y,z)
      } else stamp(g,c,x,y,z,1,1,1,axis==='z'?0:half)
    }
    function pipe(c,r,points,segments=15,sides=8) {
      const path=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)))
      stamp(new T.TubeGeometry(path,segments,r,sides),c)
    }
    function plate(c,x,y,z,w,h,d,b=6,bores=[]) {
      const outline=new T.Shape(), a=w/2, f=d/2
      outline.moveTo(-a+b,-f)
      for(const [u,v] of [[a-b,-f],[a,-f+b],[a,f-b],[a-b,f],[-a+b,f],[-a,f-b],[-a,-f+b]])outline.lineTo(u,v)
      outline.closePath()
      for(const [xc,zc,r] of bores){
        const hole=new T.Path()
        hole.absarc(xc,-zc,r,0,TAU,true)
        outline.holes.push(hole)
      }
      const g=new T.ExtrudeGeometry(outline,{depth:h,bevelEnabled:false,curveSegments:16})
      stamp(g,c,x,y-h/2,z,1,1,1,-half)
    }
    function belt(c,x,w,circles,thickness=5) {
      const points=beltPath(circles)
      points.forEach(([y,z],i)=>{
        const [ny,nz]=points[(i+1)%points.length]
        box(c,x,(y+ny)/2,(z+nz)/2,w,hypot(ny-y,nz-z)+.65,thickness,atan2(nz-z,ny-y))
      })
    }
    build({box,drum,ring,plate,pipe,belt,stamp})
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
    g.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
    g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
    g.setIndex(faces)
    const mesh=new T.Mesh(g,painted?enamel:metallic)
    parent.add(mesh)
    return mesh
  }
  return cast
}

// Four helical lobes, twisted oppositely through 170 degrees. The mating
// rotor is clocked by half a lobe pitch. Profile is a schematic, not CAD.
function rotor(hand) {
  const pos=[], idx=[], steps=38, n=64
  for(let i=0;i<=steps;i++)for(let j=0;j<n;j++){
    const phase=TAU*j/n, a=phase+hand*170*PI/180*i/steps
    const r=43.3+10.7*cos(4*phase)
    pos.push(-143+286*i/steps, r*cos(a),r*sin(a))
    if(i===steps)continue
    const k=i*n+j, l=i*n+(j+1)%n
    idx.push(k,l,k+n,l,l+n,k+n)
  }
  const cap=pos.length/3
  pos.push(-143,0,0,143,0,0)
  for(let i=0;i<n;i++){
    const j=(i+1)%n
    idx.push(cap,j,i, cap+1,steps*n+i,steps*n+j)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setIndex(idx)
  g.computeVertexNormals()
  return g
}

export function v8({part}) {
  const cast=foundry(), moving=[]
  function assembly(name, offset, housing=false, system='engine') {
    const owner=part(name,system,offset)
    if(housing)owner.userData.housing=true
    const local=pivot(owner,-1.82,.83,0)
    local.scale.setScalar(.001)
    return local
  }
  const blower=(name,offset,housing=false)=>assembly(name,offset,housing,'blower')
  const crank=assembly('Forged cross-plane crankshaft',[0,-.2,0])
  moving.push(theta=>{crank.rotation.x=theta})
  cast(crank,({drum,box,ring})=>{
    drum(iron,-319,0,0,19,161,'x')
    drum(iron,269,0,0,29,72,'x')
    for(let i=0;i<5;i++){
      const x=(i-2)*110
      drum(nickel,x,0,0,30,40,'x')
      for(const end of [-1,1])drum(iron,x+end*17,0,0,32,4,'x')
    }
    pins.forEach((x,i)=>{
      const a=throws[i], y=cos(a), z=sin(a)
      drum(silver,x,radius*y,radius*z,24,58,'x',28)
      for(const side of [-1,1]){
        const u=x+side*32
        box(iron,u,14*y,14*z,12,77,53,a)
        drum(iron,u,radius*y,radius*z,26,12,'x')
        drum(iron,u,-36*y,-36*z,37,12,'x')
        for(const p of [-1,1]){
          drum(dark,u+side*6.1,-48*y-p*13*z,-48*z+p*13*y,5,1,'x',9)
        }
      }
    })
    drum(iron,301,0,0,54,14,'x')
    ring(nickel,308,0,0,45,2,'x')
  })

  const block=assembly('Aluminum deep-skirt V8 block',[0,-.045,0],true)
  cast(block,({box,plate,drum})=>{
    plate(iron,0,-90,0,502,14,275,19)
    for(const side of [-1,1]){
      box(alloy,0,-25,side*119,488,120,14)
      for(let i=-2;i<=2;i++){
        box(nickel,i*110,-19,side*128,10,133,10)
        drum(silver,i*110,-54,side*137,8,11,'z',6)
      }
    }
    for(const x of [-244,244])box(alloy,x,0,0,15,174,235)
  })
  const oil=assembly('High-capacity cast oil sump',[0,-.4,0],true)
  cast(oil,({plate,box,drum})=>{
    plate(alloy,0,-104,0,506,15,274,18)
    plate(iron,0,-139,0,466,57,247,24)
    plate(alloy,72,-201,0,305,83,225,24)
    for(let i=-4;i<=4;i++)box(iron,72,-246,i*21,251,5,6)
    for(const s of [-1,1])for(let x=-210;x<=210;x+=52.5)drum(silver,x,-114,126*s,5,6,0,6)
    drum(nickel,226,-229,0,10,7,'x',6)
  })


  for(const side of [-1,1]) {
    const bank=side<0?'Right':'Left'
    const lean=side*PI/4
    const shift=side*13
    const row=pins.map(x=>x+shift)
    const tilted=(name,offset,housing)=>pivot(assembly(bank+' '+name,offset,housing),0,0,0,lean)
    const deck=pivot(block,0,0,0,lean)
    cast(deck,({plate,drum,box})=>{
      const bores=pins.map(x=>[x,0,47])
      plate(alloy,shift,155,0,458,132,123,9,bores)
      plate(nickel,shift,226,0,466,10,151,12,bores)
      for(const s of [-1,1])for(let i=-2;i<=2;i++){
        const x=shift+110*i
        box(iron,x,161,s*63,10,123,7)
        drum(nickel,x,155,s*67,7,133)
        drum(shadow,x,231,s*67,4,2)
      }
    })
    const head=tilted('DOHC cylinder head',[0,.20,side*.24],true)
    cast(head,({plate,drum,box,ring})=>{
      const wells=pins.map(x=>[x,0,44])
      plate(dark,shift,233,0,466,3,151,10,wells)
      plate(nickel,shift,246,0,468,23,167,14,wells)
      plate(alloy,shift,282,0,481,49,188,17)
      plate(iron,shift,310,0,485,9,206,18)
      for(const s of [-1,1]){
        box(nickel,shift,330,s*94,469,36,9)
        for(let j=-2;j<=2;j++){
          const x=shift+j*109
          drum(silver,x,301,s*75,10,69)
          drum(dark,x,336,s*75,7,7,0,6)
          box(alloy,x,287,s*97,12,51,9)
        }
      }
      for(const x of row){
        drum(iron,x,324,0,14,32)
        ring(silver,x,341,0,13,2)
      }
    })

    const cover=tilted('cam cover and ignition coils',[0,.38,side*.45],true)
    cast(cover,({plate,box,drum,pipe})=>{
      plate(shadow,shift,352,0,506,10,209,21)
      plate(black,shift,376,0,500,40,202,24)
      for(const s of [-1,1]){
        plate(dark,shift,394,s*52,471,25,69,17)
        for(let j=-1;j<=1;j++)box(black,shift,407,s*52+j*13,433,5,5)
        for(let j=-3;j<=3;j++){
          const x=shift+j*71
          drum(iron,x,374,s*93,9,38)
          drum(nickel,x,395,s*93,6,6,0,6)
        }
      }
      for(const x of row){
        drum(shadow,x,398,0,16,18)
        box(black,x,410,0,37,16,30)
        box(iron,x+24,411,0,14,12,19)
        box(red,x+24,418,0,7,3,11)
        pipe(shadow,4,[[x+31,413,0],[x+42,413,side*9],[x+48,414,side*38]],7)
      }
      pipe(shadow,7,[[shift-232,411,side*37],[shift,415,side*37],[shift+228,411,side*37]],14)
      for(let j=-2;j<=2;j++)box(iron,shift+j*95,415,side*37,7,13,16)
      if(side>0){
        drum(shadow,shift-185,418,57,26,25)
        drum(amber,shift-185,432,57,23,7)
        box(black,shift-185,438,57,35,7,7)
      }
    },true)

    const ignition=tilted('spark plugs and coil boots',[0,.3,side*.36])
    cast(ignition,({drum})=>{
      for(const x of row){
        drum(silver,x,258,0,5,35)
        drum(iron,x,280,0,9,16,0,6)
        drum(0xe9e5db,x,302,0,6,32)
        drum(black,x,354,0,9,83)
        drum(silver,x,239,0,1.6,5)
      }
    })

    row.forEach((x,j)=>{
      const num=j+1+(side>0?4:0)
      const fire=order.indexOf(num)*half
      const piston=assembly('Cylinder '+num+' forged piston',[(j-1.5)*.07,.23,side*.51])
      const slider=pivot(piston, x,0,0,lean)
      cast(slider,({drum,ring,box})=>{
        drum(alloy,0,10,0,46.4,45,0,32)
        drum(silver,0,31,0,46.5,5,0,32)
        for(const h of [27,21,15])ring(iron,0,h,0,46,1.3,0,28)
        drum(iron,0,0,0,12,94,'x')
        drum(nickel,0,0,0,9,95,'x')
        for(const s of [-1,1])box(dark,0,0,s*45,22,24,2)
      })
      const rod=assembly('Cylinder '+num+' I-beam connecting rod',[(j-1.5)*.052,.05,side*.30])
      const arm=pivot(rod,x)
      cast(arm,({drum,box,ring})=>{
        drum(alloy,0,0,0,31,22,'x')
        drum(iron,0,0,0,24,23,'x')
        for(const s of [-1,1]){
          ring(nickel,s*11,0,0,26,2,'x')
          box(nickel,0,80,s*10,17,124,5)
          drum(iron,0,-4,s*26,5,35)
          drum(silver,0,-23,s*26,6,7,0,6)
        }
        box(iron,0,80,0,6,118,19)
        drum(nickel,0,length,0,17,22,'x')
        drum(bronze,0,length,0,12,23,'x')
      })

      const gas=new T.Mesh(new T.CylinderGeometry(44,44,1,20),new T.MeshBasicMaterial({
        transparent:true,opacity:.58,depthWrite:false,
      }))
      gas.name='Cylinder '+num+' charge'
      gas.rotation.x=lean
      piston.add(gas)
      moving.push((theta,spread)=>{
        const a=theta+throws[j]
        const py=radius*cos(a), pz=radius*sin(a)
        const cross=radius*sin(a-lean)
        const reach=radius*cos(a-lean)+sqrt(length*length-cross*cross)
        const y=reach*cos(lean), z=reach*sin(lean)
        slider.position.set(x,y,z)
        arm.position.set(x,py,pz)
        arm.rotation.x=atan2(z-pz,y-py)
        // One firing event every 90 crank degrees. Cold charge is blue,
        // ignition yellow, the expanding hot gases orange and exhaust gray.
        const cycle=((theta-fire)%(2*TAU)+2*TAU)%(2*TAU)
        const h=242-reach-34
        gas.position.set(x,(242-h/2)*cos(lean),(242-h/2)*sin(lean))
        gas.scale.y=h
        gas.visible=spread<.22
        gas.material.color.setHex(cycle<.14*PI?0xffee80:cycle<PI?0xff7922:cycle<TAU?0xac8a71:0x309df5)
        gas.material.opacity=(cycle<PI?.65:cycle<TAU?.23:.32)*Math.max(0,1-spread/.22)
      })
    })

    for(const sign of [-1,1]){
      const intake=sign<0, channel=intake?'intake':'exhaust', w=side*sign
      const offset=[0,.31,side*(intake?.19:.38)]
      const cam=tilted(channel+' camshaft and phaser',offset)
      const shaft=pivot(cam,0,342,w*49)
      const valves=tilted(channel+' valve train',[0,.215,side*(intake?.13:.33)])
      cast(shaft,({drum,box,ring})=>{
        drum(iron,0,0,0,10,489,'x')
        for(let i=-2;i<=2;i++)drum(nickel,shift+i*108,0,0,15,17,'x')
        drum(iron,-256,0,0,42,26,'x',32)
        drum(nickel,-273,0,0,35,13,'x',32)
        ring(iron,-280,0,0,29,2,'x')
        drum(shadow,-283,0,0,11,9,'x',6)
        for(let j=0;j<24;j++){
          const b=j*TAU/24
          box(alloy,-257,43*cos(b),43*sin(b),17,6,5,b)
          if(j%4===0)drum(iron,-282,22*cos(b),22*sin(b),4,6,'x',6)
        }
        row.forEach((x,j)=>{
          const num=j+1+(side>0?4:0)
          const open=order.indexOf(num)*half+(intake?2.5:1.5)*PI
          const phase=PI-open/2
          for(const s of [-1,1]){
            drum(nickel,x+s*19,0,0,15,14,'x')
            drum(alloy,x+s*19,14*cos(phase),14*sin(phase),9,14,'x')
          }
        })
      })
      moving.push(theta=>{shaft.rotation.x=theta/2})
      row.forEach((x,j)=>{
        const num=j+1+(side>0?4:0)
        const pair=pivot(valves,x,0,w*18)
        cast(pair,({drum,box,ring})=>{
          for(const s of [-1,1]){
            drum(silver,s*19,243,0,intake?16:14,4)
            drum(nickel,s*19,282,0,3.7,76)
            drum(iron,s*19,310,0,11,5)
            for(let i=0;i<5;i++)ring(iron,s*19,285+i*5,9,1.5,0,12)
            box(alloy,s*19,318,w*16,10,7,46)
            drum(iron,s*19,320,w*31,7,13,'x',10)
          }
        })
        const open=order.indexOf(num)*half+(intake?2.5:1.5)*PI
        moving.push(theta=>{
          const lift=Math.max(0,cos((theta-open)/2)-Math.SQRT1_2)/(1-Math.SQRT1_2)
          pair.position.y=-10*lift
        })
      })
    }
  }


  // The primary chains drive the phasers at half crank speed. Keep the
  // two circuits on separate planes at the nose of the crank.
  const chains=assembly('Dual timing chains and crank sprockets',[-.29,0,0])
  const sprockets=pivot(chains)
  cast(sprockets,({drum,box})=>{
    drum(nickel,-258,0,0,22,37,'x',24)
    for(let i=0;i<12;i++){
      const a=i*TAU/12
      box(iron,-258,22*cos(a),22*sin(a),34,5,5,a)
    }
  })
  moving.push(theta=>{sprockets.rotation.x=theta})
  cast(chains,({belt})=>{
    for(const side of [-1,1]){
      const pitch=[[0,0,23],[391*Math.SQRT1_2,293*side*Math.SQRT1_2,46],[293*Math.SQRT1_2,391*side*Math.SQRT1_2,46]]
      if(side<0)pitch.reverse()
      const x=-258+side*8
      belt(iron,x,11,pitch,5)
      belt(bronze,x-5,3,pitch,6)
    }
  })
  const timing=assembly('Ribbed front timing cover',[-.46,0,0],true)
  cast(timing,({drum,box,ring})=>{
    drum(alloy,-300,0,0,107,29,'x',32)
    ring(iron,-315,0,0,37,6,'x')
    box(alloy,-300,91,0,28,138,242)
    for(const s of [-1,1]){
      const a=s*PI/4
      box(alloy,-300,144,s*144,29,339,203,a)
      box(iron,-316,155,s*155,5,248,146,a)
      for(let i=-1;i<=1;i++){
        box(nickel,-324,149-i*37,s*(149+i*37),16,238,7,a)
      }
      for(const t of [-1,1]){
        const y=(342+t*49)*Math.SQRT1_2,z=(342-t*49)*s*Math.SQRT1_2
        drum(alloy,-309,y,z,52,37,'x')
        ring(nickel,-327,y,z,39,5,'x')
        drum(iron,-330,y,z,28,11,'x')
        drum(black,-341,y,z,15,16,'x')
        box(black,-348,y,z,12,26,19)
      }
      for(let j=1;j<=4;j++)drum(silver,-320,45*j,s*(114+45*j),6,12,'x',6)
    }
  })

  // Cast four-into-one manifolds. The two collectors terminate at the
  // exhaust connection points just ahead of the bellhousing.
  for(const s of [-1,1]){
    const header=assembly((s<0?'Right':'Left')+' cast stainless exhaust manifold',[0,-.1,s*.32])
    cast(header,({pipe,drum,ring,box})=>{
      box(iron,13*s,126,264*s,455,11,61,s*PI/4)
      pins.forEach((pin,i)=>{
        const x=pin+s*13
        const end=119+i*43
        const path=[
          [x,130,s*259],[x,105,s*298],[x+7,89-i*18,s*(324+i*25)],
          [x+(end-x)*.48,37-i*16,s*(319+i*25)],[end,-32-i*7,s*(319+i*12)],
        ]
        pipe(i%2?0x806f60:0x9b856e,20,path,15,12)
        for(const j of [-1,1])drum(nickel,x+j*34,112,282*s,6,15,-s*PI/4,6)
      })
      pipe(0x857567,39,[[110,-32,s*322],[219,-50,s*348],[271,-83,s*345],[304,-85,s*345]],16,18)
      drum(iron,303,-85,s*345,50,10,'x')
      ring(nickel,310,-85,s*345,39,3,'x')
      drum(shadow,309,-85,s*345,34,2,'x')
    })
  }

  function pulley(parent,x,y,z,r,width,ratio,finish=iron) {
    const hub=pivot(parent,x,y,z)
    cast(hub,({drum,ring,box})=>{
      const front=-width/2
      drum(shadow,0,0,0,r,width,'x',32)
      for(const side of [-1,1])drum(finish,side*width/2,0,0,r+2,3,'x',32)
      drum(black,front-2,0,0,r*.82,3,'x',32)
      ring(nickel,front-3,0,0,r*.88,1.6,'x',30)
      for(let i=0;i<6;i++){
        const a=i*PI/3
        box(finish,front-5,r*.51*cos(a),r*.51*sin(a),5,r*.6,r*.15,a)
        drum(silver,front-9,r*.31*cos(a),r*.31*sin(a),r*.045,4,'x',6)
      }
      drum(finish,front-7,0,0,r*.27,10,'x')
      drum(nickel,front-14,0,0,r*.14,7,'x',6)
    })
    moving.push(theta=>{hub.rotation.x=theta*ratio})
  }
  const damper=assembly('Crank damper and accessory drive',[-.52,-.11,0])
  pulley(damper,-410,0,0,83,32,1)
  pulley(damper,-366,0,0,89,22,1)
  const accessories=assembly('Alternator, water pump and AC compressor',[-.36,-.16,0])
  cast(accessories,({drum,ring,box,pipe})=>{
    for(const [y,z,r] of [[69,-245,71],[153,8,61],[-35,238,71]]){
      drum(iron,-270,y,z,r,130,'x',24)
      drum(nickel,-333,y,z,r+2,12,'x')
      drum(black,-345,y,z,22,18,'x')
      ring(silver,-340,y,z,r-5,3,'x')
      for(let j=0;j<16;j++){
        const a=j*TAU/16
        box(alloy,-270,y+r*cos(a),z+r*sin(a),125,5,6,a)
        drum(j%2?dark:copper,-340,y+(r-16)*cos(a),z+(r-16)*sin(a),5,4,'x',10)
      }
    }
    pipe(black,19,[[-298,164,47],[-305,170,104],[-338,173,151],[-341,188,217]])
    pipe(iron,7,[[-235,-85,263],[-240,-110,269],[-282,-124,287],[-327,-120,285]])
  })
  pulley(accessories,-366,69,-245,31,22,89/31)
  pulley(accessories,-366,153,8,58,22,89/58)
  pulley(accessories,-366,-35,238,61,22,89/61)
  cast(assembly('Accessory serpentine belt',[-.59,-.08,0]),({belt})=>{
    belt(black,-366,23,[[0,0,89],[69,-245,31],[153,8,58],[-35,238,61]])
  },true)

  const drive=blower('Supercharger pulley and nose drive',[-.51,.26,-.04])
  const ratio=83/37
  pulley(drive,-410,rotorY,-45,37,32,ratio)
  cast(drive,({drum,ring,box})=>{
    drum(black,-270,rotorY,-45,34,233,'x')
    drum(dark,-377,rotorY,-45,39,17,'x')
    ring(alloy,-388,rotorY,-45,31,3,'x')
    for(let j=0;j<8;j++){
      const a=TAU*j/8
      box(dark,-268,rotorY+34*cos(a),-45+34*sin(a),198,8,6,a)
    }
    drum(nickel,-390,rotorY,-45,17,12,'x')
  },true)
  cast(blower('Dedicated supercharger belt',[-.68,.12,0]),({belt})=>{
    belt(shadow,-410,32,[[0,0,83],[rotorY,-45,37]],6)
  },true)
  for(const s of [-1,1]){
    const shaft=pivot(blower((s<0?'Drive':'Driven')+' four-lobe TVS rotor',[0,.41,s*.24]),0,rotorY,s*45)
    cast(shaft,({stamp,drum,box,ring})=>{
      stamp(rotor(s),s<0?0x94a9b1:0x6f838d)
      drum(iron,0,0,0,17,357,'x')
      for(const t of [-1,1]){
        drum(iron,t*150,0,0,29,12,'x')
        ring(nickel,t*157,0,0,23,3,'x')
      }
      drum(alloy,-166,0,0,41,13,'x',32)
      drum(dark,-173,0,0,25,4,'x')
      drum(silver,-177,0,0,13,6,'x',6)
      for(let i=0;i<24;i++){
        const a=(i+(s>0?.5:0))*TAU/24
        box(nickel,-166,43*cos(a),43*sin(a),13,7,5,a)
      }
    })
    moving.push(theta=>{shaft.rotation.x=-s*theta*ratio+(s>0?PI/4:0)})
  }

  const casework=blower('Eaton R2650 rotor housing',[0,.29,0],true)
  cast(casework,({drum,box,plate})=>{
    for(const s of [-1,1]){
      drum(black,0,rotorY,s*45,61,365,'x',32)
      for(let x=-168;x<=168;x+=42)drum(dark,x,rotorY,s*45,65,6,'x',24)
      box(dark,0,rotorY+3,s*106,346,15,11)
      for(const x of [-185,185]){
        drum(iron,x,rotorY,s*45,56,10,'x')
        drum(shadow,x,rotorY,s*45,38,13,'x')
        for(let j=0;j<6;j++)drum(silver,x-6,rotorY+47*cos(j*PI/3),s*45+47*sin(j*PI/3),4,7,'x',6)
      }
    }
    plate(black,0,373,0,403,24,244,19)
  },true)

  const cooler=blower('Liquid-cooled charge air cooler',[0,.6,0])
  cast(cooler,({box,drum,plate})=>{
    plate(iron,0,389,0,390,12,237,19)
    for(let j=-24;j<=24;j++)box(nickel,j*7,409,0,3,32,190)
    for(const s of [-1,1]){
      box(alloy,0,410,s*96,362,36,21)
      drum(iron,-199,409,s*96,13,42,'x')
      drum(nickel,-223,409,s*96,15,13,'x')
    }
  })
  const lid=blower('Intercooler lid and build plaque',[0,.77,0],true)
  cast(lid,({plate,box,drum,pipe})=>{
    plate(shadow,0,386,0,427,8,262,18)
    // Cast lid has ribs over both shoulders and a recessed black longitudinal plaque.
    plate(alloy,0,409,0,410,46,246,23)
    plate(nickel,0,437,0,385,16,231,24)
    plate(alloy,0,448,0,353,11,187,24)
    for(const s of [-1,1]){
      for(let j=-3;j<=3;j++){
        const x=j*56
        drum(alloy,x,417,118*s,11,52)
        drum(iron,x,442,118*s,8,4)
        drum(silver,x,447,118*s,6,7,0,6)
        pipe(nickel,4,[[x,416,123*s],[x,441,110*s],[x,453,89*s],[x,455,70*s]],9)
      }
      for(let j=0;j<4;j++)box(nickel,s*(132+j*11),455,0,6,8,134)
    }
    plate(silver,0,456,0,228,6,151,9)
    plate(shadow,0,460,0,219,4,143,8)
    for(let j=-4;j<=4;j++){
      const length=143-9*Math.abs(j)
      box(red,-96+length/2,463,j*14,length,2,6)
      box(0xf06028,-84,464,j*14,23,2,6)
    }
    plate(iron,79,463,0,39,3,117,3)
    for(let j=-3;j<=3;j++)box(nickel,79,465,j*14,19,2,5)
  },true)
  const inlet=blower('92 mm throttle body and inlet elbow',[-.32,.43,.31])
  cast(inlet,({drum,ring,pipe,box})=>{
    pipe(black,52,[[-153,303,55],[-217,307,65],[-229,355,114],[-257,389,175],[-283,390,190]],24,24)
    drum(alloy,-290,390,190,55,57,'x',32)
    drum(iron,-311,390,190,47,17,'x',32)
    ring(nickel,-320,390,190,50,4,'x',32)
    drum(bronze,-320,390,190,45,2,'x',32)
    drum(iron,-322,390,190,4,96,'z')
    box(black,-285,391,252,51,55,35)
    box(dark,-280,391,276,29,23,20)
  })
  for(const s of [-1,1]){
    const intake=blower((s<0?'Right':'Left')+' intake runners and fuel rail',[0,.26,.22*s])
    cast(intake,({pipe,drum,box})=>{
      for(const pin of pins){
        const x=pin+s*13
        pipe(iron,22,[[x,398,s*108],[x,374,s*142],[x,310,s*147],[x,264,s*130]],13,12)
        drum(black,x,312,s*163,10,58,-s*PI/6)
        drum(nickel,x,339,s*147,7,16)
        box(black,x,327,s*170,16,16,27)
      }
      pipe(black,5,[[189,351,s*162],[102,361,s*173],[18,351,s*172],
        [-66,365,s*179],[-174,362,s*177],[-216,331,s*187]])
      for(const x of [-160,-58,52,163])box(dark,x,357,173*s,12,15,19)
      drum(nickel,s*13,347,s*151,10,435,'x')
      for(let j=-2;j<=2;j++)box(iron,j*94,346,s*151,11,27,26)
      pipe(black,6,[[217,347,s*151],[242,337,s*144],[257,246,s*122],[240,176,s*90]],16)
    })
  }

  // Slow the demonstration to one crank revolution per second. Every pose
  // is analytic, independent of frame rate and of the preceding seek.
  function animate(seconds,spread=0) {
    const theta=seconds*TAU
    for(const move of moving)move(theta,spread)
  }
  animate(0)
  return animate
}
