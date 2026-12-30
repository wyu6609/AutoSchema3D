// Kia K5 2025 by Doniyor 3D, CC BY 4.0. See public/k5/CREDITS.txt.
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {contour,outletSweep} from './k5Outlets.js'
import config from './k5.json' with {type:'json'}
import {importedPanels} from './importedPanels.js'

const parts={
  shell:['Body shell and wheel arches',[0,.45,0]],
  roof:['Roof panel and panoramic glass',[0,1.2,0]],
  backlight:['Rear windshield',[.48,.94,0]],
  screen:['Windshield',[-.45,.95,0]],
  hood:['Bonnet',[-.62,.9,0]],
  trunk:['Trunk lid',[.62,.9,0],[1.88,1.045,0]],
  grille:['Tiger nose grille',[-1.05,.22,0]],
  splitter:['Front bumper and splitter',[-.93,-.12,0]],
  diffuser:['Rear bumper and diffuser',[1.04,-.12,0]],
}
for(const [side,title,s] of [['L','Driver',1],['R','Passenger',-1]]){
  parts['front'+side]=[title+' front door',[-.37,.38,s*1.18],[-.865,0,s*.874]]
  parts['rear'+side]=[title+' rear door',[.37,.38,s*1.18],[.245,0,s*.903]]
  parts['head'+side]=[title+' Star Map LED headlight',[-.89,.454,s*.857]]
  parts['tail'+side]=[title+' Star Map rear lamp',[.89,.432,s*.855]]
}

// Cross-sections run from top to bottom, with the depth rolling
// forward towards either corner of the bumper. All dimensions are metres.
function fascia(rows){
  const vertices=[],indices=[],steps=40
  for(const [x,y,width,sweep] of rows){
    const start=vertices.length/3
    for(let i=0;i<=steps;i++){
      const u=2*i/steps-1
      vertices.push(x-sweep*u*u,y,u*width)
      if(!start||!i)continue
      const a=start+i-steps-2,b=start+i-1
      indices.push(a,a+1,b,b,a+1,b+1)
    }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  return geo
}

// The edge nearest the chrome follows the outlets. The outside of the
// pocket sweeps forward much faster, into the curved corner of the valance.
function outletPocket(side){
  const vertices=[],indices=[]
  // Half-width, half-height, corner radius, depth, outward sweep, rise.
  const sections=[
    [.118,.052,.027,.094,0,0],[.118,.052,.027,.019,0,0],
    [.12,.054,.028,.015,0,0],[.125,.058,.029,.015,0,0],
    [.128,.061,.03,.017,.002,0],[.132,.064,.031,.023,.009,.002],
    [.14,.069,.033,.035,.034,.005],[.152,.073,.038,.056,.073,.011],
    [.168,.076,.041,.10,.127,.022],
  ]
  for(const [w,h,r,depth,sweep,rise] of sections){
    const ring=contour(w,h,r).getPoints(6)
    const start=vertices.length/3
    const count=ring.length-1 // The final point coincides with the first.
    for(let i=0;i<count;i++){
      const p=ring[i]
      const edge=Math.max(0,p.x/w)
      vertices.push(-depth-outletSweep*p.x-sweep*edge*edge,p.y+rise,side*p.x)
      if(!start)continue
      const a=start+i,b=start+(i+1)%count
      indices.push(a-count,b-count,a,b-count,b,a)
    }
  }
  const mesh=new T.BufferGeometry()
  mesh.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  mesh.setIndex(indices)
  mesh.computeVertexNormals()
  return mesh
}

function finishBumper(group,{red,paint,trim,liner,satin,alloy}){
  const lenses=group.children.find(m=>m.material===red)
  const inserts=group.children.find(m=>m.material===trim)
  if(!lenses||!inserts)return
  function add(name,geometry,material,x=0,y=0,z=0){
    const mesh=new T.Mesh(geometry,material)
    mesh.name=name
    mesh.position.set(x,y,z)
    group.add(mesh)
    return mesh
  }
  // Each baked finish combines disconnected parts. Split only across
  // the empty bands between them, preserving the original side vents.
  function separate(mesh,select){
    const {index,attributes:{position}}=mesh.geometry
    const keep=[],take=[]
    for(let i=0;i<index.count;i+=3){
      const a=index.getX(i)
      const target=select(position.getY(a),Math.abs(position.getZ(a)))?take:keep
      target.push(a,index.getX(i+1),index.getX(i+2))
    }
    mesh.geometry.setIndex(keep)
    return take
  }
  const lower=separate(lenses,y=>y<.43)
  const valance=add('Gloss black lower valance',lenses.geometry.clone().setIndex(lower),trim)
  separate(inserts,(_,z)=>z<.7) // Remove the four-fin insert and old plate.

  // Pull both sides of the existing paint / trim seam into the GT points.
  // Move the matching vertices together without adding a second paint skin.
  const bumper=group.children.find(m=>m.material===paint)
  for(const mesh of [bumper,valance]){
    const p=mesh.geometry.attributes.position
    for(let i=0;i<p.count;i++){
      const lateral=Math.max(0,1-Math.abs(Math.abs(p.getZ(i))-.426)/.096)
      const weight=lateral*(1-Math.abs(p.getY(i)-.4)/.054)
      if(weight<=0)continue
      p.setY(i,p.getY(i)-.042*weight)
      p.setX(i,p.getX(i)+.013*weight)
    }
  }
  add('Plate recess',fascia([
    [2.49,.517,.33,.036],[2.502,.512,.348,.036],[2.507,.502,.355,.037],
    [2.536,.374,.395,.041],[2.537,.357,.398,.043],[2.535,.34,.40,.043],
    [2.50,.334,.41,.045],
  ]),liner)
  const plate=add('Plate frame',new RoundedBoxGeometry(.014,.146,.302,3,.006),trim,2.529,.433)
  plate.rotation.z=.21
  const face=add('Plate inset',new RoundedBoxGeometry(.005,.132,.288,2,.002),liner,2.537,.435)
  face.rotation.z=.21
  for(const side of [-1,1]){
    add('Plate lamp housing',new RoundedBoxGeometry(.016,.019,.102,2,.005),trim,2.52,.524,side*.151)
    add('Plate lamp',new RoundedBoxGeometry(.007,.009,.079,2,.002),alloy,2.527,.522,side*.151)
  }

  // Close the shoulders between the flared diffuser and both tip pockets.
  add('Diffuser backing',fascia([
    [2.43,.461,.394,.025],[2.45,.396,.458,.03],[2.495,.335,.512,.065],[2.461,.26,.518,.054],
    [2.402,.211,.513,.041],[2.337,.21,.488,.027],
  ]),trim)
  add('Satin diffuser',fascia([
    [2.494,.352,.349,.04],[2.534,.35,.365,.041],[2.54,.345,.377,.042],
    [2.541,.334,.389,.044],[2.534,.316,.408,.049],[2.515,.284,.441,.052],
    [2.489,.25,.469,.052],[2.45,.22,.485,.052],[2.413,.205,.484,.046],
    [2.388,.202,.476,.043],[2.327,.214,.461,.035],
  ]),satin)
  // The three vanes sweep down and forward into the undertray.
  const profile=new T.Shape([[2.51,.338],[2.544,.338],[2.555,.333],[2.557,.314],
    [2.557,.264],[2.535,.208],[2.48,.198],[2.368,.201],[2.37,.228],[2.48,.30]]
    .map(([x,y])=>new T.Vector2(x,y)))
  const vane=new T.ExtrudeGeometry(profile,{depth:.008,bevelThickness:.003,bevelSize:.003,bevelSegments:3})
  for(const side of [-1,0,1]){
    const fin=add('Diffuser vane',vane,satin,-Math.abs(side)*.012,0,side*.206-.004)
    fin.rotation.x=side*.095
  }
  // The pockets stay on the bumper when the exhaust assembly separates.
  const [x,y,z]=config.running.tip
  for(const side of [-1,1]){
    add('Outlet recess',outletPocket(side),trim,x,y,side*z)
  }
}

// Height samples along the deck edge at 50 mm intervals, in metres.
function deckLip(trim){
  const edge=[1.010,1.009,1.009,1.008,1.006,1.005,1.003,1.001,.998,.995,.991,.987,.980,.967,.943]
  const section=[[-.087,.010],[-.072,.017],[-.027,.027],[.006,.033],[.016,.030],[.013,.018],[-.006,-.008]]
  const points=[],faces=[],n=section.length
  for(let i=-28;i<=28;i++){
    const z=i*.025,t=Math.abs(i)/2,j=Math.floor(t)
    const y=T.MathUtils.lerp(edge[j],edge[Math.ceil(t)],t-j)
    const scale=1-(t/14)**6
    for(const [dx,dy] of section)points.push(2.43-.36*z*z+dx*scale,y+dy*scale-.002,z)
    if(i===28)break
    for(let k=0;k<n;k++){
      const a=(i+28)*n+k,b=(i+28)*n+(k+1)%n
      faces.push(a,a+n,b,b,a+n,b+n)
    }
  }
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(points,3))
  geometry.setIndex(faces)
  geometry.computeVertexNormals()
  const lip=new T.Mesh(geometry,trim)
  lip.name='GT deck lip'
  return lip
}

