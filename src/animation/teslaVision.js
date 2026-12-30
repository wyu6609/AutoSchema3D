import * as T from 'three'
import {createDissolve} from './rav4Dissolve.js'
import {createTeslaCompute} from './teslaCompute.js'
import {chaseLens,computerReveal,juniperReveal} from './teslaSequence.js'
import {createLabelLayout} from './labels.js'
import {createTeslaRoad,teslaDrive} from './teslaRoad.js'
import {createTeslaMirror} from './teslaMirror.js'
import {createDriveDisplay} from './teslaDisplay.js'
import {disposeTree} from '../model/renderResources.js'

const rad=Math.PI/180
const {lerp,smoothstep,clamp}=T.MathUtils
// Metres in the assembled body frame (-X is forward, +Z is driver side).
// Lens stations indicate camera families, not calibrated optical coverage.
// The 2024 Highland and 2021 Plaid have no front fascia camera.
const fit={
  juniper:{
    screen:[-.658,1.026,-.0063,.362,.222,.2618],eye:[.098,1.285,.078],wheel:[-.545,1.04,.393],radius:.356,
    windshield:[-.41,1.48],pillar:[.226,1.18,.80],side:[-1.018,.85,.93],
    front:[-2.323,.419],rear:[2.364,1.092],cabin:[-.14,1.485]
  },
  model3:{
    screen:[-.500,.878,0,.326,.212,.2736],eye:[.192,1.125,.075],wheel:[-.367,.876,.375],radius:.337,
    windshield:[-.24,1.325],pillar:[.263,1.125,.773],side:[-.972,.708,.912],
    rear:[2.306,.842],cabin:[-.098,1.307]
  },
  modelx:{
    screen:[-.264,1.003,0,.383,.233,0],eye:[.249,1.274,.082],wheel:[-.218,.98,.396],radius:.376,
    instruments:[-.381,1.033,.386,.342,.114],
    windshield:[-.305,1.529],pillar:[.304,1.276,.865],side:[-1.035,.864,.989],
    narrow:true,rear:[2.553,1.016],cabin:[-.136,1.488]
  },
  cybertruck:{
    screen:[-.934,1.249,0,.401,.230,0],eye:[-.296,1.48,.083],wheel:[-.771,1.196,.401],radius:.442,
    windshield:[-.69,1.685],pillar:[-.04,1.492,.84],side:[-1.812,1.036,1.048],
    front:[-2.736,.739],rear:[2.922,1.163],cabin:[-.551,1.66]
  }
}

function coverage(body) {
  const group=new T.Group()
  group.name='Camera coverage'
  const lens=new T.SphereGeometry(.035,14,10)
  const pin=new T.MeshBasicMaterial({color:0xffffff,depthTest:false,toneMapped:false})
  const rim=new T.MeshBasicMaterial({color:0x087bfa,depthTest:false,toneMapped:false})
  const ring=new T.TorusGeometry(.066,.015,7,32)
  const clock={value:0}
  const paint=new T.ShaderMaterial({
    transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,
    uniforms:{clock},
    vertexShader:`
      varying vec2 v;
      void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
    `,
    fragmentShader:`
      uniform float clock;
      varying vec2 v;
      void main(){
        float edge=1.-smoothstep(0.,.018,min(v.x,1.-v.x));
        float arc=1.-smoothstep(.0,.009,abs(v.y-.985));
        float sweep=1.-smoothstep(.0,.055,abs(v.y-fract(clock*.44)));
        float a=.13+.28*(1.-v.y)+.21*sweep+.3*edge+.24*arc;
        gl_FragColor=vec4(.011,.29,.97,a);
        #include <colorspace_fragment>
      }`
  })
  const stations=[]
  function station([x,y,z=0],angle,field,reach,start){
    const node=new T.Group()
    node.position.set(x,y,z)
    const iris=new T.Mesh(lens,pin),border=new T.Mesh(ring,rim)
    iris.renderOrder=border.renderOrder=40
    node.add(iris,border)
    const geometry=new T.PlaneGeometry(1,1,36,1)
    const {uv,position}=geometry.attributes
    for(let i=0;i<uv.count;i++){
      const a=(angle+(uv.getX(i)-.5)*field)*rad
      const r=reach*uv.getY(i)
      position.setXYZ(i,-Math.cos(a)*r,-y*.88*uv.getY(i),Math.sin(a)*r)
    }
    node.add(new T.Mesh(geometry,paint))
    group.add(node)
    stations.push({node,start})
  }
  for(const s of [-1,1]){
    station([...body.windshield,s*.055],s*9,32,4.35,-1)
    station([body.pillar[0],body.pillar[1],s*body.pillar[2]],s*52,70,3.3,1.85)
    station([body.side[0],body.side[1],s*body.side[2]],s*143,57,4.1,2.7)
  }
  station(body.rear,180,86,3,3.9)
  if(body.front)station(body.front,0,110,1.8,.9)
  if(body.narrow)station(body.windshield,0,18,5.25,.9)
  function update(t,camera){
    clock.value=t
    for(const {node,start} of stations){
      node.visible=t>start
      const scale=smoothstep(t,start,start+.85)
      node.scale.setScalar((.001+scale*.999)*(1-smoothstep(t,8,8.55)))
      node.children[2].scale.setScalar(smoothstep(t,0,.85)-smoothstep(t,5.55,6.75))
      node.children[2].visible=t<6.75
      node.children[1].quaternion.copy(camera.quaternion)
    }
  }
  return {group,update}
}

