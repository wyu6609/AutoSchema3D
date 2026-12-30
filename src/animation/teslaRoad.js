import * as T from 'three'
import {decodeTraffic,loadTraffic} from './teslaTraffic.js'

// Integrate four seconds of deceleration analytically. Absolute time makes
// reverse scrubs, dropped frames and chapter jumps match the cabin display.
export function teslaDrive(seconds){
  const t=T.MathUtils.clamp(seconds,-6.3,12)
  function travel(start){
    const u=T.MathUtils.clamp((t-start)/4,0,1)
    return 16*t-32*u**3*(1-u/2)-8*Math.max(0,t-start-4)
  }
  const distance=travel(6)
  return {speed:16-8*T.MathUtils.smoothstep(t,6,10),distance,
    // The following car reacts one second after the host slows down.
    following:21+distance-travel(7),
    gap:20+travel(5)-distance,adjacent:[7+distance-18.3*t,-12+distance-13.6*t,-45+distance-15.2*t],braking:t>=5&&t<9}
}

// The chassis stays at the origin. The road, landscaping and other cars
// share one gently curving centre line, with positive Z on the driver's left.
const curve='float bend(float x){return x*x/480.;}'
const haze='vec3 air(vec3 c,float r){return mix(c,vec3(.76,.84,.87),.94*smoothstep(16.,136.,r));}'
const output=`
  #include <colorspace_fragment>
`

// One vertex-colour batch for all roadside geometry and one per moving car.
// Baked directional shading keeps their draw cost independent of studio lights.
function batch(){
  const positions=[],colors=[],indices=[]
  const tint=new T.Color()
  function face(color,light,a,b,c,d){
    tint.setHex(color).multiplyScalar(light)
    // Reserve red outside the normal colour range for the rear LED strips.
    if(color===0xff0000)tint.setRGB(2,0,0)
    const i=positions.length/3
    for(const p of d?[a,b,c,d]:[a,b,c]){
      positions.push(...p)
      colors.push(tint.r,tint.g,tint.b)
    }
    indices.push(i,i+1,i+2)
    if(d)indices.push(i,i+2,i+3)
  }
  function box(color,x,y,z,w,h,l){
    const a=x-w/2,b=x+w/2,c=y-h/2,d=y+h/2,e=z-l/2,f=z+l/2
    face(color,.81,[b,c,e],[b,c,f],[b,d,f],[b,d,e])
    face(color,.6,[a,c,e],[a,c,f],[a,d,f],[a,d,e])
    face(color,.66,[a,c,e],[a,d,e],[b,d,e],[b,c,e])
    face(color,.94,[a,c,f],[a,d,f],[b,d,f],[b,c,f])
    face(color,1.08,[a,d,e],[a,d,f],[b,d,f],[b,d,e])
  }
  function rings(color,x,y,z,r,h,top=0,n=7){
    const point=(i,height,radius)=>{
      const a=2*Math.PI*i/n
      return [x+radius*Math.cos(a),height,z+radius*Math.sin(a)]
    }
    for(let i=0;i<n;i++){
      const light=.84+.19*Math.cos(i*2*Math.PI/n-1)
      face(color,light,point(i,y,r),point(i+1,y,r),point(i+1,y+h,top),point(i,y+h,top))
    }
  }
  function mesh(uniforms,transform){
    const geometry=new T.BufferGeometry()
    geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3))
    geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3))
    geometry.setIndex(indices)
    const material=new T.ShaderMaterial({
      side:T.DoubleSide,vertexColors:true,uniforms,
      vertexShader:`
        varying vec3 tint;
        uniform float travel,brake;
        uniform vec3 axles;
        ${curve}
        ${haze}
        void main(){
          vec3 p=position;
          ${transform}
          vec4 eye=modelViewMatrix*vec4(p,1.);
          vec3 paint=color.b>1.5 ? vec3(.021,.033,.047) : color;
          if(paint.r>1.5)paint=mix(vec3(.35,.006,.012),vec3(1.,.115,.045),brake);
          tint=air(paint,length(eye.xyz));
          gl_Position=projectionMatrix*eye;
        }`,
      fragmentShader:`
        varying vec3 tint;
        void main(){
          gl_FragColor=vec4(tint,1.);
          ${output}
        }`
    })
    const mesh=new T.Mesh(geometry,material)
    mesh.frustumCulled=false
    return mesh
  }
  return {box,rings,face,mesh}
}

