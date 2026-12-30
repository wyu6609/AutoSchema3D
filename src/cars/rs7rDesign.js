import {material,seq,mix} from './bodyKit.js'
import {registerTrim} from './panelTools.js'
import {design as audi} from './rs5Design.js'
import {zfAutomatic} from './performanceAutomatics.js'
import {beltAlternator} from './germanElectrification.js'

// Match the broad C8 shoulders, low rear glass and carbon returns of the
// supplied RS7-R reference. Keep the driveline and wheel centres independent.
export const design={
  ...audi,wheel:undefined,seatLogos,sections:undefined,register:registerTrim,details,
  transmission(rig){
    zfAutomatic(rig)
    beltAlternator(rig)
  },
  firstDoor:-.963,division:.26,roofStart:-.255,roofFinish:1.246,deck:2.19,
  roofProfile:{frontDrop:.085,peak:.431,rearDrop:.063,glassDrop:.307},
  noseHeight:.555,hoodHeight:.632,cowlHeight:.668,waistHeight:.67,
  quarterHeight:.716,tailHeight:.72,quarterSweep:.25,sideEnd:1.66,
  haunch:{front:.52,rear:.64,power:2.6,flute:[.17,.325]},
  noseRake:.032,flare:.049,crease:.035,gap:.027,lip:.031,sill:.134,
  mirrorHalfSpan:1.059,mirrorStation:-.634,rake:.414,
  chromeWindow:false,paintedMirrors:false,smoke:true,
  endStamp:(sign,u,v)=>sign>0&&v<.345&&u>.485&&u<.835?.115:0,
}

// ABT's limited edition has red RS7-R embroidery on each backrest and
// silver ABT lettering on the head restraints. Follow the leather surface
// so both logos stay attached when the front seats are isolated or moved.
function seatLogos({strip,accent,satin},panel,contour,limit){
  const r=[[0,0],[0,1],[.88,1],[1,.86],[.96,.6],[.81,.51],[.69,.51],[.88,.43],[.92,0]]
  const bar=[[0,.51],[.8,.51]]
  const s=[[1,.97],[.87,1],[.24,1],[.08,.93],[0,.8],[0,.69],[.09,.57],[.22,.51],[.8,.51],[.94,.45],[1,.34],[1,.17],[.92,.06],[.74,0],[.1,0],[0,.04]]
  const seven=[[0,1],[1,1],[.24,0]],dash=[[0,.5],[.71,.5]]
  function sew(mat,paths,point,radius){
    for(const [offset,stroke] of paths){
      strip(mat,stroke.map(([u,v])=>point(offset+u+.24*(v-.5),v)),radius,6)
    }
  }
  sew(accent,[[0,r],[0,bar],[1.22,s],[2.46,seven],[3.65,dash],[4.62,r],[4.62,bar]],(u,v)=>{
    const p=panel((u-2.81)*.03,limit*.82+(v-.5)*.031)
    p[0]-=.0016
    return p
  },.0034)

  // The front centre of the integrated headrest is sample ten of each ring.
  const a=contour(limit-.055,.073,.137,.064)[10]
  const b=contour(limit+.097,.079,.125,.064)[10]
  const letterA=[[0,0],[.33,1],[1,1],[1,0],[1,.46],[.18,.46]]
  const letterB=[[0,0],[0,1],[.84,1],[1,.85],[1,.62],[.82,.5],[1,.37],[1,.15],[.84,0],[0,0]]
  sew(satin,[[0,letterA],[1.16,letterB],[1.16,bar],[2.28,[[0,1],[1,1]]],[2.28,[[.5,1],[.5,0]]]],(u,v)=>{
    const z=(u-1.64)*.026,t=.71+.17*v
    return [mix(a[0],b[0],t)+.58*z*z-.0048,mix(a[1],b[1],t),a[2]+z]
  },.0031)
}

const sides=[1,-1]
const both=path=>[...path.slice().reverse().map(([u,v])=>[-u,v]),...path]
const loop=path=>[...path,path[0]]