const localized={
  cmn:['前视摄像头','侧视摄像头','后视摄像头','座舱摄像头','规划路径'],
  zh:['前置鏡頭','側面鏡頭','後置鏡頭','車廂鏡頭','規劃路線'],
  hi:['सामने का कैमरा','साइड कैमरा','पीछे का कैमरा','केबिन कैमरा','नियोजित मार्ग'],
  'bn-BD':['সামনের ক্যামেরা','পাশের ক্যামেরা','পেছনের ক্যামেরা','কেবিন ক্যামেরা','পরিকল্পিত পথ']
}
function callouts(body,group,center){
  const names=['Front cameras','Side camera','Rear camera','Cabin camera','Planned path']
  const text=Object.fromEntries(Object.entries(localized).map(([lang,terms])=>[lang,Object.fromEntries(names.map((n,i)=>[n,terms[i]]))]))
  const tag=(label,[x,y,z=0])=>({node:group,label,point:new T.Vector3(x,y,z),screen:new T.Vector3()})
  const place=createLabelLayout(new Map([
    ['front',[tag(names[0],body.windshield)]],
    ['side',[tag(names[1],body.side),tag(names[0],body.windshield)]],
    ['rear',[tag(names[2],body.rear),tag(names[1],body.pillar)]],
    ['computer',[tag('Computer',center.toArray())]],
    ['attention',[tag(names[3],body.cabin)]],
    ['path',[tag(names[4],[-7,.03,.1])]],
    ['display',[tag('Touchscreen',body.screen)]]
  ]),true)
  return (markers,shot,camera,w,h)=>place(markers,shot,camera,w,h,text[markers.dataset.language])
}

// Small trim details only visible at the very close film camera distance.
function cabinDetails(id,body){
  const group=new T.Group()
  const inset=new T.MeshStandardMaterial({color:0x222830,roughness:.74})
  const trim=(x,y,z,w,h,d)=>{
    const panel=new T.Mesh(new T.BoxGeometry(w,h,d),inset)
    panel.position.set(x,y,z)
    group.add(panel)
    return panel
  }
  if(id==='juniper'){
    // Close the passenger knee bolster over the computer and the lower
    // shroud over the steering shaft, keeping the pedals exposed.
    trim(-.834,.761,0,.149,.204,1.316)
    trim(-.795,.756,-.396,.076,.125,.497)
    trim(-.82,.743,.375,.165,.177,.41)
  }
  if(id==='model3')trim(-.469,.342,0,1.164,.116,1.266)
  if(id==='modelx'){
    // Tuck the camera into the mount above the mirror, under the glass.
    trim(-.215,1.511,0,.171,.082,.125).rotation.z=.29
  }
  if(id==='cybertruck'){
    trim(-.402,1.74,0,.172,.047,1.426)
    trim(-.594,1.676,0,.082,.084,.156)
    trim(-.619,1.702,0,.045,.063,.193)
    trim(-.508,1.717,0,.268,.048,.164)
  }
  const [x,y]=body.cabin
  const camera=new T.Group()
  camera.position.set(x,y,0)
  camera.rotation.set(0,Math.PI/2,-.37,'ZYX')
  group.add(camera)
  const housing=new T.Mesh(new T.SphereGeometry(.023,20,12),inset)
  housing.scale.set(1.4,1,.85)
  camera.add(housing)
  const glass=new T.Mesh(new T.CircleGeometry(.012,24),new T.MeshBasicMaterial({color:0x061126}))
  glass.position.z=.019
  const highlight=new T.Mesh(new T.RingGeometry(.014,.016,36),new T.MeshBasicMaterial({color:0x51caff,toneMapped:false}))
  highlight.position.z=.019
  const glint=new T.Mesh(new T.CircleGeometry(.003,12),new T.MeshBasicMaterial({color:0x80b6d7}))
  glint.position.set(-.004,.004,.0195)
  camera.add(glass,highlight,glint)
  return {group,highlight}
}

