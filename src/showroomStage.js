import * as T from 'three'
import {standardStage,stageCamera,platformFinish} from './showroomFit.js'
import {disposeTree} from './model/renderResources.js'

const {smoothstep,degToRad,lerp}=T.MathUtils
const up=new T.Vector3(0,1,0)

// The platform is separate from every vehicle slot. Use the grid layer so
// neither the plinth nor its contact shadow can be picked as a vehicle part.
function makePlinth(){
  const group=new T.Group()
  group.name='Showroom turntable'
  // The ghost car is composited at far depth. Render glass first in the
  // transparent pass so its tint never paints over the vehicle silhouette.
  group.renderOrder=-10
  function add(geometry,material,y,flat=false){
    const mesh=new T.Mesh(geometry,material)
    if(flat)mesh.rotation.x=-Math.PI/2
    mesh.position.y=y
    mesh.layers.set(1)
    mesh.renderOrder=-3
    mesh.userData.opacity=material.opacity
    group.add(mesh)
    return mesh
  }
  function disc(radius,height,y,color,metalness,roughness){
    add(new T.CylinderGeometry(radius,radius,height,192),
      new T.MeshStandardMaterial({color,metalness,roughness}),y)
  }
  disc(2.735,.035,-.0285,0xe2e5e9,.12,.64)
  disc(2.729,.014,-.053,0x92989f,.42,.46)
  disc(2.675,.021,-.07,0x45494f,.53,.43)
  function line(r,width,color,opacity){
    add(new T.RingGeometry(r-width,r,192),
      new T.MeshBasicMaterial({color,transparent:true,opacity,depthWrite:false}),-.010,true)
  }
  line(2.662,.005,0xa5acb5,.57)
  line(2.732,.007,0xffffff,.90)

  const surface=document.createElement('canvas')
  surface.width=surface.height=512
  const ctx=surface.getContext('2d')
  const gradient=ctx.createRadialGradient(256,256,167,256,256,256)
  for(const [t,a] of [[0,.37],[.12,.30],[.19,.14],[.42,.06],[.75,.013],[1,0]]){
    gradient.addColorStop(t,'rgba(13,23,37,'+a+')')
  }
  ctx.fillStyle=gradient
  ctx.fillRect(0,0,512,512)
  const floor=add(new T.PlaneGeometry(7.42,7.42),new T.MeshBasicMaterial({
    map:new T.CanvasTexture(surface),transparent:true,depthWrite:false,
  }),-.083,true)
  floor.renderOrder=-5
  const solid=group.children.slice(0,-1)
  // A single sealed cylinder presents one face from above or below, with
  // a narrow polished bevel. Transparent stacked silver discs would darken
  // the chassis three times and write through the X-ray shell.
  const glass=add(new T.CylinderGeometry(1,1,.054,192),new T.ShaderMaterial({
    transparent:true,depthWrite:false,depthTest:true,
    uniforms:{weight:{value:0},strength:{value:0}},
    vertexShader:`
      varying vec3 localPoint;
      varying float side;
      void main(){
        localPoint=position;
        side=1.-abs(normal.y);
        gl_Position=projectionMatrix * modelViewMatrix * vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec3 localPoint;
      varying float side;
      uniform float weight,strength;
      void main(){
        vec2 p=localPoint.xz;
        float r=length(p);
        float w=max(fwidth(r),.0005);
        float bevel=smoothstep(1.-max(.017,w*1.6),1.,r);
        float ring=1.-smoothstep(.001,.001+w,abs(r-.967));
        float sheen=pow(max(0.,1.-abs(dot(p,vec2(.84,.54))-.32)),9.);
        float highlight=smoothstep(.5,.98,abs(dot(p,vec2(.7,-.714))));
        float edge=max(side,max(bevel,ring*.68));
        vec3 face=mix(vec3(.24,.52,.75),vec3(.89,.97,1.),sheen);
        vec3 rim=mix(vec3(.077,.225,.366),vec3(.67,.90,1.),highlight);
        float alpha=mix((.115+.13*sheen+.085*r*r)*strength,.26+.48*strength,edge);
        gl_FragColor=vec4(mix(face,rim,edge),alpha*weight);
        #include <colorspace_fragment>
      }`,
  }),-.038)
  glass.scale.set(standardStage.radius,1,standardStage.radius)
  glass.renderOrder=-4
  group.visible=false
  return {group,solid,glass,floor}
}

