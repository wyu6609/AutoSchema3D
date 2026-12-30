import {Vector3} from 'three'

// Use the object names from Toyota_Camry_TRD_full_model.blend. Separate
// glazing, mirror assemblies and door cards keep the original panel seams.
function section(name){
  const door=name.match(/^(?:door(?:Handle|Card|Jamb)?|speakerDoor|glass)([LR])([FR])(?:Int|Custom)?$/)
  if(door){
    const part=door[2]==='F'?'front':'rear'
    if(name.endsWith('Int'))return // the exterior glass draws on both sides
    if(name.startsWith('glass'))return 'pane'+part+door[1]
    if(/doorCard|speakerDoor/.test(name))return 'card'+part+door[1]
    return part+door[1]
  }
  if(/^(glasswingMirror|wingMirror|mirrorBase)/.test(name))return 'mirror'+name.at(-1)
  if(/^headlight|^foglight|^(?:glass|lens)[LR][HF]L$/.test(name))return 'head*'
  if(/^(glassCHMSL|taillightCHMSL|glassBumperR|bumperRSideMarker)/.test(name))return 'tail*'
  if(/^(glassCTL|taillightC)/.test(name))return 'lidLamp*'
  if(/^taillight|^(?:glass|lens)[LR]TL$/.test(name))return 'tail*'
  if(name==='glassF')return 'windshield'
  if(name==='glassR')return 'backlight'
  if(name==='wing')return 'wing'
  if(/^hood/.test(name))return 'hood'
  if(/^trunkBay|^doorSill|^engineBay|^wiper|^body/.test(name))return 'shell'
  if(/^trunkLinerPiston/.test(name))return
  if(/^trunk|^Platelight/.test(name))return 'lid'
  if(/^bumperF|^grille/.test(name))return 'nose'
  if(/^bumperR/.test(name))return 'bumper'
  if(/^fenders/.test(name))return 'fender*'
  if(/^skirt/.test(name))return name
  if(/^steering|^paddleShifter/.test(name))return 'steering'
  if(/^rearSeats/.test(name))return 'bench'
  if(/^seat/.test(name))return 'seat*'
  if(/^centerConsole|^shifter/.test(name))return 'console'
  if(/^dash|^centerStack|^gauge|^glassGauge|^speed|^tach|^temp|^fuel|^vents/.test(name))return 'dash'
  if(/^floor|^pedal|^pillar|^speakers|^parcel|^rearview|^overhead|^visors/.test(name))return 'cabin'
  // The interactive platform provides the wheels, brakes, exhaust and subframes.
}

// The front radar cover is a plain oval in the export. Fit the same emblem
// as the deck to its curved face, leaving the lower model lettering behind.
function frontEmblem(p,add,silver){
  const {ix,pos,norm}=p,badge={...p,pos:pos.slice(),norm:norm.slice()}
  const n=new Vector3(),scale=1.30
  for(let i=0;i<pos.length;i+=3){
    const y=(pos[i+1]-.975)*scale,z=-pos[i+2]*scale
    badge.pos[i]=-2.395+.085*y+.82*y*y+.47*z*z-(pos[i]-2.3985)
    badge.pos[i+1]=.635+y
    badge.pos[i+2]=z
    const nx=norm[i]
    n.set(-nx,norm[i+1]/scale+(.085+1.64*y)*nx,-norm[i+2]/scale+.94*z*nx)
      .normalize().toArray(badge.norm,i)
  }
  for(let i=0;i<ix.length;i+=3){
    if(pos[3*ix[i]+1]>.92)add('nose',silver,badge,ix[i],ix[i+1],ix[i+2])
  }
}

export function camryTRD(d,finishes){
  const black=[.008,.009,.012,1],satin=[.022,.024,.028,1]
  let next=d.materials.length
  const finish=opts=>{
    const i=next++
    finishes[i]={color:black,metal:.27,rough:.25,...opts}
    return i
  }
  const gloss=finish({rough:.17}),trim=finish({color:satin,rough:.46})
  const red=finish({color:[.42,.002,.006,1],emission:[.19,.001,.002]})
  const lens=finish({color:[.42,.002,.006,.55],alpha:'BLEND',rough:.16})
  const clear=finish({color:[.14,.16,.2,.24],alpha:'BLEND',rough:.14})
  const led=finish({color:[.65,.71,.8,1],emission:[.42,.47,.54]})
  const silver=finish({color:[.61,.63,.67,1],metal:.87,rough:.18})
  const accent=finish({color:[.58,.003,.007,1],metal:.2,rough:.5})
  const metal=finish({color:[.22,.24,.26,1],metal:.73,rough:.34})
  function surface(group,material,original,name){
    if(group==='wing'||material==='carPaint_secondary')return gloss
    if(name==='bumperFBadge')return gloss
    if(name==='rearviewMirror')return trim
    if(name==='trunkBadge'&&material.startsWith('Material__60'))return red
    if((group==='nose'||group.startsWith('skirt'))&&material==='plastic_mgl')return accent
    if(group==='bumper'&&material==='Material__30')return red
    if(group==='backlight'&&material==='Material__63')return clear
    if(/^(?:tail|lidLamp)/.test(group)){
      if(/gls_colored|gls_ML/.test(material))return lens
      if(/lights|lightbulb/.test(material))return red
      if(/gls_clear/.test(material))return clear
    }
    if(group==='head*'){
      if(/gls_lightbulb|lights_smooth/.test(material))return led
      if(/gls_/.test(material))return clear
    }
    if(/mirrorleft|mirrorright|chrome|metal_smooth/.test(material))return silver
    if(/metal_satin|steel/.test(material))return metal
    if(/stitch|Stitch/.test(material))return accent
    if(/rubbertrim|backfacingGeo|undercarriage/.test(material))return trim
    return original
  }
  return (p,add)=>{
    const name=d.meshes[p.mesh].name.split('_')[0]
    const group=section(name)
    if(!group)return
    const material=d.materials[p.mat].name
    if(material==='undercarriage'&&/^(body|fenders)$/.test(name))return
    if(name==='trunkBadge'&&material.startsWith('chrome'))frontEmblem(p,add,silver)
    const mat=surface(group,material,p.mat,name)
    const {ix,pos}=p,split=group.endsWith('*'),base=group.slice(0,-1)
    for(let i=0;i<ix.length;i+=3){
      const a=ix[i],b=ix[i+1],c=ix[i+2]
      const z=pos[a*3+2]+pos[b*3+2]+pos[c*3+2]
      add(split?base+(z>=0?'L':'R'):group,mat,p,a,b,c)
    }
  }
}
