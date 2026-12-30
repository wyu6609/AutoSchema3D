// 2021 Tesla Model X Plaid by geyges. See public/modelx/CREDITS.txt.
import {Group,MeshBasicMaterial,Vector3} from 'three'
import {builder,curve,material,seq} from './bodyKit.js'
import {importedPanels} from './importedPanels.js'
import {plaidCabin} from './plaidCabin.js'
import {plaidPanels} from './plaidMotion.js'
import {separatePlaidLights} from './plaidLights.js'
import {moveIslands} from './fleetFit.js'

const parts={
  shell:['Body shell and wheel arches',[0,.36,0]],
  screen:['Panoramic windshield',[-.21,.94,0]],
  hood:['Sculpted hood and leading edge',[-.62,.89,0]],
  frunk:['Moulded front luggage tub',[-.52,.28,0]],
  nose:['Front fascia emblem',[-.75,.17,0]],
  hatch:['Rear liftgate and swept deck',[.67,.99,0]],
  plate:['Liftgate trim and license plate',[.78,.61,0]],
  hatchLamp:['Liftgate high-mounted rear light',[.94,.52,0]],
  backlight:['Liftgate rear glass',[.58,1.08,0]],
  port:['Left charge door',[.47,.55,.97]],
  inlet:['Rear left charging socket',[.51,.35,.64]],
}
for(const [key,side,s] of [['L','Driver',1],['R','Passenger',-1]]){
  parts['front'+key]=[side+' front door',[-.32,.19,1.18*s]]
  parts['frontCard'+key]=[side+' front door card',[-.26,.31,1.21*s]]
  parts['mirror'+key]=[side+' side mirror',[-.41,.44,1.52*s]]
  parts['frontGlass'+key]=[side+' front frameless glass',[-.26,.49,1.19*s]]
  parts['rear'+key]=[side+' falcon wing rear door',[.42,.18,1.18*s]]
  parts['rearCard'+key]=[side+' falcon wing rear door card',[.34,.32,1.21*s]]
  parts['rearGlass'+key]=[side+' falcon wing glass',[.36,.52,1.17*s]]
  parts['roof'+key]=[side+' falcon wing roof',[.12,.98,.61*s]]
  parts['quarter'+key]=[side+' rear quarter glass',[.38,.62,.88*s]]
  parts['head'+key]=[side+' LED headlight',[-.82,.35,.56*s]]
  parts['tail'+key]=[side+' LED tail light',[.82,.35,.56*s]]
}
function finishes(){
  const paint=material('Metallic pearl',0x103f95,.57,.21)
  paint.userData.bodyPaint=true
  return {
    paint,
    black:material('Black trim',0x1b2025,.18,.42),
    trim:material('Satin black trim',0x47505a,.16,.46),
    grille:material('Speaker grille',0x13171e,.23,.56),
    carbon:material('Carbon trim',0x31353b,.43,.31),
    metal:material('Brushed trim',0xa6b0b8,.68,.27),
    chrome:material('Polished metal',0xe1e5ea,.81,.19),
    leather:material('Soft black leather',0x1d2025,.035,.57),
    liner:material('Cargo liner',0x24262b,.01,.82),
    ivory:material('Ivory leather',0xf7f5ec,.025,.61),
    red:material('Reflector',0xb00e19,.21,.29),
    glass:material('Laminated windshield',0x1f3549,.32,.09,0,.51),
    privacy:material('Tinted glass',0x152738,.37,.10,0,.76),
    roofGlass:material('Panoramic glass',0x101c2a,.38,.11,0,.88),
    lens:material('Clear polycarbonate',0x7994a9,.24,.1,0,.14),
    led:new MeshBasicMaterial({name:'LED signature',toneMapped:false}),
    lamp:material('Headlamp reflector',0xffffff,.19,.31),
    inlet:material('Charging port',0xffffff,.15,.39),
    plate:material('License plate',0xffffff,.11,.42),
    badge:material('Plaid badge',0xffffff,.46,.23),
  }
}

// Retain the functional instrument cluster, animated steering, camera clearances
// and seats. The imported door cards and luggage tub replace their old meshes.
function cabin({part,...options}){
  const unused=new Group(),liners=[]
  plaidCabin({...options,part(name,system,offset){
    if(!/door card|falcon wing hinge|front luggage tub/.test(name)){
      const group=part(name,system,offset)
      if(/rear wheelhouse liner|Rear cargo floor/.test(name))liners.push(group)
      return group
    }
    const group=new Group()
    unused.add(group)
    return group
  }})
  unused.traverse(mesh=>mesh.geometry?.dispose())
  // Taper the cargo sides behind the donor's swept rear door aperture.
  for(const group of liners)for(const {geometry} of group.children){
    const p=geometry.attributes.position
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),y=p.getY(i)
      const upper=curve(.74,1.12,y),z=p.getZ(i)
      const arch=1-curve(.355,.515,Math.abs(x-1.4825))
      const inset=.15*arch*(1-upper)+.11*upper
      p.setZ(i,z*(1-inset))
      if(/wheelhouse/.test(group.name))p.setX(i,x+.44*curve(.625,1.105,y)*(1-curve(1.065,1.94,x)))
    }
    geometry.computeVertexNormals()
  }
}