export function createShowroomStage({scene,world=scene,renderer,shadow,grid,camera,key,rim,sky}){
  const {group:plinth,solid,glass,floor}=makePlinth()
  const center=new T.Vector3(),target=new T.Vector3()
  // Keep a stable light count to avoid recompiling the paint shaders on
  // each transition between the turntable and the component inspector.
  const fill=new T.DirectionalLight(0xf4f8ff,0)
  world.add(plinth,fill)
  const original={
    exposure:renderer.toneMappingExposure,env:world.environmentIntensity,
    rotation:world.environmentRotation.clone(),
    key:key?.position.clone(),rim:rim?.position.clone(),
    keyPower:key?.intensity,rimPower:rim?.intensity,skyPower:sky?.intensity,
  }
  let lit=false
  function resetLighting(){
    if(!lit)return
    lit=false
    fill.intensity=0
    world.environmentRotation.copy(original.rotation)
    world.environmentIntensity=original.env
    renderer.toneMappingExposure=original.exposure
    if(key){key.position.copy(original.key);key.intensity=original.keyPower}
    if(rim){rim.position.copy(original.rim);rim.intensity=original.rimPower}
    if(sky)sky.intensity=original.skyPower
  }
  function studio(yaw){
    // Moving the studio around a stationary chassis preserves the turntable
    // reflections without disturbing raycasts, door pivots or engine rigs.
    const theta=degToRad(yaw-90)
    world.environmentRotation.y=theta
    world.environmentIntensity=.83
    renderer.toneMappingExposure=.96
    if(key){key.position.set(-5,6,7).applyAxisAngle(up,theta);key.intensity=1.05}
    if(rim){rim.position.set(3,4,-7).applyAxisAngle(up,theta);rim.intensity=1.3}
    if(sky)sky.intensity=.49
    fill.position.set(-7,2,-1).applyAxisAngle(up,theta)
    fill.intensity=.35
    lit=true
  }

  function frame(orbit,doors,weight,handoff,fit){
    const {d,focus,slope,s,c}=stageCamera(fit,orbit.pitch,camera.aspect,doors)
    const yaw=degToRad(orbit.yaw)
    center.set(fit.x,fit.y+focus,fit.z)
    target.set(-d*Math.cos(yaw)*c,d*s,d*Math.sin(yaw)*c).add(center)
    camera.position.lerp(target,weight)
    if(weight===1)camera.lookAt(center)
    camera.zoom*=lerp(1,Math.tan(degToRad(camera.fov/2))/slope,weight)
    camera.far=Math.max(camera.far,d+fit.radius+fit.height)
    camera.updateProjectionMatrix()
    if(weight===1)handoff?.frameCamera(camera,d)
  }

  function update({active,mode='all',amount=0,part,selected,orbit,doors,lights,handoff,
    xray,context,highlight,film,look,thumbnail,keepFrame,transparency,fit=standardStage}){
    const enabled=active&&!film&&!look&&!highlight&&!thumbnail
    const weight=enabled&&(mode==='all'||keepFrame)?1-smoothstep(amount,0,.18):0
    const inspecting=!!(xray||context)
    if(!weight||lights||inspecting)resetLighting()
    else studio(orbit.yaw)
    plinth.visible=weight>0
    if(!plinth.visible)return
    if(!handoff?.active){
      const focus=(selected||part)?smoothstep(orbit.zoom,1,2.5):0
      if(focus<1)frame(orbit,doors,weight*(1-focus),handoff,fit)
    }
    if(weight===1)grid.visible=false
    else grid.material.uniforms.strength.value*=1-weight

    const finish=platformFinish(orbit.pitch,inspecting,transparency)
    const silver=weight*(1-finish.glass)
    const scale=fit.radius/standardStage.radius
    plinth.position.set(fit.x,fit.y-1.85*amount,fit.z)
    plinth.scale.set(scale,1,scale)
    shadow.position.set(fit.x,fit.y-.004,fit.z)
    shadow.scale.set(fit.length/standardStage.length,fit.width/standardStage.width,1)
    shadow.material.opacity*=1-finish.glass
    if(!silver)shadow.visible=false
    floor.visible=orbit.pitch>0
    floor.material.opacity=lerp(silver,weight*.17,inspecting?1:0)*smoothstep(orbit.pitch,0,8)
    glass.visible=finish.glass>0
    glass.material.uniforms.weight.value=weight*finish.glass
    glass.material.uniforms.strength.value=finish.strength
    for(const mesh of solid){
      mesh.visible=silver>0
      if(!mesh.visible)continue
      const {material}=mesh
      material.opacity=mesh.userData.opacity*silver
      const transparent=material.opacity<1
      if(transparent!==material.transparent){
        material.transparent=transparent
        material.depthWrite=!transparent
        material.needsUpdate=true
      }
    }
  }

  function dispose(){
    resetLighting()
    plinth.removeFromParent()
    fill.removeFromParent()
    disposeTree(plinth)
  }
  return {update,dispose}
}
