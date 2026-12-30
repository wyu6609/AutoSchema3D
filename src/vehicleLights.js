import * as T from 'three'

// The exterior builders use the same chassis coordinates (-X forward, Y up).
// Resolve whole lamp assemblies first. Never brighten a shared material on
// the grille, side glass, head-up display, reflectors or centre stop light.
function housing(mesh) {
  if(mesh.isBatchedMesh){
    // Juniper's headlamp LEDs and the door LEDs share one draw call. The
    // position mask in the material below keeps the cabin out of the beam.
    const keys=mesh.userData.keys
    if(!keys||!mesh.material.emissive?.getHex())return
    if(keys.includes('frontLightbar'))return 'bar'
    if(keys.includes('headlightL'))return 'head'
    if(keys.includes('rearBar')||keys.includes('rearLightL'))return 'tail'
    return
  }
  const name=mesh.userData.key||mesh.name||mesh.parent.name||mesh.parent.parent?.name||''
  if(/^(?:rearLamp(?:Left|Right)|rearLight[LR]|rearBar|liftgate lamp|trunk lamp|liftgate combination lamp|trunk lid lamp garnish)|(?:tail ?(?:light|lamp)|rear (?:combination )?lamp)(?: return)?$/i.test(name))return 'tail'
  if(/daytime light bar|^frontLightbar|^Daytime running lamps|upper lamp return/i.test(name))return 'bar'
  if(/head(?:light|lamp)$|^lamp(?:Left|Right)$|^headlight[LR]$/i.test(name))return 'head'
}

// A few imported cars use a single photographic atlas for practically
// everything in each housing. Heights and lateral offsets (metres) below
// select the projector inside that lens, clear of fog and indicator lamps.
const projector={
  rav4:[.9,.693],juniper:[.625,.726],rs5:[.688,.64],rs3:[.647,.634],rs7r:[.687,.669],
  models:[.676,.671],modelx:[.715,.675],civic:[.703,.64],camry:[.695,.602],
  captiva:[.707,.664],fk8:[.691,.697],gryaris:[.715,.64],cx30:[.794,.587],
  sienna:[.914,.599],everest:[.946,.65],seal:[.705,.565],gt3rs:[.654,.708],
  supra:[.605,.555],u9:[.546,.682],zr1:[.543,.721],civictyper:[.666,.636],
  is350:[.666,.62],is500:[.666,.62],cybertruck:[.661,.513],model3:[.665,.646],
}

const beam=/projector|projection optic|(?:beam|lamp|faceted|stacked) reflector|LED (?:cups|low beam|reflector)|headlamp diffuser|lamp bowl/i
const signature=/light (?:guide|pipe|blade)|running (?:light|lamp)|LED|reflector brow|pearl-drl/i
const marker=/amber|side marker|side reflector|US reflector/i
const excluded=/reverse|turn signal|indicator|brake lens|rear reflector|red reflector|reflex lens|garnish backing|bulb carrier|signal element/i
function optic(mesh,side,center,id){
  const m=mesh.material
  if(!m.color||m.userData.bodyPaint||m.opacity===0||excluded.test(m.name))return
  const {r,g,b}=m.color
  const lit=m.emissive?.getHex()
  const red=r>.04&&r>5*g&&r>4*b
  if(side==='tail'){
    if(m.name==='indirectTail')return 'indirect'
    if(mesh.isBatchedMesh||m.userData.runningIntensity)return 'red'
    if(id==='rav4')return red?'rav4Tail':undefined
    if(id==='sienna'&&m.color.getHex()===0xcd0000)return // spoiler and bumper
    if(red&&(!m.name||lit||/red|tail|ruby/i.test(m.name)))return 'red'
    if(id==='models'&&lit&&center.y<1.2)return 'mapRed'
    if(m.name==='LED signature'||(m.map||!m.name&&mesh.geometry.attributes.uv)&&r>.7&&center.y>.56)return 'mapRed'
    if(id==='ls500h'&&lit||id==='raptor'&&r>.6&&center.y>1.08)return 'red'
    return
  }
  if(mesh.isBatchedMesh)return side==='bar'?'guide':'beam'
  if(id==='juniper'&&side==='head'||(id==='is350'||id==='is500')&&m.transparent)return 'cover'
  if(id==='rav4'&&m.transparent)return 'cover'
  if(marker.test(m.name)||r>.5&&g<.65*r&&b<.25*g)return 'marker'
  if(side==='bar')return signature.test(m.name)?'guide':undefined
  if(id==='rav4'&&mesh.geometry.attributes.uv)return 'rav4'
  if(beam.test(m.name)&&!m.transparent&&Math.abs(center.z)<.89)return 'beam'
  if(signature.test(m.name)||lit&&b>=r*.8)return 'guide'
  if(!m.name&&r>.32&&g>.35&&b>.35&&!m.transparent&&center.y>.45)return 'atlas'
  if(!m.name&&mesh.geometry.attributes.uv&&center.y>.4)return 'atlas'
  if(id==='supra'&&m.transparent)return 'beam'
}