function wheelhouses(part){
  const {begin,skin,finish}=builder(part)
  const liner=material('Wheel arch liner',0x17181b,.03,.85)
  for(const s of [1,-1]){
    begin((s>0?'Driver':'Passenger')+' wheel arch liners',[0,.16,.89*s])
    for(const x of [-1.4825,1.4825]){
      const arch=[[x+.425,.17],...seq(46,t=>[x+.425*Math.cos(Math.PI*t),.375+.412*Math.sin(Math.PI*t)]),[x-.425,.17]]
      skin(liner,arch.map(([u,y])=>[[u,y,.645*s],[u,y,.935*s]]))
      skin(liner,arch.slice(1,-1).map(([u,y])=>[[u,y,.645*s],[u,.17,.645*s]]))
    }
  }
  finish()
}

// The socket is part of the converted quarter panel. End the schematic harness
// behind its recess rather than adding a second socket on top of the first.
export function modelXCharger(item){
  const charge=item('Onboard charger and high voltage harness','charging',[.51,.35,.64])
  charge.box(0x89929a,[1.1025,.476,.46],[.31,.128,.27],.014)
  charge.box(0x181a20,[2.11,.963,.815],[.131,.09,.058],.012)
  const path=[[1.0705,.427,.217],[1.1025,.486,.46],[1.58,.58,.58],[2.11,.963,.797]]
  charge.userData.chargePath=path
  charge.path(0xff791e,path,.014,18,8)
}

// Keep the same two-link motion and chapter timing as the shared Plaid rig.
// The imported roof pin sits closer to the centreline. Translate both leaves
// together so the second hinge remains coincident throughout the motion.
function panels(parts){
  const motion=plaidPanels(parts)
  const moving=parts.filter(p=>/falcon wing|front door|front frameless glass|side mirror|liftgate|^Sculpted hood|^Left charge door/i.test(p.name))
  const roof=Object.fromEntries(moving.filter(p=>/falcon wing roof/.test(p.name)).map(p=>[p.name.split(' ')[0],p.group]))
  const delta=new Vector3(),turned=new Vector3()
  function set(values){
    if(!values)return
    motion.set(values)
    for(const {name,group} of moving){
      const side=name.split(' ')[0],s=side==='Driver'?1:-1
      let rotation=group.quaternion
      if(/falcon wing/.test(name)){
        delta.set(.1205,-.0137,-s*.059)
        rotation=roof[side].quaternion
      }else if(/liftgate/i.test(name))delta.set(.0125,-.0077,0)
      else if(name.startsWith('Sculpted hood'))delta.set(-.0525,-.0637,0)
      else if(name==='Left charge door')delta.set(.0595,-.0347,-.028)
      else delta.set(.1065,-.1237,s*.005)
      group.position.add(delta).sub(turned.copy(delta).applyQuaternion(rotation))
      group.updateMatrix()
    }
  }
  return {...motion,set}
}
export async function loadModelXBody(report,signal){
  const materials=finishes()
  const install=await importedPanels('./modelx/geometry.dat',parts,materials,undefined,report,signal)
  if(!install)return
  function exterior({part}){
    wheelhouses(part)
    const groups=new Map()
    install({part(name,system,offset){
      if(/door card|luggage tub/.test(name))system='cab'
      if(name==='Rear left charging socket')system='charging'
      const group=part(name,system,offset)
      groups.set(name,group)
      return group
    }})
    separatePlaidLights(part,groups,true)
    // The bumper shares coincident seam vertices with the front fenders.
    // Follow the original indexed islands so neither arch comes off with it.
    const shell=groups.get(parts.shell[0])
    const bumper=part('Front bumper','body',parts.shell[1])
    const grille=part('Front grille','body',parts.shell[1])
    const lip=part('Front splitter','body',parts.shell[1])
    moveIslands(shell,lip,materials.paint,({max})=>max.x< -1.6&&max.y<.29,{weld:false})
    moveIslands(shell,grille,materials.trim,({max})=>max.x< -2.22&&max.y<.46)
    moveIslands(shell,bumper,null,({min,max})=>max.x< -1.6&&min.x< -2,{weld:false})
    for(const panel of [bumper,grille,lip])for(const mesh of panel.children)mesh.name=panel.name
    const screen=groups.get('Panoramic windshield')
    const roof=screen.children.find(mesh=>mesh.material.name==='Panoramic glass')
    roof.name='Roof glass'
    part(roof.name,'body',[.18,1.22,0]).add(roof)
  }
  return {cabin,exterior,panels}
}
