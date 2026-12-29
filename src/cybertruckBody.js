import {BufferGeometry,BufferAttribute,Mesh} from 'three'
import {builder,material} from './cars/bodyKit.js'
import {addWindowPanes} from './cars/panelMotionGlass.js'

// The artist mesh provides the exterior, glass and cargo deck. Keep these
// names aligned with the viewer's headlight, tail lamp and cockpit filters.
const locations={
  hood:['Faceted stainless hood',[-.57,.81,0]],
  facade:['Stainless front fascia',[-.87,.16,0]],
  bumper:['Front lower bumper',[-.98,-.16,0]],
  grille:['Front lower cooling intake',[-1.24,-.31,0]],
  windshield:['Laminated windshield',[-.15,1.09,0]],
  roof:['Panoramic glass roof',[.15,1.31,0]],
  rearview:['Rearview mirror and forward cameras',[-.16,.63,0]],
  wiper:['Windshield wiper',[-.45,1.24,.48]],
  fender:['front stainless fender',[-.49,.40,1.26]],
  quarter:['rear stainless quarter panel',[.60,.40,1.29]],
  frontDoor:['front door',[-.27,.03,1.50]],
  rearDoor:['rear door',[.23,.03,1.49]],
  mirror:['side mirror',[-.43,.32,1.79]],
  frontGlass:['front angular side glass',[-.21,.63,1.35]],
  rearGlass:['rear angular side glass',[.18,.62,1.35]],
  pillar:['roof rail and window pillars',[0,.86,.85]],
  sill:['rocker trim',[0,-.31,1.32]],
  frontArch:['front wheel arch trim',[-.56,.07,1.65]],
  rearArch:['rear wheel arch trim',[.61,.04,1.68]],
  undertray:['Lower aerodynamic shield',[0,-.99,0]],
  backlight:['Rear cab glass',[.58,.74,0]],
  bed:['Cargo bed liner and tie-down rails',[.49,.32,0]],
  cover:['Cargo bed power tonneau cover',[.83,1.03,0]],
  gate:['Stainless tailgate',[1.03,.19,0]],
  rearBumper:['Rear lower bumper',[.87,-.20,0]],
  drl:['White daytime light bar headlight',[-1.14,.41,0]],
  lowBeam:['low beam headlight',[-1.17,.02,.35]],
  tail:['Full width rear LED tail light',[1.28,.49,0]],
  stop:['rear bumper tail light',[1.13,-.06,.25]]
}

function finishes(environment){
  const result={
    steel:material('Brushed stainless steel',0xb2b3b5,.74,.36),
    trim:material('Graphite bumper cladding',0x282b30,.14,.52),
    chrome:material('Polished mirror',0xb8c2d0,.92,.11),
    liner:material('Dark rubber liner',0x131519,.04,.76),
    gloss:material('Gloss black trim',0x111419,.36,.22),
    glass:material('Laminated windshield',0x283749,.23,.13,0,.61),
    privacy:material('Tinted glass',0x132130,.26,.13,0,.77),
    panorama:material('Panoramic glass',0x101d2b,.30,.15,0,.89),
    cover:material('Tonneau cover',0x25282e,.28,.53),
    rail:material('Cargo attachment rail',0x66696c,.68,.33),
    lamp:material('Projector lens',0x5d7289,.48,.16,0x1e2938),
    white:material('Daytime LED',0xf0f9ff,.16,.2,0xc7e3ff),
    red:material('Red reflector',0x8b0513,.3,.19,0x41010a),
    lens:material('Smoked tail light',0x40131c,.36,.20),
    led:material('Rear LED',0xd70c24,.27,.18,0x70010c)
  }
  result.steel.userData.bodyPaint=true
  if(environment)for(const glass of [result.glass,result.privacy,result.panorama]){
    glass.envMap=environment
    glass.envMapIntensity=.41
  }
  return result
}

async function readBody(){
  const path='./cybertruck/geometry.dat'
  // Offline Node test and capture jobs have no document base URL.
  const response=typeof document==='undefined'
    ? new Response(process.getBuiltinModule('fs').readFileSync('public/'+path))
    : await fetch(path)
  if(!response.ok)throw Error('Unable to load Cybertruck body')
  return new Response(response.body.pipeThrough(new DecompressionStream('gzip'))).json()
}

export async function truckBody({part},environment){
  const pieces=await readBody()
  const groups=new Map(),materials=finishes(environment)
  for(const {role,side,finish,points,normals,index} of pieces){
    const key=role+side
    if(!groups.has(key)){
      const [name,[x,y,z]]=locations[role]
      const prefix=side>0?'Driver ':side<0?'Passenger ':''
      groups.set(key,part(prefix+name,'body',[x,y,side?side*z:z]))
    }
    const group=groups.get(key)
    const geometry=new BufferGeometry()
    geometry.setAttribute('position',new BufferAttribute(Float32Array.from(points,v=>v/10000),3))
    geometry.setAttribute('normal',new BufferAttribute(new Int16Array(normals),3,true))
    geometry.setIndex(index)
    const mesh=new Mesh(geometry,materials[finish])
    mesh.name=group.name
    // The triangular light ahead of the front door is fixed to the A pillar.
    if(role==='frontGlass'&&finish==='privacy')addWindowPanes(group,mesh,-.955,'fixed','front')
    else group.add(mesh)
  }
  // The access flap follows the slope of the imported driver-side flare.
  const door=builder(part)
  door.begin('Driver side charge door',[.22,.18,1.12])
  const corners=[[2.12,1.019],[2.176,1.005],[2.267,.868],[2.211,.878]]
  const face=(x,y)=>[x,y,1.000-.44*(x-2.14)-.28*(y-1)]
  door.panel(materials.trim,corners,face)
  door.bead(materials.liner,[...corners,corners[0]].map(([x,y])=>face(x,y)),.0028)
  door.finish()
  // The source has open inboard wheel wells. Add a dark backing between
  // the tyre and the axle so the body never shows daylight above the wheel.
  for(const side of [-1,1])for(const [role,x] of [['frontArch',-1.8175],['rearArch',1.8175]]){
    const plate=new BufferGeometry()
    const profile=[[-.55,.27],[-.55,.59],[-.28,1.02],[.28,1.02],[.55,.59],[.55,.27]]
    plate.setAttribute('position',new BufferAttribute(new Float32Array(profile.flatMap(([u,v])=>[x+u,v,side*.688])),3))
    plate.setIndex([0,1,2,0,2,3,0,3,4,0,4,5])
    plate.computeVertexNormals()
    groups.get(role+side).add(new Mesh(plate,materials.liner))
  }
}