function details(c){
  const {begin,nose,tail,flank,patch,line,oval,mesh,skin,black,trim,gun,alloy,
    rubber,daylight,red,satin,roofAt,roofStart,roofFinish,rx,detail}=c
  const carbon=material('Gloss carbon aero',0x171b21,.42,.22)
  const ruby=material('Garnet light guide',0x950011,.21,.17,0xfc0014,.75)
  const smoked=material('Lens surround',0x191722,.25,.15)

  begin('RS Singleframe grille and four rings',[-.98,.19,0])
  const grille=both([[.472,.796],[.641,.603],[.506,.148],[.411,.102]])
  patch(rubber,nose,grille,.016,.014)
  mesh(gun,nose,grille,detail===1?.069:.043,.021)
  line(carbon,nose,loop(grille),.031,.016)
  const rings=(at,y,d)=>{
    for(const i of [-1.5,-.5,.5,1.5]){
      oval(black,(u,v)=>at(u,v,d),i*.067,y,.043,.058,.009)
      oval(alloy,(u,v)=>at(u,v,d+.008),i*.067,y,.043,.058,.0042)
    }
  }
  rings(nose,.652,.042)
  patch(red,nose,[[-.412,.61],[-.364,.61],[-.339,.664],[-.387,.664]],.042)
  begin('Carbon splitter and front lip',[-.94,-.16,0])
  const lower=both([[.51,.07],[.615,.014],[.83,.075],[.973,.091],[.99,.014],[.92,-.005],[.73,-.015],[.495,-.039]])
  patch(carbon,nose,lower,.043,.035)
  line(gun,nose,both([[.48,-.023],[.767,.002],[.956,.038]]),.05,.004)
  for(const s of sides){
    const side=s===1?'Left ':'Right '
    const front=(u,v,d)=>nose(u*s,v,d)
    const rear=(u,v,d)=>tail(u*s,v,d)
    begin(side+'carbon air curtain',[-.82,.06,s*.53])
    const duct=[[.556,.15],[.687,.531],[.884,.566],[.853,.187],[.79,.105]]
    patch(black,front,duct,.017)
    mesh(trim,front,duct,.046,.02)
    line(carbon,front,duct,.036,.018)
    patch(gun,front,[[.59,.166],[.701,.305],[.857,.356],[.807,.241]],.038)
    begin(side+'Matrix LED headlight',[-.755,.38,s*.64])
    const lamp=[[.497,.797],[.709,.861],[.946,.977],[.929,.796],[.742,.671],[.615,.643]]
    patch(smoked,front,lamp,.014)
    line(trim,front,loop(lamp),.015,.005)
    for(let i=0;i<7;i++){
      const u=.578+.041*i,v=.794+.016*i
      line(daylight,front,[[u,v],[u+.024,v+.014],[u+.022,v-.032]],.02,.005)
    }
    line(daylight,front,[[.612,.68],[.715,.712],[.917,.836]],.021,.006)
    for(const u of [.656,.729])oval(satin,(a,b)=>front(a,b,.021),u,.766,.028,.027,.006,.64)

    begin(side+'carbon rocker extension',[.01,-.075,s*.746])
    const at=(x,y,d)=>flank(s,x,y,d)
    patch(carbon,at,[[-1.05,.196],[.79,.176],[1.046,.254],[1.046,.128],[-1.05,.122]],.024,.023)
    line(gun,at,[[-1.01,.159],[.82,.147],[1.011,.193]],.027,.004)
    begin(side+'segmented LED rear lamp',[.84,.485,s*.54])
    patch(smoked,rear,[[.555,.849],[.965,.919],[.929,.743],[.773,.68],[.602,.722]],.016)
    line(ruby,rear,[[.521,.804],[.83,.823],[.955,.868]],.025,.012)
    for(let i=0;i<8;i++){
      const u=.609+i*.036,v=.748+.004*i
      line(red,rear,[[u,v+.036],[u+.017,v-.014]],.024,.007)
    }
    line(ruby,at,[[rx,.902],[rx-.18,.933],[rx-.214,.942]],.014,.008)
    begin(side+'rear aero fin',[.61,-.145,s*.557])
    patch(carbon,rear,[[.488,.291],[.838,.34],[.957,.3],[.913,.092],[.817,.052],[.809,.258],[.49,.246]],.04,.039)
    line(ruby,rear,[[.668,.344],[.889,.393]],.016,.007)
  }
  begin('Liftgate LED rear lamp',[.74,.392,0])
  line(smoked,tail,both([[.321,.813],[.571,.807]]),.016,.025)
  line(ruby,tail,both([[.321,.813],[.571,.807]]),.036,.009)
  begin('Liftgate lip and emblems',[.74,.693,0])
  rings(tail,.708,.021)
  patch(black,tail,[[-.274,.566],[.274,.566],[.228,.393],[-.228,.393]],.016)
  skin(carbon,seq(42,t=>{
    const [x,y,z]=tail(1.61*t-.805,1)
    return [[x-.12,y-.002,z],[x-.068,y+.017,z],[x+.021,y+.038,z],[x+.017,y+.016,z],[x,y,z]]
  }))
  begin('Carbon diffuser and vertical strakes',[.66,-.255,0])
  patch(carbon,tail,both([[.484,.309],[.49,.033],[.406,-.018]]),.026,.04)
  for(let i=-3;i<=3;i++)line(gun,tail,[[i*.131,.022],[i*.129,.274]],.048,.011)
  begin('Panoramic roof glass',[0,.914,0])
  skin(smoked,seq(25,t=>seq(26,u=>{
    const p=roofAt(mix(roofStart+.03,roofFinish-.358,t),(2*u-1)*.866)
    p[1]+=.002
    return p
  })))
}
