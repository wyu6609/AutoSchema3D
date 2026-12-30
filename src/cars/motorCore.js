import * as T from 'three'

const {PI,sin,cos,sqrt,atan2,hypot}=Math, TAU=2*PI
const iron=0x525b65, steel=0xaeb7bf, silver=0xdadfe3, cast=0x8a959f
const deep=0x12171d, trim=0x262c34, rubber=0x393d44, copper=0xc77d3f
const orange=0xff671b, blue=0x3690ba, red=0xc82b29, brass=0xd8ae63
const sides=[-1,1]

export function joint(group,x=0,y=0,z=0,angle=0){
  const node=new T.Group()
  node.position.set(x,y,z)
  node.rotation.z=angle
  group.add(node)
  return node
}

// Batch metal, paint and fasteners by rigid pivot. Most parts cost a single
// draw. Primitive templates and transform scratch space are local to assembly.
export function tooling(low) {
  const metal=new T.MeshStandardMaterial({vertexColors:true,metalness:.53,roughness:.38})
  const coat=new T.MeshStandardMaterial({vertexColors:true,metalness:.22,roughness:.44})
  const cube=new T.BoxGeometry(), cylinders=new Map()
  const matrix=new T.Matrix4(), normal=new T.Matrix3(), v=new T.Vector3(), tint=new T.Color()
  const count=low?16:28
  let winding
  return function surface(group, make, polymer=false){
    const p=[],n=[],rgb=[],faces=[]
    function add(c,g,x=0,y=0,z=0,w=1,h=1,d=1,rotation=0){
      if(rotation==='z')matrix.makeRotationX(PI/2)
      else if(rotation==='x')matrix.makeRotationZ(-PI/2)
      else matrix.makeRotationZ(rotation)
      matrix.scale(v.set(w,h,d)).setPosition(x,y,z)
      normal.getNormalMatrix(matrix)
      const offset=p.length/3, a=g.attributes
      tint.setHex(c)
      for(let i=0;i<a.position.count;i++){
        v.fromBufferAttribute(a.position,i).applyMatrix4(matrix)
        p.push(v.x,v.y,v.z)
        v.fromBufferAttribute(a.normal,i).applyNormalMatrix(normal)
        n.push(v.x,v.y,v.z)
        rgb.push(tint.r,tint.g,tint.b)
      }
      if(g.index)for(const j of g.index.array)faces.push(offset+j)
      else for(let j=0;j<a.position.count;j++)faces.push(offset+j)
    }
    function box(c,x,y,z,w,h,d,a=0){
      add(c,cube,x,y,z,w,h,d,a)
    }
    function disk(c,x,y,z,r,h,axis='z',segments=count){
      if(!cylinders.has(segments))cylinders.set(segments,new T.CylinderGeometry(1,1,1,segments))
      add(c,cylinders.get(segments),x,y,z,r,h,r,axis)
    }
    function sleeve(c,x,y,z,r,inside,h,axis='z'){
      const f=h/2
      const outline=[[r,-f],[r,f],[inside,f],[inside,-f],[r,-f]].map(([u,v])=>new T.Vector2(u,v))
      add(c,new T.LatheGeometry(outline,count),x,y,z,1,1,1,axis)
    }
    function tube(c,r,points){
      const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)))
      add(c,new T.TubeGeometry(curve,points.length*(low?2:4),r,low?6:10))
    }
    function beam(c,z,u,v,w,d){
      const dx=v[0]-u[0],dy=v[1]-u[1]
      box(c,(u[0]+v[0])/2,(u[1]+v[1])/2,z,hypot(dx,dy),w,d,atan2(dy,dx))
    }
    function circle(c,x,y,z,r,w,h,d,num,phase=0){
      for(let i=0;i<num;i++){
        const a=phase+TAU*i/num
        box(c,x+r*cos(a),y+r*sin(a),z,w,h,d,a)
      }
    }
    function gear(c,z,r,teeth,width=13,phase=0){
      const pitch=TAU*r/teeth
      disk(c,0,0,z,r-2,width)
      circle(c,0,0,z,r,5,pitch*.44,width,teeth,phase)
      disk(iron,0,0,z+width/2,r*.75,2)
      circle(c,0,0,z+width/2+1,r*.48,r*.55,r*.12,3,6)
      disk(silver,0,0,z,r*.27,width+6)
    }
    // Both springs use the same template. The seat stays fixed in the
    // cylinder head while the retainer follows the valve through 10 mm.
    const springs=[]
    function spring(z){
      if(low){
        for(let i=0;i<5;i++)disk(brass,0,25+5*i,z,7,2,0,10)
        return
      }
      if(!winding){
        const path=Array.from({length:61},(_,i)=>{
          const a=TAU*i/12
          return new T.Vector3(6.8*cos(a),19+24*i/60,6.8*sin(a))
        })
        winding=new T.TubeGeometry(new T.CatmullRomCurve3(path),70,.92,5,false)
      }
      const start=p.length
      add(brass,winding,0,0,z)
      springs.push([start,p.length])
      disk(steel,0,44,z,8.5,1.5,0,16)
    }
    make({box,disk,sleeve,tube,beam,circle,gear,spring})
    const geometry=new T.BufferGeometry()
    geometry.setAttribute('position',new T.Float32BufferAttribute(p,3))
    geometry.setAttribute('normal',new T.Float32BufferAttribute(n,3))
    geometry.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
    geometry.setIndex(faces)
    if(springs.length){
      const compression=new Float32Array(p.length)
      for(const [start,end] of springs)for(let i=start+1;i<end;i+=3)
        compression[i]=10*Math.min(1,Math.max(0,(43-p[i])/24))
      geometry.morphTargetsRelative=true
      geometry.morphAttributes.position=[new T.BufferAttribute(compression,3)]
    }
    const mesh=new T.Mesh(geometry,polymer?coat:metal)
    group.add(mesh)
    return mesh
  }
}