export function createTeslaVision(id,model,invalidate){
  // Start the traffic download during the camera survey.
  const road=createTeslaRoad(invalidate)
  const body=fit[id]
  const group=new T.Group()
  const cabin=cabinDetails(id,body)
  group.add(cabin.group)
  const survey=coverage(body)
  group.add(survey.group)
  const camera=new T.PerspectiveCamera()
  const center=id==='juniper' ? new T.Vector3(-.894,.723,-.39)
    : new T.Vector3(body.screen[0]-.2,body.screen[1]-.19,-.33)
  const compute=createTeslaCompute(survey.group.children,center,id==='juniper')
  group.add(compute.group)
  const label=callouts(body,group,center)
  const target=new T.Vector3()
  const [sx,sy]=body.screen
  const [ex,ey,ez]=body.eye
  const seats=[]
  model.traverse(({geometry})=>{
    if(geometry?.userData.ranges?.cushion)seats.push(geometry)
  })
  const steering=model.children.find(g=>/^Steering (wheel|yoke) and control/.test(g.name))
  const pivot=new T.Vector3(...body.wheel)
  const glass=new Map()
  function readGlass(){
    model.traverse(mesh=>{
      if(!mesh.isMesh)return
      for(const m of [mesh.material].flat()){
        if(m.transparent && /^(Laminated windshield|glass)$/.test(m.name))glass.set(m,m.opacity)
      }
    })
  }
  let display,mirror,dissolve
  function draw(args){
    const {time:t,state,renderer}=args
    const auto=state.transparency===undefined
    const follow=state.follow!==false&&auto
    const face=follow?'cabin':'road'
    // Both shots are evaluated at this seek time. Never sample a previous
    // frame, even while scrubbing backwards or exporting offline.
    function blend(first,second,weight){
      if(weight<=0)return frame(args,first,true)
      if(weight>=1)return frame(args,second,true)
      dissolve??=createDissolve(renderer,group,true)
      try{
        frame(args,second,weight>=.5)
        dissolve.capture(weight)
        frame(args,first,weight<.5)
      }finally{dissolve.clear()}
    }
    if(t<10.65)return auto ? blend('survey','computer',computerReveal(t)) : frame(args,'survey',true)
    if(t<11.7)return blend(auto?'computer':'survey',face,1-computerReveal(t))
    if(!follow && t<=29.2)return frame(args,face,true)
    if(t<18.45)return blend(face,'road',smoothstep(t,17.55,18.45))
    if(t<22.55)return blend('road',face,smoothstep(t,21.65,22.55))
    if(id==='juniper'&&t>29.2)return blend(face,'closing',juniperReveal(144+t))
    return frame(args,face,true)
  }
  function frame({renderer,scene,car,shadow,state,time:t,w,h},view,annotate){
    const {orbit}=state
    const markers=annotate?state.markers:null
    if(markers)markers.style.opacity='1'
    if(view==='closing'){
      car.draw({film:true,time:174,follow:state.follow,transparency:state.transparency,markers},orbit)
      renderer.render(scene,car.visionCamera)
      return
    }
    const {yaw,pitch,zoom}=orbit
    const aspect=w/h
    const computing=view==='computer'
    const tour=view==='survey'||computing
    const inside=view==='cabin'
    const driving=t>=18
    const seconds=t-18
    const {distance}=teslaDrive(seconds)
    const angle=tour ? 0 : distance/body.radius
    const steer=driving?-.068*smoothstep(seconds,0,2):0
    const cutaway=computing||state.transparency>0
    const approach={yaw:32+yaw,pitch:16+pitch,zoom}
    if(id==='juniper'&&cutaway&&tour){
      car.draw({film:true,time:144+t,compute:computing,follow:false,painted:false,
        transparency:state.transparency},approach)
    }else{
      car.draw({vision:true,compute:computing,mode:'all',amount:0,xray:cutaway,transparency:state.transparency,mobile:cutaway,
        engineTime:angle/1.6,angle,steer},approach)
    }
    shadow.visible=tour&&!cutaway
    shadow.material.opacity=1
    survey.group.visible=tour&&t<8.55
    compute.group.visible=computing
    if(computing)compute.update(t)
    cabin.group.visible=inside
    cabin.highlight.visible=inside && t<15.65
    if(!tour && !display){
      display=createDriveDisplay(body.screen,body.instruments)
      mirror=createTeslaMirror(id,cabin.group)
      group.add(road.group,display.panel)
    }
    if(display){
      road.group.visible=!tour
      display.panel.visible=inside
      if(!tour)road.update(seconds)
      if(inside){
        display.update(seconds)
        mirror?.render(renderer,road.group,seconds)
      }
    }
    camera.aspect=aspect
    camera.zoom=zoom
    camera.far=180
    const tall=id==='modelx'||id==='cybertruck'
    camera.near=.07
    let shot
    if(inside){
      const rise=smoothstep(t,13.2,17.4)
      const lean=smoothstep(seconds,4,11.8)
      const u=driving?1:rise
      // Keep the lens and mirror inside the near plane. Tilted front
      // backrests otherwise cut through the cabin camera on narrow screens.
      camera.near=.10
      for(const seat of seats)seat.setDrawRange(0,seat.userData.ranges.cushion)
      if(!glass.size)readGlass()
      // The closest mirrors sit above the lens. Ease back toward the
      // centre console during the portrait dashboard shot to keep both
      // ends in frame, without widening the close-up of the cabin lens.
      const back=id==='model3'?0:id==='modelx'?.42:1
      const portrait=back*u*(1-smoothstep(aspect,.82,1.43))
      const clearance=id==='modelx'?u*.213*(1-smoothstep(aspect,.37,.57)):0
      camera.position.set(ex+.043*portrait+clearance,ey+.023*(1-u),ez-.055*(1-u)+.036*lean-.072*portrait)
      // Maintain the wheel and screen across both portrait and wide frames.
      const span=lerp(72,tall?94:83,u)-2*lean
      camera.fov=clamp(2*Math.atan(Math.tan(span*.5*rad)/aspect)/rad,lerp(42,60,u),110+9*u)
      camera.lookAt(lerp(body.cabin[0],sx,u),lerp(body.cabin[1]-.045,sy+.086,u),lerp(0,.16,u)-.024*lean-.03*portrait)
      camera.rotateY(-clamp(yaw,-65,65)*rad)
      camera.rotateX(clamp(pitch,-34,34)*rad)
      if(!driving && t<15.65)shot='attention'
      if(!driving && t>=16.1)shot='display'
      for(const m of glass.keys())m.opacity=.085
      if(steering){
        steering.rotation.x=steer
        steering.position.copy(pivot).applyQuaternion(steering.quaternion).negate().add(pivot)
      }
    }else{
      const push=tour&&state.follow!==false&&state.transparency===undefined ? smoothstep(t,7.3,9.78) : 0
      const azimuth=tour ? 32+50*smoothstep(t,0,5)+100*smoothstep(t,4.85,10.45) : 149+21*smoothstep(seconds,0,5)
      const elevation=tour ? 26+38*smoothstep(t,1,6)+6*smoothstep(t,7.5,11.7) : 25-9*smoothstep(seconds,0,6)
      const a=(azimuth+yaw)*rad,b=clamp(elevation+pitch,driving?3:8,85)*rad
      target.set(tour ? -1.25*(1-smoothstep(t,2.4,5.8)) : -1.65,.71,0)
      target.lerp(center,1-(1-push)**3)
      const lens=tour?null:chaseLens(aspect)
      camera.fov=tour?29:lens.fov
      const wide=(lerp(13.6,19,smoothstep(t,1,5.6))-8*smoothstep(t,5.65,7.35))*Math.max(1,1.28/aspect)
      const macro=(.73-.10*smoothstep(t,8.8,11.7))*Math.max(1,1.35/aspect)
      const radius=tour ? wide*(macro/wide)**push :
        (9.4-.95*smoothstep(seconds,0,4))*lens.scale
      camera.position.set(-radius*Math.cos(a)*Math.cos(b),radius*Math.sin(b),radius*Math.sin(a)*Math.cos(b)).add(target)
      camera.lookAt(target)
      if(tour){
        const start=car.visionCamera
        if(start&&t<1.85){
          const weight=1-smoothstep(t,0,1.85)
          camera.position.lerp(start.position,weight)
          camera.quaternion.slerp(start.quaternion,weight)
          camera.fov=lerp(camera.fov,start.fov,weight)
          camera.zoom=lerp(camera.zoom,start.zoom,weight)
        }
        survey.update(state.transparency===undefined?t:Math.min(t,5.5),camera)
        if(state.transparency!==undefined)survey.group.visible=true
        shot=t<2.25?'front':t<4.15?'side':computing?'computer':'rear'
      }else if(driving)shot='path'
    }
    camera.updateProjectionMatrix()
    scene.add(group)
    try{
      renderer.render(scene,camera)
      if(markers&&!markers.hidden)label(markers,shot,camera,w,h)
    }finally{
      group.removeFromParent()
      if(inside){
        for(const seat of seats)seat.setDrawRange(0,Infinity)
        for(const [m,opacity] of glass)m.opacity=opacity
        if(steering){steering.rotation.x=0;steering.position.set(0,0,0)}
      }
    }
  }
  return {draw,dispose(){
    dissolve?.dispose()
    mirror?.dispose()
    road.dispose()
    display?.panel.removeFromParent()
    display?.dispose()
    disposeTree(group)
  }}
}
