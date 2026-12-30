// BMW M5 CS (F90) by fvrenbld, CC BY 4.0. See public/f90/CREDITS.txt and
// tools/import-f90.py. Only the bodywork is sourced from the CS model.
import * as T from 'three'
import {builder,material,seq} from './bodyKit.js'
import {importedPanels} from './importedPanels.js'
import {moveIslands} from './fleetFit.js'

const parts={
  shell:['Body shell and wheel arches',[0,.45,0]],
  roof:['Roof panel and side frames',[0,1.2,0]],
  aerial:['Roof aerial',[0,1.35,0]],
  backlight:['Rear windshield',[.48,.94,0]],
  screen:['Windshield',[-.45,.95,0]],
  hood:['Bonnet',[-.62,.9,0]],
  trunk:['Trunk lid',[.62,.9,0],[1.946,1.079,0]],
  grille:['Twin kidney grille',[-1.05,.22,0]],
  splitter:['Front splitter',[-.93,-.12,0]],
  diffuser:['Rear diffuser',[1.04,-.12,0]],
}
for(const [side,title,s] of [['L','Driver',1],['R','Passenger',-1]]){
  // Pivot through the painted hinge knuckles. The front door trim includes
  // the mirror stalk, so the outer bounds sit well outside the door skin.
  parts['front'+side]=[title+' front door',[-.37,.38,s*1.18],[-.76,0,s*.87]]
  parts['rear'+side]=[title+' rear door',[.37,.38,s*1.18],[.337,0,s*.89]]
  parts['mirror'+side]=[title+' mirror',[-.41,.61,s*1.53]]
  parts['head'+side]=[title+' adaptive LED headlamp',[-.79,.47,s*.57]]
  parts['tail'+side]=[title+' L-shaped rear lamp',[.8,.48,s*.58]]
}

function finishes(){
  const surface=(color,metalness,roughness,extras)=>new T.MeshStandardMaterial({
    color,metalness,roughness,side:T.DoubleSide,forceSinglePass:true,...extras,
  })
  const glass=(color,opacity)=>surface(color,.27,.12,{transparent:true,opacity,depthWrite:false})
  const paint=surface(0x233f6c,.46,.225,{name:'Metallic pearl'})
  paint.userData.bodyPaint=true
  return {
    paint,
    carbon:surface(0x242830,.45,.29),
    trim:surface(0x161a20,.36,.29),
    liner:surface(0x13161a,.04,.74),
    reflector:surface(0xadb9bf,.83,.21),
    led:surface(0xecf8ff,.14,.22,{emissive:0xc9eeff,emissiveIntensity:1.36}),
    brake:surface(0xcc0016,.23,.24,{emissive:0xe30014,emissiveIntensity:.73}),
    lens:glass(0x97adbc,.16),
    redLens:glass(0xaf0011,.56),
    glass:glass(0x101926,.66),
    windshield:glass(0x152332,.5),
    blue:surface(0x1683c9,.35,.26),
    white:surface(0xf9fafc,.24,.25),
  }
}

function roundel(group,m,at,normal){
  const axis=new T.Vector3(...normal).normalize()
  function disc(radius,depth,material,start=0,length=Math.PI*2){
    const geometry=new T.CircleGeometry(radius,32,start,length)
    const mesh=new T.Mesh(geometry,material)
    mesh.position.set(...at).addScaledVector(axis,depth)
    mesh.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),axis)
    group.add(mesh)
  }
  disc(.045,.004,m.reflector)
  disc(.042,.005,m.trim)
  for(let i=0;i<4;i++)disc(.029,.006,i%2?m.blue:m.white,i*Math.PI/2,Math.PI/2)
}

