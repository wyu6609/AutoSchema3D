import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {indexGeometry} from './indexedParts.js'

// 2022 RAV4 Hybrid SE, Toyota Interior Trim (Quarter Panels and Rear Body).
// Fit the fixed trim to the XA50 shell in mm. The imported liftgate already
// carries its own liner. The moving deck and spare well live in spareBay.js.
const polymer=0x30343a, shadow=0x171b21, edging=0x22262c, grain=0x41454b

// Keep all finishes on a given moulding in one pickable mesh.
function moulding(material, assembly, name, side=1){
  const pieces=[]
  function add(g,color){
    const part=g.index?g.toNonIndexed():g
    part.deleteAttribute('uv')
    const rgb=new T.Color(color), colors=new Float32Array(part.attributes.position.count*3)
    for(let i=0;i<colors.length;i+=3)rgb.toArray(colors,i)
    part.setAttribute('color',new T.BufferAttribute(colors,3))
    pieces.push(part)
  }
  function skin(color,rows){
    const g=new T.BufferGeometry(), n=rows[0].length, indices=[]
    g.setAttribute('position',new T.Float32BufferAttribute(rows.flat(2),3))
    for(let i=n;i<rows.length*n;i++)if(i%n)
      indices.push(i-n-1,i-n,i,i,i-1,i-n-1)
    g.setIndex(indices)
    g.computeVertexNormals()
    add(g,color)
  }
  function pad(color,x,y,z,l,h,w,r=0){
    const g=r?new RoundedBoxGeometry(l,h,w,1,r):new T.BoxGeometry(l,h,w)
    add(g.translate(x,y,z),color)
  }
  function loop(points){
    const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)))
    add(new T.TubeGeometry(curve,18,3.8,8),0xa9afb6)
  }
  function finish(){
    const g=mergeGeometries(pieces)
    g.scale(.001,.001,.001*side)
    indexGeometry(g)
    g.userData.indexedParts=!!g.index
    g.computeBoundingBox()
    const mesh=new T.Mesh(g,material)
    mesh.name=name
    mesh.userData.assembly=assembly
    return mesh
  }
  return {skin,pad,loop,finish}
}