function horizon(segments=64){
  const sky=new T.SphereGeometry(152,segments,segments/2)
  const tint=new T.Color(),colors=[],v=sky.attributes.position
  const blue=new T.Color(0x75afe0),sun=new T.Color(0xfff7da)
  for(let i=0;i<v.count;i++){
    const height=v.getY(i)/152
    tint.setHex(0xe2edf0).lerp(blue,T.MathUtils.smoothstep(height,-.07,.61))
    const glow=Math.pow(Math.max(0,(-.79*v.getX(i)+.33*v.getY(i)+.51*v.getZ(i))/152),18)
    tint.lerp(sun,glow*.7)
    colors.push(tint.r,tint.g,tint.b)
  }
  sky.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  return new T.Mesh(sky,new T.MeshBasicMaterial({vertexColors:true,side:T.BackSide,toneMapped:false}))
}

function landscape(){
  const {face,mesh}=batch()
  for(const [r,base,color,seed] of [[117,16,0x6991a5,3],[89,9,0x6b8e85,6],[64,5,0x889568,2]]){
    const peak=i=>{
      const a=i*Math.PI/80
      const pass=T.MathUtils.smoothstep(Math.abs(a-Math.PI+.14),.04,.83)
      const y=base*(1+.29*Math.sin(4*a+seed)+.17*Math.sin(11*a-seed)+.05*Math.cos(27*a))
        *(r<80?pass:r<100?.44+.56*pass:1)
      return [r*Math.cos(a),y,r*Math.sin(a)]
    }
    for(let i=0;i<160;i++){
      const a=peak(i),b=peak(i+1)
      face(color,.86+.08*Math.sin(i*.6),[a[0],-.1,a[2]],a,b,[b[0],-.1,b[2]])
    }
  }
  return mesh({},'')
}

function roadside(travel){
  const {box,rings,face,mesh}=batch()
  // The parked view needs only the stretch up to the first hills in each
  // direction. The film also needs the road travelled during the sequence.
  const parked=!travel
  const start=parked?65:130,end=parked?-68:-309
  let seed=73
  const rand=()=>((seed=seed*16807%2147483647)/2147483647)
  function palm(x,z,h){
    rings(0x8d7960,x,0,z,.25,h,.14)
    for(let k=0;k<12;k++){
      const a=k*2.4,s=Math.sin(a),c=Math.cos(a),r=1.8+rand()*1.4
      const at=(t,y,w)=>[x+r*t*c-w*s,h+y,z+r*t*s+w*c]
      const y=.1+rand()*1.55
      const color=k%2?0x447657:0x638653
      const crown=at(.48,y,0),left=at(.47,y-.21,.4),right=at(.47,y-.21,-.4)
      face(color,.96,at(0,0,0),left,crown)
      face(color,.76,at(0,0,0),right,crown)
      face(color,.9,left,crown,at(1,y-1.56,0))
      face(color,.7,right,crown,at(1,y-1.56,0))
    }
  }
  for(let x=start;x>end;x-=5){
    for(const side of [-1,1]){
      const z=side*(9.4+6*rand()),h=2+rand()*4
      if(rand()<.42){
        rings(0x416a52,x,0,z,.56,h*.6,.81)
        rings(0x537d58,x,h*.6,z,.81,h*.55)
      }else{
        rings(0x746452,x,0,z,.22,h*.65,.15)
        rings(0x64855c,x,h*.38,z,.7,h*.35,1.8)
        rings(0x7b9b62,x,h*.73,z,1.8,h*.33)
      }
      const leafy=rand()<.6?0x7b9358:0xa7ac71
      const bush=.5+rand()*.4
      rings(leafy,x,0,side*7.8,1.5,bush,.62)
      rings(leafy,x,bush,side*7.8,.62,.19)
    }
  }
  for(let x=start;x>end;x-=25){
    palm(x,-8.8,6+3*rand())
    palm(x-6,-9.6,8+2*rand())
    // Tapered roadside lighting with a short cantilever over the shoulder.
    rings(0x747e82,x,0,6.8,.1,7,.056)
    box(0x69737a,x,7,5.85,.17,.105,2.03)
    box(0xd6d9cb,x,6.93,5.18,.22,.06,.66)
  }
  // Break up the skyline with recessed bands of glass and pale sunshades.
  for(let x=start+19;x>end+10;x-=47){
    const z=-23-rand()*6
    const floors=2+Math.floor(3*rand())
    for(let i=0;i<floors;i++){
      box(0x7193a3,x,1.6+3.2*i,z,23,3.2,11)
      box(0xe7dfce,x,3+3.2*i,z,23.8,.58,12)
      for(let j=-10;j<=10;j+=4)box(0xc5c6bd,x+j,1.6+3.2*i,z+5.6,.25,3.2,.27)
    }
  }
  for(let x=start+1;x>end+9;x-=3){
    box(0xa9a795,x,.19,6.25,3.03,.38,.33)
    box(0xb9b7a8,x,.076,-6.52,3.03,.15,.32)
  }
  if(parked){
    // A timber rail and flowering shrubs frame the near side window. They
    // share the same batch as the distant palms, lights and architecture.
    for(let x=54;x>=-60;x-=3){
      box(0x896f53,x,.5,-6.82,.17,1,.17)
      for(const y of [.42,.87])box(0xb69672,x-1.5,y,-6.76,3.02,.12,.085)
    }
    for(let x=25;x>=-40;x-=5){
      const color=rand()<.5?0xc16e72:0xe9ad66
      for(let i=0;i<6;i++){
        const u=x+rand()*1.3-.65,h=.86+rand()*.36
        rings(0x587a4c,u,.3,-7.36,.38,h-.3,.14,5)
        rings(color,u,h-.08,-7.36,.16,.16,0,5)
      }
    }
    return mesh({},'p.z+=bend(p.x);')
  }
  return mesh({travel},'p.x+=travel; p.z+=bend(p.x);')
}

