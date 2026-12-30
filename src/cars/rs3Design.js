import {twinOutput} from './performanceTransaxles.js'
import {material,seq,mix,curve} from './bodyKit.js'
import {wheel,auxiliaries} from './rs3Chassis.js'
import {interior} from './rs3Interior.js'
import {rs3Sections,registerRS3} from './rs3Sections.js'
import {rs3Front} from './rs3Front.js'
import {rs3Rear} from './rs3Rear.js'

const close=p=>[...p,p[0]]
function details(c){
  const {begin,patch,line,skin,black,trim,gun,paint,flank,sill,roofAt,roofStart}=c
  const shade=material('Sunroof glass',0x18202b,.34,.13)
  rs3Front(c)
  rs3Rear(c)
  // The return at the back of each front wheel is the fender outlet.
  // Its lower edge flows into the gloss black sill extension.
  for(const s of [-1,1]){
    const side=s>0?'Driver':'Passenger',wing=(x,y,d)=>flank(s,x,y,d)
    begin(side+' front fender outlet and sill blade',[0,-.226,1.11*s])
    const duct=[[-.941,.337],[-.941,.472],[-.918,.582],[-.875,.633],
      [-.868,.601],[-.875,.316],[-.91,.278],[-.938,.298]]
    patch(trim,wing,duct,.008,.017)
    line(black,wing,close(duct),.013,.005)
    for(const h of [.357,.426,.495]){
      const v=(h-.357)/.138
      skin(gun,[[0,.009],[.005,.015],[.013,.012]].map(([dy,depth])=>
        seq(4,k=>wing(mix(-.931+v*.012,-.874,k),h+dy+.022*k,depth))))
    }
    // Trace the upper step between the wheel openings. The shoulders of
    // the two end caps are curved independently of the door crease.
    const span=seq(54,u=>mix(-.934,.927,u))
    const row=(k,d)=>span.map(x=>{
      const tip=curve(-.881,-.51,x)*curve(.892,.62,x)
      return wing(x,sill+.018+k*(.016+.049*tip)+.018*curve(-.5,.91,x),d)
    })
    skin(black,[row(0,.003),row(.05,.039),row(.19,.043),row(.7,.03),row(.98,.014),row(1,.001)])
    c.strip(gun,row(.63,.033),.0033)
    // The fender shoulder breaks again over the rear door handle.
    const crease=seq(33,u=>{
      const x=mix(.641,1.778,u)
      return wing(x,.901+.025*Math.sin(Math.PI*u)-.045*u,.001)
    })
    skin(paint,[crease,crease.map(([x,y])=>wing(x,y+.009,.004)),crease.map(([x,y])=>wing(x,y+.026,.001))])
  }
  begin('Trunk lid lip spoiler',[.834,.865,0])
  skin(black,[[.064,0],[.025,.03],[.012,.033],[0,0]].map(([u,h])=>seq(35,t=>{
    const p=c.deckAt(u,.86*(2*t-1))
    p[1]+=.002+h*Math.sin(t*Math.PI)**.42
    return p
  })))
  begin('Glass sunroof and antenna',[0,1.346,0])
  const roof=(x,v,d=.005)=>{
    const p=roofAt(x,v)
    p[1]+=d
    return p
  }
  skin(shade,seq(18,t=>seq(26,v=>roof(roofStart+.025+.632*t,(v*2-1)*.828))))
  line(black,roof,close([[roofStart+.023,-.83],[roofStart+.661,-.83],[roofStart+.661,.83],[roofStart+.023,.83]]),.005,.006)
  skin(black,[[1.035,.002,.003],[1.097,.023,.033],[1.133,.022,.056],[1.151,.003,.034]].map(
    ([x,w,h])=>seq(12,t=>[x,roofAt(x,0)[1]-.003+h*Math.sin(t*Math.PI),w*Math.cos(t*Math.PI)])))
}

export const design={
  transmission:twinOutput,
  sections:rs3Sections,register:registerRS3,details,interior,wheel,auxiliaries,
  // Hood ridges diverge toward the windscreen. The pillar and handles
  // follow the measured door break rather than the centre of the cabin.
  bonnet:{dome:.023,wing:.014,ridge:.012},hoodCreases:true,
  mirrorHalfSpan:.992,mirrorStation:-.552,handles:{height:.105,inset:.015,offset:.18},
  smoke:true,pillarRake:.072,sideEnd:1.394,archPower:2.05,lip:.043,
  fuelSide:-1,leather:0x262931,insert:0x41444b,accent:0xd82b38
}