// Select emitters on the actual visible optics. With mixed textured meshes,
// show the bright details of the atlas and a tight core at the projector.
// A red-only key prevents white reverse lenses from glowing with the tails.
function litFinish(base,type,hub,high,halogen,id){
  const mat=base.clone()
  const tail=type==='red'||type==='mapRed'||type==='rav4Tail'
  if(tail&&mat.transparent)mat.opacity=Math.max(.88,mat.opacity)
  mat.toneMapped=false
  if(type==='indirect'){
    mat.onBeforeCompile=base.onBeforeCompile
    mat.customProgramCacheKey=base.customProgramCacheKey
    mat.emissiveIntensity=1.4
    return mat
  }
  if(!mat.emissive){
    mat.color.setHex(tail?0xff111c:0xffffff).multiplyScalar(2)
    return mat
  }
  const tint=tail?0xff081b:type==='marker'?0xff7909:halogen?0xffe3bc:0xe3f3ff
  mat.emissive.setHex(tint)
  if(type==='marker'){
    mat.emissiveIntensity=.75
    return mat
  }
  if(type!=='mapRed')mat.emissiveMap=null
  mat.emissiveIntensity=1
  mat.customProgramCacheKey=()=>'exterior-lamp-'+type
  mat.onBeforeCompile=shader=>{
    shader.uniforms.projector={value:hub}
    shader.uniforms.mainBeam=high
    // G-Class lamps sit low in the bumper. Other cars can share a
    // combined mesh between upper lamps and passive lower reflectors.
    shader.uniforms.tailCutoff={value:id==='g700'?0:Math.min(.69,hub.x-.16)}
    shader.vertexShader='varying vec3 lampPosition;\n'+shader.vertexShader.replace(
      '#include <begin_vertex>','#include <begin_vertex>\nlampPosition=position;')
    shader.fragmentShader='varying vec3 lampPosition; uniform vec2 projector; uniform float mainBeam,tailCutoff;\n'+shader.fragmentShader.replace(
      '#include <emissivemap_fragment>',`
        vec2 lamp=vec2(lampPosition.y,abs(lampPosition.z));
        vec2 d=(lamp-projector)*vec2(23.,13.);
        float hotspot=exp(-dot(d,d));
        float hotspotGain=hotspot*(2.0+4.0*mainBeam);
        float glow=0.;
        ${type==='rav4Tail'?`
          // One running-light ribbon across the hatch and fender lenses.
          float ribbon=exp(-pow(abs(lamp.x-1.167)*70.,2.));
          totalEmissiveRadiance+=vec3(1.,.20,.09)*ribbon;
          glow=1.12;
        `:type==='red'?`
          glow=1.15;
        `:type==='mapRed'?`
          vec3 c=diffuseColor.rgb;
          #ifdef USE_EMISSIVEMAP
            c=texture2D(emissiveMap,vEmissiveMapUv).rgb;
          #endif
          glow=smoothstep(.012,.32,c.r-max(c.g,c.b));
        `:type==='cover'?`
          glow=hotspotGain*2.;
        `:type==='rav4'?`
          // RAV4's bi-LED lens, horizontal upper guide and amber corner
          // are separate islands of the donor lamp atlas, in 512px units.
          #ifdef USE_MAP
            vec2 tex=vMapUv*512.;
            bool lens=tex.x>399. && tex.y>405. && tex.y<479.;
            bool guide=tex.y>480. || (tex.y>13. && tex.y<107. && tex.x<413. && lamp.x<.936);
            bool corner=tex.x>200. && tex.y>50. && tex.y<121. && lamp.x>.905 && lamp.x<1.01 && lamp.y>.78;
            if(corner)totalEmissiveRadiance=vec3(1.,.18,.006);
            glow=lens?2.+hotspotGain:corner?.75:guide?1.05:0.;
          #endif
        `:type==='atlas'?`
          float bright=min(diffuseColor.g,diffuseColor.b);
          glow=hotspotGain+.75*smoothstep(.37,.9,bright)*exp(-pow(abs(d.x)*.55,2.));
        `:type==='guide'?`
          glow=1.15+hotspotGain;
        `:`
          glow=.82+hotspotGain;
          #ifdef USE_BATCHING
            if(lampPosition.x> -1.8){totalEmissiveRadiance=vec3(.527,.839,1.);glow=1.;}
          #endif
        `}
        totalEmissiveRadiance*=glow;
        ${tail?'totalEmissiveRadiance*=smoothstep(tailCutoff-.05,tailCutoff,lamp.x);':''}
      `)
  }
  return mat
}

