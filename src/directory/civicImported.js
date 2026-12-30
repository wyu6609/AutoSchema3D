import * as T from 'three'
import {importedLiner} from '../cars/cockpitLiners.js'
import {loadBody} from '../cars/importedBody.js'
import {moveIslands} from '../cars/fleetFit.js'

// ItsDiyor's Civic sedan, adapted for the LX. See public/civic/CREDITS.txt.
// Preserve the catalog car's existing engine, chassis, suspension and wheels.
const parts={
  hood:['Hood',[-.68,1.21,0]],
  nose:['Front bumper and grille',[-1.16,.15,0]],
  back:['Rear bumper and valance',[1.04,-.07,0]],
  trunk:['Trunk lid and emblem',[.92,1.05,0]],
  roof:['Roof panel',[0,1.91,0]],
  antenna:['Shark fin antenna',[.33,2.26,0]],
  windscreen:['Windshield',[-.51,1.53,0]],
  rearGlass:['Rear glass',[.51,1.56,0]],
  cowl:['Cowl and wiper arms',[-.58,.72,0]],
  headliner:['Headliner and sun visors',[0,1.46,0],'cab'],
  liner:['Carpet and cabin trim',[0,-.63,0],'cab'],
  cargo:['Trunk lining',[1.19,.6,0],'cab'],
  dash:['Dashboard and instruments',[-.48,.93,0],'cab'],
  console:['Center console and gear selector',[0,.69,0],'cab'],
  steering:['Steering wheel and controls',[-.21,.68,.62],'cab'],
  bench:['Rear seats and belts',[.55,.86,0],'cab'],
}
for(const s of [-1,1]){
  const side=s>0?'Left ':'Right ',key=s>0?'L':'R'
  parts['fender'+key]=[side+'front fender',[-.45,.32,s*1.08]]
  parts['sill'+key]=[side+'side sill',[0,-.19,s*1.03]]
  parts['quarter'+key]=[side+'rear quarter window',[.57,.65,s*.94]]
  parts['body'+key]=[side+'pillars and quarter panel',[.27,.64,s*.64]]
  parts['pillar'+key]=[side+'pillar trim',[.08,.32,s*.52],'cab']
  parts['mirror'+key]=[side+'mirror',[-.57,.41,s*2.02]]
  parts['head'+key]=[side+'headlight',[-1.04,.55,s*.64]]
  parts['tail'+key]=[side+'tail light',[1.16,.4,s*.68]]
  parts['seat'+key]=[side+'front seat',[-.08,1.05,s*.24],'cab']
  for(const f of [-1,1]){
    const label=side+(f<0?'front ':'rear '),d=key+(f<0?'F':'R')
    parts['door'+d]=[label+'door',[f*.17,.32,s*1.65]]
    parts['handle'+d]=[label+'handle',[f*.17,.35,s*2.05]]
    parts['window'+d]=[label+'door glass',[f*.2,.88,s*1.48]]
    parts['trim'+d]=[label+'door trim',[f*.17,.21,s*1.08],'cab']
  }
}
function finishes({doors=null,lights=null,cockpit=null,seats=null}){
  const material=(color,metalness=.04,roughness=.56,options={})=>
    new T.MeshStandardMaterial({color,metalness,roughness,side:T.DoubleSide,forceSinglePass:true,...options})
  const paint=material(0x8393a1,.48,.22,{name:'Metallic pearl'})
  paint.userData.bodyPaint=true
  const glass=(color,opacity)=>material(color,.08,.19,{envMapIntensity:.65,transparent:true,depthWrite:false,opacity})
  const table={
    5:material(0x5d6166),
    6:paint,
    7:material(0x151a20,.15,.42),
    8:material(0x222a32,.12,.24),
    9:material(0xb3becb,.97,.07),
    10:glass(0x122435,.65),
    11:material(0xffffff,.04,.6,{map:doors}),
    12:material(0xccced1,.91,.23),
    13:material(0xc01018,.33,.21,{emissive:0x460101}),
    14:material(0x6c090f,.26,.23),
    16:material(0xffffff,.04,.55,{map:lights}),
    17:material(0xe79021,.24,.33),
    18:glass(0x7f8994,.25),
    19:material(0xffffff,.03,.61,{map:cockpit}),
    20:material(0xe1e6ea,.89,.19),
    21:paint,
    22:material(0xb4b9be,.47,.23),
    23:material(0xf0f5ff,.1,.16,{emissive:0xc2d9ef}),
    24:material(0xc3c6c9,.58,.37),
    27:material(0xffffff,.02,.78,{name:'Seat fabric',map:seats}),
    30:material(0x070809,0,.91)
  }
  return (id,key)=>key==='roof'||key==='antenna'||key.startsWith('handle')?paint:table[id]
}

export async function importedCivic(){
  const {groups,dispose}=await loadBody('civic/civic-v1.bin',{
    doors:'doors.png',lights:'lights.png',cockpit:'cockpit.png',seats:'seats.png'
  },finishes)
  // The seal at the base of the rear glass was packed with the right
  // quarter window. Only the seal extends across the centreline.
  moveIslands(groups.get('quarterR'),groups.get('rearGlass'),null,({min,max})=>min.z<0&&max.z>0)
  importedLiner(groups.get('liner'),'civic')
  return {dispose,exterior({part}){
    for(const [key,assembly] of groups){
      const [name,offset,system='body']=parts[key]
      const section=part(name,system,offset)
      if(key==='nose')section.add(...assembly.children)
      else section.add(assembly)
    }
  }}
}