// A single analytic road surface keeps the lane dashes, edge lines, shadows
// and blue path coplanar, even at grazing angles behind the windscreen.
function roadway(travel,traffic,following){
  const surface=new T.PlaneGeometry(320,320).rotateX(-Math.PI/2)
  return new T.Mesh(surface,new T.ShaderMaterial({
    uniforms:traffic?{travel,traffic,following}:{},
    defines:traffic?{DRIVING:1}:{},
    vertexShader:`
      varying vec3 point;
      varying vec3 eye;
      void main(){
        point=position;
        vec4 view=modelViewMatrix*vec4(position,1.);
        eye=view.xyz;
        gl_Position=projectionMatrix*view;
      }`,
    fragmentShader:`
      varying vec3 point;
      varying vec3 eye;
      #ifdef DRIVING
        uniform float travel;
        uniform vec4 traffic;
        uniform float following;
      #else
        const float travel=0.;
      #endif
      ${curve}
      ${haze}
      float line(float v,float width,float pixel){
        return 1.-smoothstep(width-pixel,width+pixel,abs(v));
      }
      float shadow(vec2 p,vec2 size){
        return 1.-smoothstep(.53,1.14,length(p/size));
      }
      void main(){
        float x=point.x,z=point.z-bend(x);
        float s=travel-x;
        float pixel=max(fwidth(z)*.55,.001);
        float wheelWear=abs(mod(z+1.82,3.64)-1.82)-.89;
        vec3 surface=vec3(.092,.109,.132)*(1.-.07*line(wheelWear,.28,.32+pixel));
        float verge=abs(z)-6.36;
        float shadeTrees=shadow(vec2(mod(s+2.9,5.)-2.5,verge-3.7),vec2(2.26,3.9));
        vec3 grass=vec3(.37,.416,.236)*(1.-shadeTrees*.27);
        surface=mix(surface,grass,smoothstep(-pixel,pixel,verge));
        float dash=line(mod(s,11.)-5.5,1.58,min(1.5,fwidth(s)*.6));
        #ifndef DRIVING
          // Separate the parking shoulder from the two through lanes.
          if(z<0.)dash=1.;
        #endif
        float track=line(abs(z)-1.82,.075,pixel)*dash;
        float border=line(abs(z)-5.43,.08,pixel);
        vec3 paint=z>4.?vec3(.96,.67,.15):vec3(.83,.85,.83);
        surface=mix(surface,paint,max(track,border)*(1.-smoothstep(38.,76.,-x)));
        float shade=.21*line(z-6.1,.18,.3);
        #ifdef DRIVING
        float width=.82;
        float path=smoothstep(2.,3.7,-x)*(1.-smoothstep(traffic.x-4.,traffic.x-3.35,-x));
        float ribbon=line(z,width,pixel);
        float edge=line(abs(z)-width,.045,pixel);
        surface=mix(surface,vec3(.016,.218,.765),ribbon*path*.88);
        surface=mix(surface,vec3(.24,.73,1.),edge*path);
        float pulse=smoothstep(.84,1.,fract((x+travel*.4)/6.));
        surface=mix(surface,vec3(.06,.49,1.),ribbon*path*pulse*.54);
        shade+=shadow(vec2(x,z),vec2(3.1,1.24));
        shade+=shadow(vec2(x+traffic.x,z),vec2(2.7,1.16));
        shade+=shadow(vec2(x-traffic.y,z-3.64),vec2(3.06,1.2));
        shade+=shadow(vec2(x-traffic.z,z+3.64),vec2(2.48,1.14));
        shade+=shadow(vec2(x-traffic.w,z+3.64),vec2(2.42,1.1));
        shade+=shadow(vec2(x-following,z),vec2(2.58,1.15));
        #else
        shade+=shadow(vec2(x,z+3.64),vec2(3.1,1.24));
        #endif
        surface*=1.-.75*shade;
        gl_FragColor=vec4(air(surface,length(eye)),1.);
        ${output}
      }`
  }))
}

