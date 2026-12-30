import {Group} from 'three'
import {moveIslands} from './fleetFit.js'

// A donor can pack the lamp lens into the fascia's glass batch, and
// divide a continuous LED strip between both corners. Recover whole
// connected pieces in closed-car coordinates (metres), never plane-cut
// a lens. Keep hatch ownership separate from the exploded assemblies.
const centered=(b,r)=>b.min.z> -r&&b.max.z<r

export function fitLights(id,groups,names,materials,finishes){
  const glass=[...materials].filter(([k])=>finishes[k].window).map(([,m])=>m)
  const take=(from,to,material,select,hatch=false)=>{
    const dest=groups.get(to)??new Group(),start=dest.children.length
    moveIslands(groups.get(from),dest,material,select)
    if(dest.children.length===start)return
    if(hatch)for(const mesh of dest.children.slice(start))mesh.userData.door='hatch'
    groups.set(to,dest)
  }
  const move=(from,to,k,select,hatch)=>{
    if(materials.has(k))take(from,to,materials.get(k),select,hatch)
  }
  const strip=(to,select,hatch)=>{
    for(const side of ['L','R'])take('tail'+side,to,null,select,hatch)
  }
  names.bridge??=['Full width rear LED tail light',[1.42,.86,0]]
  names.stop??=['High-mounted rear light',[.82,1.15,0]]
  names.lowLamp=['Center rear light',[1.64,.27,0]]

  // Grille emblems, lettering and number plate lights stay on their panels.
  const plateHeight={ls500h:1.05,gryaris:1.05,civictyper:.9,amggt3:.8,fk8:1.05,m2:1.05}[id]
  for(const side of ['L','R']){
    if(['ls500h','sienna','gryaris','raptor'].includes(id)){
      take('head'+side,'nose',null,b=>centered(b,id==='raptor'?.3:.12))
    }
    if(plateHeight){
      take('tail'+side,'lid',null,b=>centered(b,id==='amggt3'?.35:.19)&&b.min.y>.7&&b.max.y<plateHeight)
    }
    if(id==='zr1'||id==='gt3rs')take('tail'+side,'bumper',null,b=>centered(b,.17)&&b.max.y<.61)
  }

  if(id==='rs7r')strip('bridge',b=>centered(b,.6)&&b.min.x>2.34&&b.min.y>.74,true)
  if(id==='is350'||id==='is500')strip('bridge',b=>centered(b,.61)&&b.min.x>2.18&&b.min.y>.78,true)
  if(id==='seal'){
    strip('bridge',b=>centered(b,.63)&&b.min.y>.84,true)
    move('lid','bridge',1,b=>b.min.x>2.2&&b.max.y<1,true)
    move('lid','bridge',20,b=>b.min.x>2.2,true)
    move('lid','stop',18,b=>b.min.y>1.13)
  }
  if(id==='bz4x')strip('bridge',b=>centered(b,.626)&&b.min.y>1.148&&b.min.x>2.22,true)
  if(id==='nx350h'){
    strip('bridge',b=>centered(b,.59)&&b.min.y>1.083&&b.min.x>2.09,true)
    move('lid','stop',17,b=>b.min.y>1.46,true)
  }
  if(id==='civictyper')strip('bridge',b=>centered(b,.34)&&b.min.y>.94,true)
  if(id==='gx550'){
    move('lid','bridge',0,b=>b.max.y<1.2,true)
    move('lid','stop',0,b=>b.min.y>1.75,true)
    move('tailR','backlight',5,b=>b.min.y>1.6)
  }

  if(['sienna','grcorolla','gryaris','everest'].includes(id))strip('stop',b=>b.min.y>1.25&&centered(b,.2),true)
  if(id==='gt3rs')strip('stop',b=>b.min.y>.94&&centered(b,.4),true)
  if(id==='camry'||id==='fk8')strip('stop',b=>b.min.y>1.07&&centered(b,.16),id==='fk8')
  if(id==='zr1')strip('stop',b=>b.min.y>.93&&centered(b,.11))
  if(id==='amggt3')strip('stop',b=>b.min.y>.8&&centered(b,.17),true)
  if(id==='fk8')move('lid','stop',26,b=>b.min.y>1.06&&b.min.x>2,true)
  if(id==='zr1')move('bumper','stop',5,b=>b.min.y>.93&&centered(b,.11))
  if(id==='captiva'){
    strip('lowLamp',b=>b.max.y<.67&&b.max.z-b.min.z>.8)
    move('lid','stop',40,b=>b.min.y>1.56&&centered(b,.18),true)
  }
  if(id==='gryaris'||id==='elantran')strip('lowLamp',b=>b.max.y<.4&&centered(b,.13))

  // A single material can supply the windshield, fixed side panes and
  // clear lamp covers. Match outboard islands only, leaving the central
  // grille badge, plate lights and rear glazing with their owners.
  for(const side of ['L','R']){
    const outboard=(b,r)=>(side==='L'?b.min.z:-b.max.z)>r
    const head='head'+side,tail='tail'+side
    for(const material of glass){
      take('shell','quarter'+side,material,b=>outboard(b,.56)&&b.min.x>.45&&b.max.y>1.06&&
        b.max.y-b.min.y>.08&&b.max.x-b.min.x>.1&&(side==='L'?b.max.z:-b.min.z)>.65)
      for(const from of ['nose','shell','fender'+side]){
        take(from,head,material,b=>b.max.x< -1.4&&outboard(b,.25))
      }
      take('bumper',tail,material,b=>b.min.x>1.6&&b.max.y<1.2&&outboard(b,.25))
      take('lid',tail,material,b=>b.min.x>1.7&&b.max.y<1.18&&outboard(b,.3),true)
    }
    if(id==='grcorolla')move('nose',head,14,b=>outboard(b,.72))
    if(id==='gx550')move('nose',head,8,b=>outboard(b,.7))
    if(id==='nx350h')move('bumper',tail,17,b=>b.min.y>1&&outboard(b,.75))
    if(id==='seal'){
      move('nose',head,18,b=>outboard(b,.8))
      for(const from of ['shell','bumper'])move(from,tail,20,b=>outboard(b,.8))
    }
  }
}