// Coordinates in millimetres, looking at the lid from behind (+X). Batch
// the enamel, lettering and rolled edges by finish, including the tiny type.
function trunkBadges({begin,skin,panel,bead},m){
  begin('Trunk roundel',parts.trunk[1])
  const center=(u,v,d)=>[(2527+d)/1000,(960+v)/1000,-u/1000]
  const arc=(r,d,a=0,span=2*Math.PI,n=48)=>seq(n,t=>
    center(r*Math.cos(a+t*span),r*Math.sin(a+t*span),d))
  skin(m.reflector,[arc(43,-2),arc(43,4),arc(41,6),arc(39,6)])
  skin(m.trim,[arc(39,6),arc(28,6)])
  skin(m.reflector,[arc(28,6),arc(26.5,6.5)])
  for(let i=0;i<4;i++){
    const quarter=r=>arc(r,6.5,i*Math.PI/2,Math.PI/2,12)
    skin(i%2?m.blue:m.white,[quarter(26.5),quarter(0)])
  }
  const letters=[
    [[-3,-4],[-3,4],[1.5,4],[3,3],[3,1],[1.5,0],[-3,0],[1.5,0],[3,-1],[3,-3],[1.5,-4],[-3,-4]],
    [[-4,-4],[-4,4],[0,-1],[4,4],[4,-4]],
    [[-5,4],[-2.5,-4],[0,1],[2.5,-4],[5,4]],
  ]
  letters.forEach((path,i)=>{
    const a=(1-i)*.66,c=Math.cos(a),s=Math.sin(a)
    bead(m.white,path.map(([u,v])=>center(u*c-(33.5+v)*s,u*s+(33.5+v)*c,6.6)),.00084,5)
  })

  begin('Rear badge and lettering',parts.trunk[1])
  // Follow the measured crown above the right lamp. A flat plaque would
  // disappear into the paint at one end and stand proud at the other.
  const at=(u,v,d)=>[(2482.1-.239*u-.00063*u*u+.06*v+d)/1000,(955+v)/1000,-(510+u)/1000]
  const face=(u,v,d)=>at(u+.43*v,v,d-1)
  const navy=material('Motorsport blue',0x243f98,.25,.22)
  const red=material('Motorsport red',0xe71931,.25,.22)
  for(const [i,color] of [m.blue,navy,red].entries()){
    const u=-66+i*13
    panel(color,[[u,-8],[u+12,-8],[u+12,24],[u,24]],face,5)
  }
  // Black raised M5 with a bright chamfer that remains visible on dark paint.
  for(const path of [
    [[-26,-8],[-26,24],[-12,24],[-4,6],[4,24],[18,24],[18,-8],[8,-8],[8,11],[0,-8],[-8,-8],[-16,11],[-16,-8]],
    [[23,-8],[23,0],[53,0],[55,1],[55,4],[53,5],[23,5],[23,24],[65,24],[65,16],[33,16],[33,12],
      [58,12],[63,10],[65,6],[65,-2],[63,-6],[58,-8]],
  ]){
    panel(m.reflector,path,face,4)
    const mid=path[0][0]<0?-4:44
    const inset=path.map(([u,v])=>[mid+.95*(u-mid),8+.94*(v-8)])
    const ring=(points,d)=>[...points,points[0]].map(([u,v])=>face(u,v,d))
    skin(m.reflector,[ring(path,4),ring(inset,5)])
    panel(m.trim,inset,(u,v)=>face(u,v,5))
  }
  // A separate narrow, curved nameplate carries the smaller Competition script.
  const plaque=(u,v,d)=>at(u+.35*v,v,d)
  const profile=[[-10,-1],[-10,3],[-25,3],[-25,-1]]
  skin(m.trim,profile.map(([v,d])=>seq(12,t=>plaque(-66+130*t,v,d))))
  for(const u of [-66,64])panel(m.trim,profile,(v,d)=>plaque(u,v,d))
  const type={
    C:[[[8,8],[2,8],[0,6],[0,2],[2,0],[8,0]]],
    o:[[[2,6],[0,4],[0,2],[2,0],[6,0],[8,2],[8,4],[6,6],[2,6]]],
    m:[[[0,0],[0,6],[3,6],[4,5],[4,0]],[[4,5],[5,6],[8,6],[8,0]]],
    p:[[[0,-2],[0,6],[6,6],[8,4],[8,2],[6,0],[0,0]]],
    e:[[[0,3],[8,3],[8,5],[6,6],[2,6],[0,4],[0,2],[2,0],[8,0]]],
    t:[[[3,9],[3,1],[4,0],[7,0]],[[0,6],[7,6]]],
    i:[[[4,6],[4,0]],[[4,9],[4,8]]],
    n:[[[0,0],[0,6],[6,6],[8,4],[8,0]]],
  }
  for(const [i,ch] of [...'Competition'].entries()){
    for(const stroke of type[ch])
      bead(m.white,stroke.map(([u,v])=>plaque(-59+i*11+u,-21+v,3.6)),.00073,4)
  }
}

export async function loadF90Exterior(){
  const materials=finishes()
  const build=await importedPanels('./f90/geometry.dat',parts,materials)
  if(!build)return
  return ({part})=>{
    const groups=new Map()
    build({part:(name,...args)=>{
      const group=part(name,...args)
      groups.set(name,group)
      return group
    }})
    // Split the coincident edges along the CS bumper's original seams.
    // Retain the donor offsets outside the full-vehicle exploded view.
    const cover=part('Front bumper cover','body',parts.shell[1])
    moveIslands(groups.get(parts.shell[0]),cover,materials.paint,
      box=>box.max.x < -1.7 && box.max.y < .65,{weld:false})
    // The lower ducts and radiator screen end below the kidney surrounds.
    const intake=part('Lower grille and side intakes','body',parts.grille[1])
    moveIslands(groups.get(parts.grille[0]),intake,null,box=>box.max.y<.49)
    for(const group of [cover,intake])for(const mesh of group.children)mesh.name=group.name

    // The CS shell has recessed pillars, but the brackets between them and
    // the painted door knuckles are absent. Keep the pins on the fixed body.
    const kit=builder(part)
    const {begin,box,rod,finish}=kit
    begin('Door hinge brackets',parts.shell[1])
    for(const side of ['L','R'])for(const row of ['front','rear']){
      const [x,,z]=parts[row+side][2]
      for(const y of row==='front'?[.43,.795]:[.455,.862]){
        box(materials.trim,x,y,z-.029*Math.sign(z),.043,.041,.076)
        rod(materials.carbon,[x,y-.033,z],[x,y+.033,z],.013)
      }
    }
    trunkBadges(kit,materials)
    finish()
    roundel(part('Hood roundel','body',parts.hood[1]),materials,[-2.2205,.7598,0],[-.507,.862,0])
  }
}