function disposeRoad(group){
  for(const child of group.children){
    child.geometry.dispose()
    child.material.dispose()
  }
  group.removeFromParent()
  group.clear()
}

// Four static draws for the driver seat. No traffic pack, tracking, path
// overlay or frame clock. Keep the sky and hills centred on the viewer.
export function createParkedRoad(){
  const group=new T.Group()
  group.name='Parked road'
  const verge=roadside(),surface=roadway()
  verge.position.z=surface.position.z=3.64
  group.add(horizon(40),landscape(),verge,surface)
  return {group,dispose:()=>disposeRoad(group)}
}

// Lightweight fallback for a direct seek before the pack arrives, or
// an offline first visit. Keep the same orientation and brake uniform.
// Axle X coordinates and rolling radius in metres for each imported mesh.
const axleStations=[
  [-1.34049,1.58370,.35081],[-1.83987,1.34340,.36158],[-1.35058,1.45979,.32318],
  [-1.31977,1.13168,.29079],[-1.60367,1.26489,.33783],
]
function vehicle(color,brake,stations){
  const {box,face,mesh}=batch()
  const glass=0x243543,lower=0x283137
  const sections=[[-2.24,.8,.76],[-1.92,.92,.91],[-1.22,.95,.97],[1.56,.95,1.01],[2.17,.91,.96],[2.24,.82,.72]]
  for(let i=1;i<sections.length;i++){
    const [a,wa,ha]=sections[i-1],[b,wb,hb]=sections[i]
    face(color,1.11,[a,ha,-wa],[a,ha,wa],[b,hb,wb],[b,hb,-wb])
    for(const s of [-1,1]){
      face(color,s>0?.88:.61,[a,.31,s*wa],[a,ha,s*wa],[b,hb,s*wb],[b,.31,s*wb])
    }
  }
  const rear=[2.17,.96,.91],roof=[1.65,1.54,.75],top=[-.45,1.54,.74],nose=[-1.22,.97,.95]
  const at=([x,y,w],s)=>[x,y,s*w]
  face(glass,1,at(rear,-1),at(rear,1),at(roof,1),at(roof,-1))
  face(glass,1,at(nose,-1),at(nose,1),at(top,1),at(top,-1))
  face(color,1.17,at(top,-1),at(top,1),at(roof,1),at(roof,-1))
  box(color,1.59,1.55,0,.39,.066,1.57)
  for(const s of [-1,1]){
    face(glass,1.5,at(nose,s),at(top,s),at(roof,s),at(rear,s))
    face(color,.9,at(nose,s),at(top,s),[-.39,1.54,.75*s],[-1.13,.97,.955*s])
    face(color,.82,at(roof,s),[1.33,1.54,.754*s],[1.52,1,.955*s],at(rear,s))
    face(lower,1,[.28,1.54,.752*s],[.39,1.54,.752*s],[.37,.966,.963*s],[.25,.966,.963*s])
    box(color,-.87,1.02,1.015*s,.25,.12,.18)
    box(lower,0,.32,.941*s,2.18,.108,.047)
    for(const x of [.08,1.17])box(lower,x,.896,.95*s,.195,.033,.026)
    for(const x of [-1.46,1.45]){
      const p=(i,r,z)=>[x+r*Math.cos(i*Math.PI/7),.35+r*Math.sin(i*Math.PI/7),z*s]
      for(let i=0;i<14;i++){
        face(0x181e24,1,p(i,.35,.77),p(i+1,.35,.77),p(i+1,.35,.985),p(i,.35,.985))
        face(0x181e24,1,p(i,.35,.985),p(i+1,.35,.985),p(i+1,.234,.985),p(i,.234,.985))
        face(0x81909a,1,p(i,.234,.985),p(i+1,.234,.985),p(i,0,.985))
      }
    }
    box(0x9e151c,2.225,.85,.68*s,.07,.125,.41)
    box(0xff0000,2.258,.863,.675*s,.012,.084,.373)
    box(0xe7f5ff,-2.24,.7,.632*s,.046,.081,.33)
  }
  box(color,2.176,.565,0,.144,.59,1.724)
  box(lower,2.24,.426,0,.023,.027,1.68)
  box(0xa6b2ba,2.257,.787,0,.012,.038,.084)
  box(lower,2.181,.308,0,.15,.151,1.67)
  box(lower,2.234,.664,0,.04,.214,.493)
  box(0xf8f2de,2.26,.654,0,.02,.134,.328)
  box(0xff0000,2.239,.843,0,.035,.042,1.38)
  box(0xff0000,1.797,1.515,0,.025,.043,.64)
  box(color,-2.227,.53,0,.077,.455,1.55)
  // Spin the wheel spokes in the same draw as the body. Derive phase
  // from world distance, so playback rate and reverse seeks stay exact.
  return mesh({brake,travel:{value:0},axles:{value:new T.Vector3(...stations)}},`
    if(color.b>1.5){
      vec2 hub=vec2(p.x<0.?axles.x:axles.y,axles.z);
      float a=travel/axles.z;
      float c=cos(a), s=sin(a);
      p.xy=hub+mat2(c,s,-s,c)*(p.xy-hub);
    }`)
}