// Intersect the optical axis with the lens in body space. This is only
// needed once and avoids an arbitrary offset from the bumper or grille.
function lensSurface(heads,hub,fallback){
  const ray=new T.Ray(new T.Vector3(-4,hub.x,hub.y),new T.Vector3(1,0,0))
  const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),hit=new T.Vector3()
  let x=Infinity
  for(const mesh of heads){
    const {index,attributes:{position}}=mesh.geometry
    const count=index?.count??position.count
    for(let i=0;i<count;i+=3){
      a.fromBufferAttribute(position,index?index.getX(i):i)
      b.fromBufferAttribute(position,index?index.getX(i+1):i+1)
      c.fromBufferAttribute(position,index?index.getX(i+2):i+2)
      if(ray.intersectTriangle(a,b,c,false,hit))x=Math.min(x,hit.x)
    }
  }
  return Number.isFinite(x)?x:fallback
}

// Small, depth-tested lens bloom. The body occludes the far headlamp.
// Drop glare when looking from the side or the rear of the vehicle.
function lensBloom(front,hub,high,halogen){
  const geometry=new T.PlaneGeometry(1,1)
  const material=new T.ShaderMaterial({
    transparent:true,depthWrite:false,toneMapped:false,
    uniforms:{high,tint:{value:new T.Color(halogen?0xffebc9:0xc3e5ff)}},
    vertexShader:`
      varying vec2 p;
      varying float amount;
      uniform float high;
      void main(){
        vec3 center=modelMatrix[3].xyz;
        vec4 eye=viewMatrix*vec4(center,1.);
        float angle=normalize(center-cameraPosition).x;
        amount=smoothstep(.06,.94,angle);
        p=position.xy*2.;
        eye.xy+=p*vec2(.26,.22)*(1.+high*.48);
        gl_Position=projectionMatrix*eye;
      }`,
    fragmentShader:`
      varying vec2 p;
      varying float amount;
      uniform float high;
      uniform vec3 tint;
      void main(){
        float r=length(p);
        float core=1.-smoothstep(.07,.20,r);
        float soft=exp(-6.*r*r)*.68+exp(-52.*r*r)*.38;
        float streak=.25*exp(-28.*abs(p.y)-3.*abs(p.x));
        gl_FragColor=vec4(mix(tint,vec3(1.),core),
          min(1.,amount*(core+soft+streak)*(1.+.55*high))*(1.-smoothstep(.65,1.,r)));
        #include <colorspace_fragment>
      }`,
  })
  const group=new T.Group()
  for(const side of [-1,1]){
    const lamp=new T.Mesh(geometry,material)
    lamp.position.set(front.x-.008,hub.x,side*hub.y)
    lamp.layers.set(1)
    lamp.renderOrder=6
    group.add(lamp)
  }
  return {group,dispose(){geometry.dispose();material.dispose()}}
}

