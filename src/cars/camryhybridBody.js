import * as T from 'three'
import {importedLiner} from './cockpitLiners.js'
import {loadBody} from './importedBody.js'

// Adapted Ddiaz Design XV80, CC BY-NC-SA 4.0. See public/camryhybrid/CREDITS.txt.
// The importer separates actual connected panels. No second procedural body
// or generic interior is superimposed on the model.
const parts={
  hood:['Hood',[-.69,1.24,0]],
  nose:['Front bumper and grille',[-1.17,.16,0]],
  back:['Rear bumper and lower valance',[1.12,.03,0]],
  trunk:['Trunk lid and rear emblem',[.92,1.14,0]],
  windscreen:['Windshield',[-.58,1.58,0]],
  rearGlass:['Rear glass',[.55,1.58,0]],
  roof:['Roof panel',[0,1.86,0]],
  moon:['Sliding moonroof',[0,2.3,0]],
  cowl:['Wipers and cowl',[-.64,.86,0]],
  floorpan:['Underbody and wheel housings',[0,-.88,0]],
  dash:['Dashboard and digital instruments',[-.44,1.03,0],'cab'],
  steering:['Steering wheel and controls',[-.12,.85,.61],'cab'],
  console:['Center console',[0,.94,0],'cab'],
  pedals:['Pedals',[-.31,.55,.41],'cab'],
  selector:['Gear selector',[-.13,1.32,0],'cab'],
  cargo:['Trunk liner and storage',[1.29,.78,0],'cab'],
  liner:['Interior trim and headliner',[0,.42,0],'cab'],
  floor:['Floor mats',[0,-.51,0],'cab'],
  bench:['Rear seats and armrest',[.51,1.09,0],'cab'],
}
for(const s of [-1,1]){
  const side=s===1?'Left ':'Right ',suffix=s===1?'L':'R'
  parts['fender'+suffix]=[side+'front fender',[-.42,.33,s*1.16]]
  parts['sill'+suffix]=[side+'rocker panel',[0,-.27,s*.96]]
  parts['body'+suffix]=[side+'pillars and quarter panel',[.25,.62,s*.77]]
  parts['mirror'+suffix]=[side+'side mirror',[-.66,.46,s*1.99]]
  parts['head'+suffix]=[side+'headlight',[-1.05,.63,s*.64]]
  parts['tail'+suffix]=[side+'tail light',[1.21,.46,s*.71]]
  parts['seat'+suffix]=[side+'front seat',[-.05,1.27,s*.25],'cab']
  for(const f of [-1,1]){
    const label=side+(f===1?'rear ':'front '),key=suffix+(f===1?'R':'F')
    parts['door'+key]=[label+'door',[f*.21,.36,s*1.75]]
    parts['card'+key]=[label+'door card',[f*.18,.31,s*1.22],'cab']
    parts['glass'+key]=[label+'door glass',[f*.24,.99,s*1.5]]
  }
}

// Color, metalness and roughness. Keep the source's caramel leather and
// dark wheel inserts. Lens materials use alpha instead of a transmission pass.
function finishes({decals=null}){
  const cache=new Map()
  function material(color,metalness=.04,roughness=.53,options={}){
    return new T.MeshStandardMaterial({color,metalness,roughness,side:T.DoubleSide,
      forceSinglePass:true,...options})
  }
  const special={
    0:material(0x536d78,.52,.21,{name:'Metallic pearl'}),
    5:material(0xffffff,.08,.41,{map:decals,alphaTest:.28,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}),
    6:material(0xe4f3ff,.33,.24,{emissive:0xa9c3d8}),
    8:material(0xe1eaf5,.22,.17,{emissive:0x72818f}),
    23:material(0xc3ced7,.96,.08),
    32:material(0xba100c,.1,.28,{emissive:0xac0705}),
    33:material(0xf0f4f8,.74,.22),
    68:material(0x24272b,0,.87,{name:'Donor tire'}),
  }
  special[0].userData.bodyPaint=true
  special[27]=special[0]
  for(const [id,color,opacity] of [
    [7,0x384555,.21],[11,0x10212e,.67],[14,0x9f0710,.78],
    [34,0xf48520,.6],[42,0x27394e,.32],[69,0x0e1921,.79],
  ])special[id]=material(color,.19,.12,{opacity,transparent:true,depthWrite:false})
  for(const [ids,params] of [
    [[1,13,20,36,58],[0x101419,.1,.27]],[[2,9,24,31,51,61],[0x202329,.02,.78]],
    [[3,4,16,28,48,59,65],[0xc5cbd2,.91,.23]],[[10,12,66],[0x30363c,.14,.26]],
    [[15,18,44,54,55,60],[0xae6941,.015,.65,{name:'Caramel leather'}]],
    [[17,19,21,25,37,38,39,41,43,49,53,56,57,62],[0x292d31,.06,.54]],
    [[22,35,40,50,52],[0xcacdd2,.05,.49]],[[26,46,63],[0xb0100f,.12,.32]],
    [[29,30,47],[0x838a90,.7,.39]],[[45],[0x0061ae,.16,.34]],[[67],[0x404a52,.7,.3]]
  ]){
    const finish=material(...params)
    for(const id of ids)cache.set(id,finish)
  }
  return id=>special[id]??cache.get(id)
}

export async function camryBody(){
  const {groups,dispose}=await loadBody('camryhybrid/camry-v1.bin',{decals:'decals.png'},finishes)
  importedLiner(groups.get('floor'),'camryhybrid')
  // Keep the original XSE face, valve and barrel, mounted on the stock
  // 235-section tire. Normalize the imported flange width about the hub.
  const wheel=new T.Group()
  for(const mesh of groups.get('wheel').children)
    if(mesh.material.name!=='Donor tire')wheel.add(mesh.clone())
  const box=new T.Box3().setFromObject(wheel,true)
  wheel.scale.z=(8*.0254+.014)/(box.max.z-box.min.z)
  wheel.position.z=-.5*(box.max.z+box.min.z)*wheel.scale.z
  return {
    wheel,
    exterior({part}){
      for(const [key,assembly] of groups){
        if(key==='wheel')continue
        const [name,offset,system='body']=parts[key]
        const section=part(name,system,offset)
        if(key==='nose')section.add(...assembly.children)
        else section.add(assembly)
      }
    },
    dispose
  }
}