export async function loadK5Exterior(){
  const surface=(color,metalness,roughness,extras)=>new T.MeshStandardMaterial({
    color,metalness,roughness,side:T.DoubleSide,forceSinglePass:true,...extras,
  })
  const glass=(color,opacity)=>surface(color,.27,.12,{transparent:true,opacity,depthWrite:false})
  const paint=surface(0x8594a2,.46,.225,{name:'Metallic pearl'})
  paint.userData.bodyPaint=true
  const materials={
    satin:surface(0xc4c4c1,.4,.39),
    paint,panorama:surface(0x15202b,.39,.14),trim:surface(0x14181e,.28,.3),
    alloy:surface(0xadb9bf,.83,.21),liner:surface(0x1f2226,.04,.67),
    led:surface(0xecf8ff,.14,.22,{emissive:0xc9eeff,emissiveIntensity:1.36}),
    amber:surface(0xffac32,.2,.22,{emissive:0xff7008,emissiveIntensity:.72}),
    brake:surface(0xcc0016,.23,.24,{emissive:0xe30014,emissiveIntensity:.73}),
    red:surface(0x690617,.36,.21),glass:glass(0x101926,.64),windshield:glass(0x152332,.49),
  }
  const build=await importedPanels('./k5/geometry.dat',parts,materials)
  if(!build)return
  return ({part})=>{
    const groups=new Map()
    build({part:(name,...args)=>{
      const group=part(name,...args)
      groups.set(name,group)
      return group
    }})
    finishBumper(groups.get(parts.diffuser[0]),materials)
    groups.get(parts.trunk[0]).add(deckLip(materials.trim))
  }
}