// The ground is an alpha-composited studio grid, not an opaque road. Draw
// its two overlapping pools in vehicle space. Low beams spread close in,
// high beams keep the dipped pattern and add a narrower long throw.
function roadLight(front,back,high,halogen){
  const material=new T.ShaderMaterial({
    transparent:true,depthWrite:false,toneMapped:false,
    uniforms:{front:{value:front},back:{value:back},high,tint:{value:new T.Color(halogen?0xffecc9:0xd7ecff)}},
    vertexShader:`
      varying vec2 road;
      varying vec3 projected;
      void main(){
        vec4 point=modelMatrix*vec4(position,1.);
        road=point.xz;
        gl_Position=projectionMatrix*viewMatrix*point;
        projected=gl_Position.xyw;
      }`,
    fragmentShader:`
      varying vec2 road;
      varying vec3 projected;
      uniform vec2 front,back;
      uniform vec3 tint;
      uniform float high;
      float pairLight(float offset,float width){
        vec2 d=(road.y+vec2(offset,-offset))/width;
        vec2 glow=exp(-d*d);
        return glow.x+glow.y;
      }
      void main(){
        float x=front.x-road.x;
        if(x>0.){
          float dipped=pairLight(front.y,.26+.43*x)*exp(-.77*x);
          float distanceBeam=pairLight(front.y,.24+.14*x)*exp(-.29*x);
          float alpha=smoothstep(0.,.68,x)*(.48*dipped+.44*high*distanceBeam);
          gl_FragColor=vec4(tint,alpha*(1.-smoothstep(4.,6.,x)));
        }else{
          float z=back.x-road.x;
          gl_FragColor=vec4(1.,.014,.021,.22*pairLight(back.y,.38)*exp(-3.8*z*z));
        }
        // Feather only the light pools at the inset canvas edges.
        vec2 edge=1.-abs(projected.xy/projected.z);
        gl_FragColor.a*=smoothstep(0.,.08,edge.x)*smoothstep(0.,.21,edge.y);
        #include <colorspace_fragment>
      }`,
  })
  const wash=new T.Mesh(new T.PlaneGeometry(16,10),material)
  wash.rotation.x=-Math.PI/2
  wash.position.set(-1.8,-.002,0)
  wash.layers.set(1)
  return wash
}

export function drivingMode(state){
  return !state.film&&!state.look&&!state.xray&&!state.context&&!state.selected&&!state.highlight&&
    !state.thumbnail&&state.mode==='all'&&!state.amount&&['low','high'].includes(state.headlights)
    ?state.headlights:'off'
}

export function createVehicleLights(root,id){
  const high={value:0},hub=new T.Vector2(),front=new T.Vector2(),back=new T.Vector2()
  const entries=[],heads=[]
  let priority=0
  root.traverseVisible(mesh=>{
    if(!mesh.isMesh||Array.isArray(mesh.material))return
    const side=housing(mesh)
    if(!side)return
    const box=new T.Box3().setFromBufferAttribute(mesh.geometry.attributes.position)
    const center=box.getCenter(new T.Vector3())
    if(side==='head'&&center.z>0&&!mesh.isBatchedMesh)heads.push(mesh)
    const type=optic(mesh,side,center,id)
    if(!type)return
    const score=type==='beam'?3:type==='guide'?2:1
    if(side==='head'&&type!=='marker'&&score>priority){
      priority=score
      hub.set(center.y,Math.abs(center.z))
      front.x=box.min.x
    }
    if(side==='tail'&&box.max.x>back.x){
      back.set(box.max.x,Math.abs(center.z)>.42?Math.abs(center.z):Math.max(.47,box.max.z*.76))
    }
    entries.push({mesh,base:mesh.material,type})
  })
  if(projector[id])hub.fromArray(projector[id])
  if(id==='juniper'){front.x=-2.103;back.set(2.31,.67)}
  front.x=lensSurface(heads,hub,front.x)
  front.y=hub.y
  const halogen=id==='venue'
  for(const entry of entries)entry.lit=litFinish(entry.base,entry.type,hub,high,halogen,id)
  const wash=roadLight(front,back,high,halogen)
  const bloom=lensBloom(front,hub,high,halogen)
  wash.visible=bloom.group.visible=false
  root.add(wash,bloom.group)
  return {
    apply(mode,pitch){
      high.value=Number(mode==='high')
      wash.visible=pitch>0&&front.x<0
      bloom.group.visible=front.x<0
      for(const {mesh,lit} of entries)mesh.material=lit
    },
    restore(){
      wash.visible=bloom.group.visible=false
      for(const {mesh,base} of entries)mesh.material=base
    },
    dispose(){
      wash.removeFromParent()
      bloom.group.removeFromParent()
      bloom.dispose()
      wash.material.dispose()
      wash.geometry.dispose()
      for(const {lit} of entries)lit.dispose()
    },
  }
}