// Corner marks stay on the tracked vehicle, including through deceleration.
// The screen and the road use the same gap, curve, colour and brake clock.
function trackingFrame(){
  const positions=[]
  for(const side of [-1,1])for(const top of [-1,1]){
    const h=.9+top*.85,z=side*1.16
    const a=[2.32,h,z],b=[2.32,h-.37*top,z]
    const c=[2.32,h-.06*top,z-.065*side],d=[2.32,h-.37*top,z-.065*side]
    const e=[2.32,h,z-.48*side],f=[2.32,h-.06*top,z-.48*side]
    positions.push(...a,...b,...c,...b,...c,...d,...a,...e,...c,...e,...f,...c)
  }
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  const material=new T.MeshBasicMaterial({side:T.DoubleSide,toneMapped:false,transparent:true,depthWrite:false})
  const node=new T.Mesh(geometry,material)
  node.name='Lead vehicle estimate'
  return node
}

export function createTeslaRoad(invalidate,source=loadTraffic()){
  const group=new T.Group()
  group.name='Supervised driving scene'
  const travel={value:0},traffic={value:new T.Vector4()},brake={value:0}
  const following={value:0}
  const lanes=[0,3.64,-3.64,-3.64,0]
  const roles=['Lead hatchback','Passing pickup','Adjacent crossover','Distant van','Following car']
  const cars=[0x729099,0xefece3,0xb26c4e,0x495b75,0x828893].map((color,i)=>{
    const mesh=vehicle(color,i===0?brake:{value:0},axleStations[i])
    mesh.name=roles[i]
    return mesh
  })
  const track=trackingFrame()
  group.add(horizon(),landscape(),roadside(travel),roadway(travel,traffic,following),...cars,track)
  let disposed=false
  group.userData.trafficReady=false
  const ready=source.then(bytes=>{
    if(!bytes||disposed)return false
    let fleet
    try{fleet=decodeTraffic(bytes)}catch{return false}
    // Swap only geometry to preserve the exact time, transforms, tracking
    // and brake state even on a paused deep link or a backwards seek.
    fleet.forEach((geometry,i)=>{
      cars[i].geometry.dispose()
      cars[i].geometry=geometry
      cars[i].frustumCulled=true
    })
    group.userData.trafficReady=true
    invalidate?.()
    return true
  })
  function update(seconds){
    const state=teslaDrive(seconds)
    const {distance,gap,braking,adjacent}=state
    travel.value=distance
    brake.value=braking?1:0
    following.value=state.following
    const xs=[-gap,...adjacent,state.following]
    traffic.value.set(gap,...adjacent)
    cars.forEach((car,i)=>{
      const x=xs[i]
      car.position.set(x,0,x*x/480+lanes[i])
      car.rotation.y=-Math.atan(x/240)
      car.material.uniforms.travel.value=distance-x
    })
    track.position.copy(cars[0].position)
    track.quaternion.copy(cars[0].quaternion)
    track.material.color.setHex(braking?0xff7233:0x32eaff)
    track.material.opacity=T.MathUtils.smoothstep(seconds,-1.4,.6)-T.MathUtils.smoothstep(seconds,9.5,11)
    track.visible=track.material.opacity>0
  }
  update(0)
  return {group,update,ready,dispose(){
    disposed=true
    disposeRoad(group)
  }}
}