function quarter(material,s){
  const {skin,pad,loop,finish}=moulding(material,'cargoQuarter',
    (s>0?'Left':'Right')+' cargo side trim',s)
  // Follow the deck's side flaps over the tubs. The right return encloses
  // the auxiliary battery leads, the left shoulder clears the filler neck.
  const base=s>0?[516,516,516,518,532,592,637,637,615,581]
    :[516,516,516,516,516,516,516,516,518,535]
  const tub=s>0?[520,519,519,525,545,601,636,636,611,583]
    :[520,519,519,525,545,566,584,584,583,574]
  const x=[1020,1169,1370,1510,1570,1658,1742,1910,2016,2064]
  const row=(y,widths)=>x.map((v,i)=>[v,y,widths[i]])
  const foot=row(753,base)
  const shoulder=row(978,tub)
  const rail=[[1179,1070,632],[1212,1070,647],[1370,1070,668],[1510,1070,670],
    [1570,1070,670],[1658,1070,670],[1742,1070,670],[1910,1070,650],
    [2005,1070,604],[2060,1070,571]]
  const belt=[[1176,1218,661],[1224,1218,682],[1370,1218,697],[1510,1218,697],
    [1570,1218,696],[1658,1218,688],[1742,1218,665],[1870,1218,623],
    [1940,1218,580],[1995,1218,552]]
  skin(edging,[row(677,base),foot])
  skin(polymer,[foot,row(765,base.map((w,i)=>i===0||i===9?w:w-3)),row(816,base),row(866,tub),shoulder,
    shoulder.map(([v,,w],i)=>[v+Math.max(0,1142-v),1007,Math.min(w+25,rail[i][2])]),rail])
  const bead=rail.map(([v,,w],i)=>i===0||i===9?[v,1070,w]:[v,1076,w-2])
  skin(edging,[rail,bead])
  skin(polymer,[bead,belt])
  // Close the leading edge at the rear door jamb and the gap between
  // the bench and the front of the deck, behind the seat bolster.
  const front=[[1020,677,516],[1020,753,516],[1020,816,516],[1020,866,520],
    [1020,978,520],[1142,1007,545],rail[0],belt[0]]
  skin(polymer,[front,[[1030,677,677],[1040,753,704],[1080,827,716],[1100,853,726],
    [1150,978,740],[1160,1007,740],[1190,1070,736],[1190,1218,729]]])
  pad(edging,1095,732,523,156,33,44,5)
  // Wrap the upper garnish into the actual triangular quarter light.
  // The dark reveal ends inside the glazing, leaving its centre clear.
  const left=[[1254,1258,695],[1243,1292,686],[1224,1340,674],[1205,1397,651],
    [1185,1452,626],[1166,1507,600],[1168,1522,588]]
  const right=[[1501,1258,692],[1533,1292,682],[1510,1340,670],[1432,1397,646],
    [1354,1452,623],[1268,1507,595],[1231,1522,588]]
  const jamb=[[1175,1258,652],[1162,1292,646],[1144,1340,633],[1125,1397,615],
    [1106,1452,598],[1086,1507,572],[1082,1522,565]]
  const pillar=[[1949,1258,548],[1909,1292,542],[1847,1340,536],[1779,1397,524],
    [1721,1452,510],[1668,1507,467],[1655,1522,435]]
  const reveal=[...left,...right.slice().reverse(),left[0]]
  skin(edging,[reveal,reveal.map(([v,y,w])=>[v,y,w+23]),
    reveal.map(([v,y,w])=>[v,y,w+50])])
  skin(grain,[belt,[jamb[0],left[0],[1370,1258,695],right[0],[1560,1258,690],
    [1640,1258,674],[1720,1258,649],[1831,1258,607],[1900,1258,574],pillar[0]]])
  skin(grain,[jamb,left])
  skin(grain,[right,right.map(([v,y,w])=>[v+72,y,w-10]),pillar])
  skin(grain,[[jamb.at(-1),left.at(-1),right.at(-1),pillar.at(-1)],
    [[1080,1554,592],[1168,1556,594],[1231,1556,594],[1634,1545,427]]])
  skin(grain,[jamb,jamb.map(([v,y,w])=>[v+10,y,w+55])])
  // Return to the fitted weatherstrip, narrowing above the support socket.
  const edge=[[2064,677,base[9]],foot[9],[2064,816,base[9]],[2064,866,tub[9]],
    shoulder[9],[2064,1007,571],rail[9],belt[9],...pillar]
  const seal=[[2219,677,446],[2201,753,539],[2182,827,573],[2180,853,577],
    [2172,978,575],[2167,1007,566],[2140,1070,552],[2021,1218,547],
    [1972,1258,541],[1928,1292,536],[1868,1340,527],[1803,1397,519],
    [1745,1452,501],[1703,1507,455],[1703,1522,428]]
  skin(polymer,[edge,edge.map(([v,y,w],i)=>[v+12,y,Math.min(w,seal[i][2]+9)]),seal,
    seal.map(([v,y,w])=>[v,y,w+17])])
  pad(edging,2050,1074,563,48,68,56,9)
  pad(shadow,2051,1074,530,24,24,32,5)

  // Cargo cover socket, recessed service door, latch and tie-down.
  pad(edging,1334,1117,660,156,48,27,9)
  pad(shadow,1334,1119,646,124,30,9,4)
  pad(grain,1334,1109,641,96,8,8,3)
  const wall=tub[6]
  pad(shadow,1830,922,wall-2,206,136,14,7)
  pad(polymer,1830,922,wall-8,198,128,12,6)
  pad(shadow,1830,964,wall-14,52,14,6,3)
  pad(grain,1830,969,wall-17,42,6,5,2)
  const anchor=base[7]
  pad(edging,1907,795,anchor-6,77,84,18,8)
  pad(shadow,1907,795,anchor-15,57,65,9,4)
  pad(grain,1907,812,anchor-21,49,13,11,4)
  loop([[1889,812,anchor-21],[1889,784,anchor-27],[1895,778,anchor-27],
    [1919,778,anchor-27],[1925,784,anchor-27],[1925,812,anchor-21]])
  return finish()
}

function threshold(material){
  const {skin,pad,loop,finish}=moulding(material,'cargoSill','Cargo scuff plate and striker')
  // Bridge the high deck to the low, curved seal without extending the
  // board or filling the spare wheel well. Leave the latch a centre recess.
  const shoulder=[[2060,693,586],[2060,748,586],[2066,754,584],[2101,754,565],
    [2110,747,560],[2112,712,545],[2136,695,522],[2222,665,400],[2222,643,380]]
  const cross=shoulder.map(([v,y,w])=>[-1,-.72,0,.72,1].map(t=>[v,y,Math.round(t*w)]))
  skin(polymer,cross)
  for(const side of [-1,1]){
    const end=shoulder.map(([v,y,w])=>[v,y,side*w])
    skin(edging,[end,end.map(([v,y,w])=>[v,646,w])])
    // Tuck the curved ends up under the opening seal.
    skin(polymer,[end,[[2060,690,side*600],[2060,747,side*600],[2066,752,side*600],
      [2101,752,side*590],[2130,741,side*586],[2180,723,side*572],
      [2200,710,side*543],[2220,678,side*491],[2221,645,side*468]]])
    pad(edging,2084,754,side*291,44,5,457,2)
    for(let i=0;i<26;i++)pad(grain,2084,757,side*(77+17*i),35,3,7)
  }
  pad(shadow,2087,754,0,52,6,108,3)
  loop([[2089,754,-25],[2089,773,-25],[2089,778,-20],
    [2089,778,20],[2089,773,25],[2089,754,25]])
  return finish()
}

export function cargoTrim(){
  const material=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,
    metalness:.055,roughness:.69})
  return [quarter(material,1),quarter(material,-1),threshold(material)]
}
