import {material,seq} from './bodyKit.js'
import {reverseLens} from './f90Optics.js'

const sides=[-1,1]
const close=path=>[...path,path[0]]

// Pre-LCI G80 Competition. The elevation is traced in road heights,
// with transverse stations on the wrapped cover. Keep the badges, lamp
// split and shut lines at those heights as the deck rolls into the wings.
export function m3Rear(c,badge){
  const {begin,patch,skin,strip,line,oval,panel,tail,flank,deckAt,rx,sill,
    paint,trim,black,gun,red,led,rubber,satin}=c
  const smoked=material('G80 smoked lamp chamber',0x401424,.21,.24,0x0e0308)
  const clear=material('G80 clear outer lens',0x9ca8b1,.09,.075,0,.14)
  const span=c.belt(rx)-sill
  function rear(u,y,d=0){
    let v=(y-sill)/span
    v-=(tail(u,v)[1]-y)/span
    const p=tail(u,v,d)
    p[1]=y
    return p
  }

  begin('Trunk lip and plate surround',[1.167,.63,0])
  // The high-gloss blade stands up over the short deck. Roll the tip
  // back down into the lid as it approaches the outer shut lines.
  skin(black,[[.169,.002],[.136,.009],[.061,.022],[.009,.033],[.001,.031],
    [.008,.015],[.102,.002],[.169,.002]].map(([a,h])=>seq(44,t=>{
    const q=2*t-1
    const [x,y,z]=deckAt(a+.056*q**4,.893*q)
    return [x,y+h*(1-.827*q**6),z]
  })))
  for(const s of sides){
    const face=(u,y,d)=>rear(s*u,y,d)
    line(trim,face,[[0,.645],[.457,.645],[.515,.648],[.563,.659],
      [.595,.679],[.617,.707],[.65,.79]],.006,.0024)
    line(trim,face,[[.678,.908],[.708,.982],[.722,1.026]],.006,.0024)
    line(black,face,[[0,.886],[.179,.886],[.339,.895]],.006,.0022)
    // The pressed plate recess widens at the top beneath the handle.
    skin(paint,[[.863,.259,.004],[.852,.246,.008],[.759,.228,.007],[.697,.214,.003]]
      .map(([y,w,d])=>[[w,y,d],[w+.046,y-.003,d+.003],[w+.079,y-.012,-.002]]
        .map(([u,h,r])=>face(u,h,r))))
  }
  const pocket=[[-.206,.874],[.206,.874],[.193,.703],[.177,.696],[-.177,.696],[-.193,.703]]
  patch(trim,rear,pocket,.01,.018)
  line(gun,rear,close(pocket),.012,.0025)
  patch(black,rear,[[-.174,.864],[.174,.864],[.174,.712],[-.174,.712]],.015,.006)
  patch(rubber,rear,[[-.025,.879],[.025,.879],[.018,.859],[-.018,.859]],.018,.013)
  oval(gun,(u,y)=>rear(u,y,.019),0,.867,.007,.005,.0019)
  for(const s of sides)for(const y of [.726,.848]){
    oval(satin,(u,h)=>rear(u,h,.017),s*.103,y,.0038,.0032,.0011)
  }
  badge((u,v)=>rear(-.449-u*1.33,.949+v*1.34,.015),black)

  for(const s of sides){
    const face=(u,y,d)=>rear(s*u,y,d)
    const side=(x,y,d)=>flank(s,x,y,d)
    begin((s>0?'Driver':'Passenger')+' wraparound rear lamp',[.917,.43,.741*s])
    // The inboard light mounts to the trunk, the outboard L wraps the
    // quarter. The two guides meet at a break in the lower red band.
    const inner=[[.319,.895],[.671,.909],[.647,.789],[.422,.795],[.39,.807]]
    const outer=[[.68,.91],[.827,.92],[.897,.939],[.938,.937],
      [1,.911],[1,.789],[.871,.785],[.657,.789]]
    for(const path of [inner,outer]){
      patch(black,face,path,.009,.014)
      line(black,face,close(path),.011,.003)
    }
    patch(smoked,face,[[.336,.89],[.661,.9],[.647,.839],[.389,.84]],.013,.006)
    patch(smoked,face,[[.687,.9],[.812,.911],[.877,.922],[.845,.844],[.676,.839]],.013,.006)
    reverseLens(c,face,[.386,.861],[.638,.866],.015,.009)
    reverseLens(c,face,[.698,.87],[.839,.876],.015,.012)
    patch(red,face,[[.373,.842],[.653,.844],[.643,.799],[.417,.805],[.394,.815]],.015,.007)
    patch(red,face,[[.674,.844],[.832,.848],[.854,.858],[.88,.927],
      [.934,.93],[.987,.902],[1,.798],[.661,.798]],.015,.008)
    line(led,face,[[.401,.829],[.51,.827],[.644,.828]],.019,.008)
    line(led,face,[[.674,.828],[.804,.83],[.849,.835],[.872,.847],
      [.893,.883],[.921,.918]],.019,.009)
    line(red,face,[[.956,.915],[.981,.882],[.998,.82]],.019,.006)
    for(const path of [inner,outer])patch(clear,face,path,.027,0)
    line(rubber,face,[[.676,.91],[.652,.789]],.022,.0035)

    const returnLens=[[rx,.911],[rx-.136,.932],[rx-.205,.93],[rx-.228,.914],
      [rx-.209,.895],[rx-.115,.817],[rx-.074,.797],[rx,.789]]
    patch(black,side,returnLens,.009,.014)
    patch(red,side,[[rx,.898],[rx-.154,.921],[rx-.206,.912],[rx-.1,.823],
      [rx-.049,.806],[rx,.802]],.015,.007)
    patch(smoked,side,[[rx,.887],[rx-.113,.899],[rx-.077,.848],[rx,.832]],.017,.006)
    line(led,side,[[rx-.182,.911],[rx-.135,.878],[rx-.081,.829],[rx,.82]],.02,.006)
    patch(clear,side,returnLens,.027,0)
    // Close the outer optic across the tangent break at the quarter.
    skin(black,seq(9,t=>{
      const y=.789+t*.122
      return [side(rx-.009,y,.008),face(1,y,.011),face(.991,y,.009)]
    }))
  }

  begin('Quad exhaust diffuser and reflectors',[1.206,-.286,0])
  // The upper ledge spans both pairs of tips. Carry the lower channel
  // forward between the two inner strakes, clear of the silencer.
  skin(black,[[.49,.002],[.486,.014],[.47,.02],[.452,.02],[.433,.016],
    [.424,.008]].map(([y,d])=>seq(44,t=>{
      const u=(2*t-1)*.675
      return rear(u,y-.012*(u/.675)**6,d)
    })))
  line(trim,rear,[[-.651,.444],[-.511,.454],[0,.455],[.511,.454],[.651,.444]],.02,.0027)
  skin(black,[[2.486,.441],[2.485,.424],[2.478,.401],[2.465,.375],
    [2.449,.319],[2.43,.283],[2.384,.239],[2.26,.211],[2.16,.208]]
    .map(([x,y])=>seq(20,t=>{
      const a=2*t-1
      return [x-.004*a*a,y,.21*a]
    })))
  for(const s of sides){
    const face=(u,y,d)=>rear(s*u,y,d)
    const side=(x,y,d)=>flank(s,x,y,d)
    // Four deep blades flank the twin pairs of 100 mm tips. A separate
    // service part provides the metal pipework through the openings.
    const sockets=[.27,.383].map(z=>seq(28,t=>[z+.053*Math.cos(t*Math.PI*2),
      .32+.053*Math.sin(t*Math.PI*2)]).slice(0,-1))
    panel(rubber,[[.201,.407],[.452,.407],[.452,.257],[.201,.257]],
      (z,y,d)=>[2.431-d,y,z*s],.073,sockets)
    skin(black,[[2.406,.39],[2.439,.39],[2.472,.413],[2.474,.434],[2.466,.441]]
      .map(([x,y])=>seq(10,t=>[x-.012*t,y,s*(.188+.289*t)])))
    for(const [z,delta] of [[.187,0],[.46,.02]]){
      const blade=[[2.242,.226],[2.445,.271],[2.481,.289],[2.493,.442],
        [2.466,.46],[2.349,.413]]
      panel(black,blade,(x,y,d)=>[x-delta,y,s*(z+d+.052*(y-.32))],.016)
      strip(trim,[[2.481,.289],[2.491,.407],[2.493,.441]].map(([x,y])=>
        [x-delta,y,s*(z+.009+.052*(y-.32))]),.0025)
    }
    // The dark return folds under the bumper between the outer fin
    // and the corner. It is continuous even where the cover tucks up.
    skin(black,[[.296,.014],[.274,.016],[.251,.019],[.228,.004],[.223,-.085]]
      .map(([y,d])=>seq(20,t=>{
        const u=.507+.493*t
        const p=face(u,Math.max(.267,y),d)
        p[1]=y-.007*Math.sin(t*Math.PI)
        p[0]-=Math.max(0,.264-y)*.87
        return p
      })))
    // Distinct outer end cap, lower spats and vertical red markers.
    patch(black,face,[[.52,.444],[.558,.48],[.663,.478],[.71,.458],
      [.737,.384],[.742,.303],[.675,.271],[.528,.28]],.013,.024)
    line(trim,face,[[.526,.431],[.554,.453],[.643,.454],[.673,.437],
      [.686,.414],[.702,.327]],.017,.005)
    patch(black,face,[[.712,.368],[.87,.367],[.982,.348],[1,.319],
      [1,.256],[.9,.26],[.722,.271]],.013,.018)
    line(gun,face,[[.722,.332],[.873,.336],[.972,.322],[1,.309]],.016,.0037)
    // Sample the vertical reflectors along the rising bumper section.
    // Their lower ends sit in the outer spat instead of floating above it.
    for(const [finish,start,end,w,d] of [[black,.348,.612,.021,.016],[red,.37,.6,.012,.022]]){
      skin(finish,seq(22,t=>{
        const y=start+t*(end-start),u=.872-.006*t
        const a=w*(1-.8*t**8)
        return [face(u-a,y,d-.014),face(u-a,y,d),face(u,y,d+.002),
          face(u+a,y,d),face(u+a,y,d-.014)]
      }))
    }
    patch(black,side,[[rx,.319],[rx-.154,.289],[rx-.306,.259],[rx-.347,.236],
      [rx-.347,.173],[rx-.169,.197],[rx,.224]],.016,.026)
    line(gun,side,[[rx,.309],[rx-.14,.281],[rx-.278,.251],[rx-.338,.235]],.017,.0035)
    line(trim,side,[[rx,.703],[rx-.071,.672],[rx-.133,.646],[rx-.271,.611]],.004,.0021)
    line(trim,face,[[1,.703],[.96,.704],[.882,.698],[.799,.695]],.004,.0021)
  }
}