// Four-stroke slider-crank, cam and valve rig shared by both engine families.
// Work in millimetres with the crank along local +Z. The caller sets the bay
// transform, cylinder numbering, firing sequence and intake/exhaust layout.
export function combustionCore({
  surface,unit,intake,moving,block,crank,bore,throwR,rodLength,deck,crankEnd,
  centers,firing,stride,inline,halfAngle=PI/6,byBank=false,oddLeft=false,hotV=false,frontExhaust=false,atkinson=false,
  diesel=false,dualInjection=false,portOnly=false,accent=rubber,banksNamed=['Rear','Front'],linkage,valvetrain
}){
  surface(block,({box,disk})=>{
    box(cast,0,-69,0,198,24,2*crankEnd+24)
    for(const s of sides){
      box(iron,s*94,-9,0,14,111,2*crankEnd)
      box(steel,0,-5,s*crankEnd,192,139,15)
      for(let j=-2;j<=2;j++){
        box(cast,s*103,-12,j*crankEnd*.44,15,101,9)
        disk(silver,s*114,-34,j*crankEnd*.44,8,10,'x',6)
      }
    }
  })
  const pan=unit('Baffled oil pan and drain plug',[0,-.32,0],true)
  surface(pan,({box,disk})=>{
    box(iron,0,-88,0,207,16,2*crankEnd+36)
    box(trim,0,-109,0,184,30,2*crankEnd)
    box(rubber,0,-143,-45,172,42,2*crankEnd-104)
    for(let i=-3;i<=3;i++)box(trim,i*22,-166,-45,6,6,2*crankEnd-124)
    for(const s of sides)for(let j=-4;j<=4;j++)disk(silver,s*96,-98,j*crankEnd*.23,5,6,0,6)
    disk(steel,88,-149,-95,9,6,'x',6)
  })
  const banks=inline?[0]:[1,-1]
  const journals=[]
  for(const side of banks){
    // Bank numbering and connecting rod stagger depend on the engine family.
    // Keep the physical bank angle independent of the firing order.
    const firstSide=oddLeft?-side:side
    const lean=-side*halfAngle, shift=-firstSide*12.5
    const bank=side===0?'Inline':side>0?banksNamed[0]:banksNamed[1]
    const head=(name,outward,up,housing=false)=>joint(
      unit(bank+' '+name,[side*outward,up,0],housing),0,0,0,lean)
    const row=centers.map((z,j)=>{
      const number=inline?j+1:byBank?j+1+(side<0?centers.length:0):2*j+(firstSide>0?1:2)
      const fire=firing.indexOf(number)*2*TAU/firing.length
      const pin={number,fire,z:z+shift,angle:lean-fire}
      journals.push(pin)
      return pin
    })
    const casting=joint(block,0,0,0,lean)
    surface(casting,({sleeve,box,disk})=>{
      for(const {z} of row){
        sleeve(cast,0,(deck+76)/2,z,bore/2+6,bore/2,deck-76,0)
        sleeve(silver,0,deck-5,z,bore/2+8,bore/2,10,0)
        for(const s of sides){
          box(iron,s*(bore/2+4),145,z,10,138,69)
          disk(steel,s*(bore/2+9),153,z-32,8,142,0,10)
        }
      }
    })
    const crown=head(valvetrain?.headName??(valvetrain&&!valvetrain.dual?'SOHC cylinder head':'DOHC cylinder head'),.105,.2,true)
    surface(crown,({box,disk,sleeve})=>{
      box(cast,0,deck+36,0,151,45,2*crankEnd+11)
      box(iron,0,deck+61,0,171,8,2*crankEnd+16)
      for(const {z} of row){
        sleeve(steel,0,deck+6,z,bore/2+6,bore/2-2,14,0)
        for(const s of sides){
          box(steel,s*77,deck+31,z,13,36,80)
          disk(steel,s*69,deck+49,z+31,9,71,0,12)
          disk(iron,s*69,deck+87,z+31,6,8,0,6)
        }
      }
    })
    if(valvetrain?.covers)valvetrain.covers({surface,head,side,row,deck,crankEnd})
    else {
      const lid=head(diesel?'valve cover and injector harness':'valve cover and coil packs',.25,.39,true)
      surface(lid,({box,disk,tube})=>{
        const top=deck+124
        box(deep,0,top-36,0,181,9,2*crankEnd+24)
        box(trim,0,top-17,0,171,33,2*crankEnd+22)
        for(const s of sides){
          box(accent,s*47,top,0,57,19,2*crankEnd-1)
          for(const q of [-1,0,1])box(trim,s*47+q*14,top+11,0,6,6,2*crankEnd-36)
          for(let j=-2;j<=2;j++)disk(steel,s*80,top,j*crankEnd*.43,6,8,0,6)
        }
        tube(deep,5,[[28,top+15,-crankEnd],[28,top+16,0],[28,top+13,crankEnd]])
        for(const {z} of row){
          disk(rubber,0,top,z,15,19,0)
          box(deep,0,top+13,z,36,15,34)
          box(iron,20,top+16,z,16,11,20)
          box(red,22,top+22,z,8,3,13)
        }
        disk(deep,-53,top+21,-crankEnd+43,23,20,0)
        box(steel,-53,top+33,-crankEnd+43,29,6,7)
      },true)
      const plugs=head(diesel?'glow plugs and insulators':'spark plugs and insulators',.17,.32)
      surface(plugs,({disk})=>{
        for(const {z} of row){
          disk(silver,0,deck+23,z,5,29,0)
          disk(iron,0,deck+48,z,8,24,0,6)
          disk(0xf6f4dd,0,deck+72,z,6,24,0)
          disk(trim,0,deck+101,z,10,39,0)
        }
      })
    }
    for(const {number,fire,z,angle} of row){
      const lateral=inline?(number%2?1:-1):side
      const piston=unit('Cylinder '+number+' piston and rings',[.35*lateral,.27,.001*z])
      const slider=joint(piston,0,0,z,lean)
      surface(slider,({disk,box})=>{
        disk(steel,0,8,0,bore/2-.6,41,0)
        disk(silver,0,28,0,bore/2-.55,4,0)
        for(const y of [12,18,23])disk(iron,0,y,0,bore/2-.25,2,0)
        disk(iron,0,0,0,11,bore+1)
        disk(silver,0,0,0,8,bore+2)
        for(const s of sides)box(rubber,s*(bore/2-1),0,0,2,18,19)
      })
      const rod=unit('Cylinder '+number+' connecting rod',[.21*lateral,.12,.001*z])
      const link=joint(rod,0,0,z)
      const rocker=linkage?.build({number,unit,surface,z})
      surface(link,({disk,box,sleeve})=>{
        sleeve(steel,0,0,0,29,21,18)
        box(iron,0,rodLength/2,0,21,rodLength-27,6)
        for(const s of sides){
          box(steel,s*9,rodLength/2,0,5,rodLength-24,14)
          disk(iron,s*23,-6,0,4,37,0,9)
          disk(silver,s*23,-24,0,6,8,0,6)
        }
        sleeve(cast,0,rodLength,0,16,11,19)
      })
      const gas=new T.Mesh(new T.CylinderGeometry(bore/2-2,bore/2-2,1,16),
        new T.MeshBasicMaterial({transparent:true,opacity:.5,depthWrite:false}))
      gas.name='Cylinder '+number+' charge'
      piston.add(gas)
      gas.rotation.z=lean
      moving.push(({theta,spread,running,seconds})=>{
        const a=theta+angle
        let dx=-throwR*sin(a), dy=throwR*cos(a)
        if(rocker)({x:dx,y:dy}=rocker(dx,dy,seconds))
        const cross=rocker?dx:throwR*sin(a-lean)
        const reach=(rocker?dy:throwR*cos(a-lean))+sqrt(rodLength**2-cross**2)
        const x=-sin(lean)*reach, y=cos(lean)*reach
        slider.position.set(x,y,z)
        link.position.set(dx,dy,z)
        link.rotation.z=atan2(dx-x,y-dy)
        const h=deck+11-reach-30
        const t=((theta-fire)%(2*TAU)+2*TAU)%(2*TAU)
        gas.position.set(x-sin(lean)*(30+h/2),y+cos(lean)*(30+h/2),z)
        gas.scale.y=h
        gas.material.color.setHex(t<.3?0xffed7b:t<PI?0xff751e:t<TAU?0x977462:0x289ee7)
        gas.material.opacity=(t<PI?.69:.29)*Math.max(0,1-5*spread)
        gas.visible=running && spread<.2
      })
    }

    if(valvetrain?.bank)valvetrain.bank({surface,head,row,deck,side,crankEnd,moving})
    // Cam lobes run at half crank speed. The Atkinson intake stays open
    // into the compression stroke. Each bucket carries two poppets.
    else for(const s of sides){
      const isIntake=inline?(frontExhaust?s>0:s<0):s===(hotV?side:-side)
      const type=isIntake?'intake':'exhaust'
      const cam=joint(head(type+' camshaft and '+(valvetrain?.phasers?.[type]??'phaser'),.18,.34),s*33,deck+81,0)
      surface(cam,({disk,gear})=>{
        disk(steel,0,0,-10,10,crankEnd*2+28)
        if(valvetrain?.sprocket)valvetrain.sprocket({disk,gear,crankEnd,isIntake,side})
        else gear(brass,-crankEnd-23,31,25)
        for(const {z,fire,number} of row){
          const late=atkinson&&isIntake
          const center=fire+PI*(isIntake?(late?2.63:2.5):1.5)
          const lobe=PI-center/2
          const valves=joint(head(type+' valve train, cylinder '+number,.13,.25),s*19,deck+11,z)
          const train=surface(valves,({disk,box,spring})=>{
            for(const dz of [-16,16]){
              disk(steel,0,0,dz,13,4,0)
              disk(silver,0,23,dz,3,46,0,8)
              spring(dz)
              disk(iron,0,47,dz,10,6,0)
              box(cast,7*s,54,dz,29,8,11)
            }
          })
          for(const dz of [-16,16]){
            disk(iron,0,0,z+dz,12,10)
            disk(steel,-sin(lobe)*11,cos(lobe)*11,z+dz,9,10)
          }
          disk(silver,0,0,z+33,14,13)
          moving.push(({theta})=>{
            const phase=((theta-center+5*TAU)%(2*TAU)+2*TAU)%(2*TAU)-TAU
            const lift=Math.abs(phase)/(late?1.98:1.63)
            const stroke=lift<1?cos(lift*PI/2)**2:0
            valves.position.y=deck+11-10*stroke
            if(train.morphTargetInfluences)train.morphTargetInfluences[0]=stroke
          })
        }
      })
      moving.push(({theta})=>{ cam.rotation.z=theta/2 })
    }
    const inlet=inline?(frontExhaust?1:-1):hotV?side:-side
    const rail=joint(intake(bank+(portOnly?' port injection rail':dualInjection?' port and direct injectors':' direct injection rail'),
      [.2*inlet,.32,-.11]),0,0,0,lean)
    if(valvetrain?.injection)valvetrain.injection({surface,rail,deck,crankEnd,inlet,row})
    else surface(rail,({disk,tube,box})=>{
      if(!portOnly)disk(steel,76*inlet,deck+75,0,9,crankEnd*2)
      if(dualInjection||portOnly)disk(iron,102*inlet,deck+48,0,10,crankEnd*2)
      for(const {z} of row){
        if(!portOnly){
          tube(brass,5,[[76*inlet,deck+75,z],[55*inlet,deck+52,z],[17*inlet,deck+14,z]])
          box(cast,73*inlet,deck+69,z,14,28,16,inlet*-.69)
          box(blue,65*inlet,deck+76,z,17,13,16)
        }
        if(dualInjection||portOnly){
          disk(steel,102*inlet,deck+33,z,7,31,0,10)
          box(rubber,102*inlet,deck+42,z,17,19,20)
          box(copper,112*inlet,deck+42,z,7,12,12)
        }
      }
    })
  }
  surface(crank,({disk,box})=>{
    for(const {angle,z} of journals){
      const x=-throwR*sin(angle), y=throwR*cos(angle)
      disk(silver,x,y,z,21,24)
      for(const s of sides){
        box(iron,x*.3,y*.3,z+s*11,43,81,4,angle)
        disk(cast,-x*.62,-y*.62,z+s*11,31,4)
      }
    }
    for(let j=0;j<=centers.length;j++){
      const z=stride*(j-centers.length/2)
      disk(steel,0,0,z,26,stride-(inline?25:50))
      disk(iron,0,0,z,30,14)
    }
    disk(silver,0,0,-crankEnd-25,18,78)
    disk(cast,0,0,crankEnd+8,44,14)
  })
  moving.push(({theta})=>{crank.rotation.z=theta})
  if(valvetrain)valvetrain.drive({unit,surface,deck,halfAngle,crankEnd,moving})
  else surface(unit('Primary timing chains and tensioners',[-.07,.04,-.22]),({beam,disk})=>{
    const f=-crankEnd-23
    const dx=(sin(halfAngle)-.5)*(deck+81), dy=(cos(halfAngle)-sqrt(.75))*(deck+81)
    for(const s of sides){
      const u=inline?33:179+dx,v=inline?deck+81:244+dy
      beam(iron,f,[s*20,0],[s*(u+30),v],8,12)
      beam(brass,f,[s*25,0],[s*(u+35),v],3,14)
      if(!inline)beam(iron,f,[s*9,0],[s*(95+dx),278+dy],8,12)
      disk(iron,s*18,123,f,21,19)
      disk(silver,s*18,123,f-11,9,5)
    }
    if(inline)beam(iron,f,[-33,deck+112],[33,deck+112],7,12)
    else for(const s of sides)beam(iron,f,[s*(98+dx),307+dy],[s*(203+dx),276+dy],8,12)
  })
  const front=unit(valvetrain&&!valvetrain.chain?'Front timing belt covers and oil seal':'Front chain case and oil seal',[0,.1,-.35],true)
  surface(front,({box,disk})=>{
    const f=-crankEnd-39
    box(cast,0,21,f,154,161,12)
    for(const s of sides){
      const a=inline?0:-s*halfAngle
      if(!inline||s===1)box(cast,-sin(a)*176,cos(a)*176,f,164,322,13,a)
      for(let i=1;i<6;i++){
        const x=-sin(a)*i*55+s*cos(a)*69, y=cos(a)*i*55+s*sin(a)*69
        disk(silver,x,y,f-9,6,6,'z',6)
      }
      if(inline)box(steel,s*40,174,f-10,9,304,9)
    }
    disk(trim,0,0,f-7,35,7)
  })
  surface(crank,({disk,circle,gear})=>{
    if(valvetrain?.crank)valvetrain.crank({gear,crankEnd})
    else if(valvetrain)gear(steel,-crankEnd-23,30,24,18)
    else gear(steel,-crankEnd-23,16,13)
    disk(rubber,0,0,-crankEnd-58,62,23)
    disk(iron,0,0,-crankEnd-71,54,6)
    circle(cast,0,0,-crankEnd-74,33,38,13,6,6)
    disk(silver,0,0,-crankEnd-78,13,9,'z',6)
  })
  return journals
}
