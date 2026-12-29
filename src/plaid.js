import * as T from 'three'
import {plaidWheel} from './cars/plaidWheels.js'
import {plaidBody} from './cars/plaidBody.js'
import {plaidCabin} from './cars/plaidCabin.js'
import {posePanel,separatePart} from './cars/plaidMotion.js'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {studioMap,groundShadow} from './lights.js'
import {teslaChassis,teslaMotors} from './cars/tesla2026Systems.js'
const $=id=>document.getElementById(id), q=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)]
const canvas=q('canvas'),load=$('load'),slide=$('slide'),player=$('toggle')
const V=T.Vector3,pi=Math.PI,rad=pi/180,smooth=x=>x*x*(3-2*x),clamp=T.MathUtils.clamp
const motion=matchMedia('(prefers-reduced-motion:reduce)')
let draw,requested=false,loaded=false
const request=()=>{if(!requested&&loaded){requested=true;requestAnimationFrame(t=>{requested=false;draw(t)})}}
async function init(){
 const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'high-performance'})
 renderer.toneMapping=T.NeutralToneMapping
 renderer.toneMappingExposure=1
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(22,1,.05,100)
 const controls=new OrbitControls(camera,canvas)
 controls.enablePan=false;controls.enableDamping=false;controls.zoomSpeed=.83;controls.rotateSpeed=.68
 controls.minPolarAngle=pi*.042;controls.maxPolarAngle=pi*.84
 controls.minDistance=1.18;controls.maxDistance=52
 controls.addEventListener('change',request)
 const hdr=studioMap(),pmrem=new T.PMREMGenerator(renderer),env=pmrem.fromEquirectangular(hdr)
 scene.environment=env.texture;scene.environmentIntensity=.83;pmrem.dispose();hdr.dispose()
 function light(color,power,x,y,z){const l=new T.DirectionalLight(color,power);l.position.set(x,y,z);scene.add(l)}
 light(0xfffcf5,1.24,-3,7,7);light(0xe8f1ff,.66,5,12,-5);light(0xffffff,.31,-7,1,-4)
 scene.add(new T.HemisphereLight(0xffffff,0xcdd7e5,.49))
 const shadow=groundShadow();shadow.scale.set(1.104,1.02,1);shadow.position.y=-.004;scene.add(shadow)
 const parts=[],paints=new Set(),glass=[]
 const factory={id:'modelx',profile:{tier:'High'},part(name,system,offset){
    const g=new T.Group()
    g.name=name
    parts.push({g,system,offset:new V(...offset)})
    scene.add(g)
    return g
 }}
 teslaMotors(factory)
 teslaChassis({...factory,wheelBuilder:plaidWheel})
 plaidBody(factory)
 plaidCabin(factory)
 const ghost=new T.ShaderMaterial({
  transparent:true,depthWrite:false,uniforms:{amount:{value:1}},
  vertexShader:'varying vec3 n; varying vec3 v; void main(){vec4 q=modelViewMatrix*vec4(position,1.); n=normalize(normalMatrix*normal);v=-q.xyz;gl_Position=projectionMatrix*q;}',
  fragmentShader:`varying vec3 n; varying vec3 v; uniform float amount;
   void main(){float grazing=pow(1.-abs(dot(normalize(n),normalize(v))),3.3);gl_FragColor=vec4(mix(vec3(.46,.64,.79),vec3(.10,.23,.40),grazing),(.088+.47*grazing)*amount);
   #include <colorspace_fragment>
   }`
 })
 const interiorGhost=ghost.clone()
 for(const {g,system} of parts){
   if(system==='brakes'&&g.name.includes('rotor')){
     for(const o of g.children){
       o.material=o.material.clone()
       o.material.color.setScalar(.26)
     }
   }
   if(system!=='body'&&system!=='cab')continue
   g.traverse(o=>{
     if(!o.isMesh)return
     const m=o.material
     if(m.userData.bodyPaint){
       m.metalness=.62
       m.roughness=.205
       paints.add(m)
     }
     glass.push([o,m,system==='cab'?interiorGhost:ghost])
   })
 }
 function paint(btn){for(const m of paints)m.color.setHex(parseInt(btn.dataset.color,16));for(const b of all('.paints button'))b.setAttribute('aria-pressed',b===btn);request()}
 for(const btn of all('.paints button'))btn.onclick=()=>paint(btn)
 paint(q('.paints button'))
 let mode='body',value=0,playing=false,transition=null,last=0,auto=false

 function fit(reset=true){
   const w=canvas.clientWidth,h=canvas.clientHeight
   if(!w||!h)return
   renderer.setPixelRatio(Math.min(devicePixelRatio,Math.sqrt(3500000/(w*h)),2.5))
   renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()
   if(reset)home()
   request()
 }
 function home(){
   const expanded=mode==='explode'||mode==='xray',open=mode==='wings'||mode==='open'
   const elevation=(expanded?(mode==='xray'?30:20):open?14:13)*rad, az=(expanded?46:open?50:43)*rad
   const tangent=Math.tan(camera.fov*rad/2)
   const spanW=expanded?(mode==='xray'?5.60:7.43):open?(mode==='wings'?5.53:6.22):5.36
   const spanH=expanded?(mode==='xray'?4.55:6.8):open?4.47:3.65
   const homeDistance=Math.max(spanW/(2*tangent*camera.aspect),spanH/(2*tangent))
   controls.target.set(-.125,mode==='explode'?1.1:open?1.02:.57,0)
   camera.position.copy(controls.target).addScaledVector(new V(-Math.cos(az)*Math.cos(elevation),Math.sin(elevation),Math.sin(az)*Math.cos(elevation)),homeDistance)
   controls.update();request()
 }
 function posing(){
  const doors=mode==='wings'||mode==='open',xray=mode==='xray',e=mode==='explode'?value:0
  for(const {g,system,offset} of parts){
    g.visible=xray||e>0||['wheels','brakes','cab','body'].includes(system)
    posePanel(g,doors?value:0,mode==='open'?value:0)
    if(e>0)separatePart(g,system,offset,e)
  }
  for(const [o,m,cut] of glass){
    o.material=xray&&value>0?cut:m
    o.visible=!xray||value<1
  }
  ghost.uniforms.amount.value=Math.pow(1-value,.84)*4.1
  interiorGhost.uniforms.amount.value=ghost.uniforms.amount.value*.3
  shadow.visible=e<.01
  shadow.material.opacity=xray?.36:1
  slide.value=Math.round(100*value);slide.style.setProperty('--value',slide.value+'%');q('output').textContent=slide.value+'%'
 }
 const sync=()=>{
   for(const b of all('.modes button'))b.setAttribute('aria-pressed',b.dataset.mode===mode)
   q('label').textContent=mode==='xray'?'Transparency':mode==='explode'?'Separation':mode==='wings'?'Wing opening':'Door opening'
   player.setAttribute('aria-pressed',playing);player.setAttribute('aria-label',playing?'Pause':value>.99?'Close':'Play')
   $('orbit').setAttribute('aria-pressed',auto)
 }
 function stop(){playing=false;transition=null;sync()}
 function tween(to,duration){
    transition={from:value,to,start:0,duration};playing=true;sync();request()
 }
 function select(next){
   stop();const same=next===mode
   mode=next;value=next==='xray'?.8:next==='body'?0:same?value:0
   if(!same)home()
   if(next!=='xray'&&next!=='body'){
     const goal=value>=.99?0:1
     if(motion.matches)value=goal
     else tween(goal,next==='explode'?1350:2050)
   }
   sync();posing();request()
 }
 for(const b of all('[data-mode]'))b.onclick=()=>select(b.dataset.mode)
 slide.oninput=()=>{stop();if(mode==='body'){mode='open';home()}value=slide.value/100;sync();posing();request()}
 player.onclick=()=>{
   if(playing){stop();return}
   if(mode==='body'){mode='open';home()}
   const to=value>=.99?0:1
   if(motion.matches){value=to;posing();sync();request()}
   else tween(to,Math.max(320,Math.abs(value-to)*(mode==='xray'?1650:2850)))
 }
 $('reset').onclick=()=>{auto=false;home();sync()}
 $('orbit').onclick=()=>{auto=!auto;sync();request()}
 controls.addEventListener('start',()=>{if(auto){auto=false;sync()}})
 $('info').onclick=()=>{$('about').showModal()}
 $('close').onclick=()=>$('about').close()
 $('expand').hidden=!document.fullscreenEnabled
 $('expand').onclick=async()=>{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}
 const up=new V(0,1,0)
 draw=t=>{
   const dt=clamp((t-last)/1000,0,.06);last=t
   if(transition){
      if(!transition.start)transition.start=t
      const p=clamp((t-transition.start)/transition.duration,0,1)
      value=T.MathUtils.lerp(transition.from,transition.to,smooth(p))
      posing()
      if(p===1)stop()
   }
   if(auto){camera.position.sub(controls.target).applyAxisAngle(up,-.27*dt).add(controls.target);controls.update()}
   renderer.render(scene,camera)
   if(auto||playing)request()
 }
 posing();fit();draw(performance.now())
 loaded=true
 new ResizeObserver(()=>fit()).observe(canvas)
 load.hidden=true;document.body.dataset.ready='true'
}
init().catch(e=>{console.error(e);load.textContent='The 3D viewer requires WebGL 2. Open it in a recent browser.'})
