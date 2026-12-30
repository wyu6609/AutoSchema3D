import {zfAutomatic} from './performanceAutomatics.js'
import {f90} from './f90Sections.js'
import {registerTrim} from './panelTools.js'
import {f90Front} from './f90Front.js'
import {f90Rear} from './f90Rear.js'
import {auxiliaries} from './f90Chassis.js'
import {cabin} from './f90Cabin.js'
import {forgedWheel} from './f90Wheel.js'
import {material,seq,mix} from './bodyKit.js'

function badges({skin,strip,oval,black,alloy,satin,paint}){
  const blue=material('Bavarian blue',0x197bba,.46,.237)
  const navy=material('Motorsport blue',0x173573,.32,.257)
  const crimson=material('Motorsport red',0xdb1722,.31,.225)
  const badge=(at,scale,light)=>{
    const ink=light?alloy:black
    const pt=(u,v)=>at(u*scale,v*scale)
    for(const [i,m] of [blue,navy,crimson].entries()){
      const x=-.073+i*.014
      skin(m,[[pt(x,-.016),pt(x+.013,-.016)],[pt(x+.015,.016),pt(x+.028,.016)]])
    }
    for(const path of [
      [[-.029,-.015],[-.015,.015],[-.008,.015],[-.009,-.008],[.009,.015],[.017,.015],[.003,-.015]],
      [[.025,-.015],[.057,-.015],[.065,.003],[.032,.003],[.037,.015],[.071,.015]],
    ]) strip(ink,path.map(([u,v])=>pt(u,v)),.004*scale)
  }
  const roundel=(at,r)=>{
    const circle=(t,a,d)=>at(r*a*Math.cos(t),r*a*Math.sin(t),d)
    skin(black,[0,1].map(a=>seq(36,t=>circle(t*2*Math.PI,a,0))))
    oval(satin,(x,y)=>at(x,y,.001),0,0,r,r,.0025)
    for(let k=0;k<4;k++){
      skin(k%2===0?blue:paint,[0,.689].map(a=>seq(10,t=>circle((k+t)*Math.PI/2,a,.002))))
    }
    for(const n of [-1,0,1]){
      const a=Math.PI/2+.496*n
      strip(alloy,[circle(a-.072,.846,.003),circle(a+.072,.846,.003)],.0018)
    }
  }

  return {blue,indigo:navy,badge,roundel}
}

function details(c){
  const {begin,tail,flank,roofAt,hoodAt,patch,line,strip,skin,
    black,trim,gun,paint,satin,belt,roofStart,roofFinish}=c
  const {blue,badge,roundel}=badges(c)
  begin('Hood roundel',[-.618,.917,0])
  roundel((u,v,d)=>{
    const p=hoodAt(.055+v*.721,u/.848)
    p[1]+=.005+d
    return p
  },.041)
  begin('Trunk roundel',[.618,.917,0])
  roundel((u,v,d)=>{
    const t=(.959+v-c.sill)/.866
    return tail(-u/.879,t-(tail(-u/.879,t)[1]-.959-v)/.866,d+.012)
  },.041)
  f90Front(c,badge,blue)
  f90Rear(c,badge)
  for(const s of [-1,1]){
    const side=s>0?'Driver':'Passenger'
    const wing=(x,y,d=0)=>flank(s,x,y,d)
    begin(side+' Competition fender gill',[-.65,.322,s*1.426])
    // The blade runs aft from the folded top of the boomerang. Its
    // narrow return sits below the shoulder, clear of the wheel liner.
    const gill=[[-1.202,.804],[-1.194,.821],[-1.166,.832],[-1.101,.804],
      [-.917,.807],[-.933,.791],[-1.002,.781],[-1.078,.779],[-.991,.731],
      [-.99,.719],[-1.023,.711],[-1.07,.722],[-1.201,.787]]
    patch(black,wing,gill,.009,.015)
    line(gun,wing,[[-1.187,.817],[-1.149,.801],[-.943,.798]],.013,.003)
    line(trim,wing,[[-1.189,.79],[-1.084,.731],[-1.025,.722]],.014,.0065)
    line(satin,wing,[[-1.149,.786],[-1.095,.781]],.016,.0018)
    badge((u,v)=>wing(-1.126+u*s,.793+v,.019),.551,true)
    // Moulded side sill and the folded line just above it, continuing
    // into the kick-up of the rear stamping.
    const skirt=[[-1.097,.265],[-.867,.268],[.815,.297],[.886,.302],
      [1.092,.318],[1.09,.225],[.918,.207],[-1.093,.197]]
    patch(paint,wing,skirt,.012,.021)
    line(trim,wing,skirt.slice(0,4),.014,.0023)
    skin(black,[[.18,.022],[.19,.035],[.204,.029],[.21,.011]].map(([h,d])=>
      seq(60,t=>wing(mix(-1.089,1.086,t),h+.021*t,d))))
  }
  begin('Roof aerial',[.462,1.413,0])
  skin(black,[[1.066,.002,.003],[1.11,.019,.026],[1.188,.025,.04],
    [1.239,.02,.041],[1.266,.006,.014],[1.281,.002,.004]]
    .map(([x,w,h])=>seq(16,t=>{
      const p=roofAt(x,w*Math.cos(t*Math.PI))
      p[1]+=h*Math.sin(t*Math.PI)-.002
      return p
    })))
  begin('Carbon roof edge channels',[.071,1.447,0])
  for(const s of [-1,1]){
    skin(black,[.338,.366,.417,.441].map((v,i)=>seq(42,t=>{
      const p=roofAt(mix(roofStart,roofFinish,t),s*(v+.093*(1-t)))
      p[1]+=.0006+(i===1||i===2?.003:.0006)*Math.sin(Math.PI*t)
      return p
    })))
    strip(paint,seq(48,t=>roofAt(mix(roofStart,roofFinish,t),s*.956)),.012)
    const quarter=(x,v,d=0)=>c.sideGlass(s,x,belt(x)+v,d)
    const kink=[[1.241,.023],[1.286,.032],[1.314,.054],[1.367,.108],
      [1.398,.131],[1.425,.136],[1.461,.136],[1.492,.118]]
    patch(paint,quarter,[...kink,[1.505,.092],[1.507,.011],[1.256,.009]],.009,.011)
    line(black,quarter,kink,.012,.006)
    line(trim,quarter,[[1.36,.004],[1.451,.028],[1.526,.071],[1.56,.132],
      [1.549,.166],[1.499,.198],[1.411,.257]],.004,.0027)
  }
}

export const design={
  transmission:zfAutomatic,
  sections:f90,register:registerTrim,headerMatch:true,archPower:2.017,lip:.033,
  bonnet:{dome:.025,wing:.019},wingMirrors:true,smoke:true,darkRoof:true,
  lightPillars:true,fuelSide:-1,manual:false,mirrorHalfSpan:1.063,
  mirrorReach:s=>s>0?1.069:1.057,mirrorStation:-.459,mirrorRise:.007,
  handles:{height:.114,inset:.006,offset:.202},pillarRake:.124,glassInset:.154,
  quarterSweep:.201,quarterPillar:[1.055,.022,.037],sideEnd:1.496,
  leather:0x221f25,insert:0x433237,accent:0x4981b5,
  details,auxiliaries,wheel:forgedWheel,interior:c=>cabin({...c,...badges(c)})
}
