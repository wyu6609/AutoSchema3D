import {material,seq,mix} from './bodyKit.js'
import {interior} from './g90Interior.js'
import {auxiliaries} from './g90Auxiliaries.js'
import {g90} from './g90Sections.js'
import {registerTrim} from './panelTools.js'
import {g90Front} from './g90Front.js'
import {g90Rear,rearFascia} from './g90Rear.js'
import {zfAutomatic} from './performanceAutomatics.js'
import {bmwElectric} from './germanElectrification.js'

function details(c) {
  const {begin,tail,flank,hoodAt,patch,line,strip,skin,oval,black,trim,gun,satin,paint,red}=c
  const blue=material('Roundel blue',0x166fb2,.31,.2)
  function roundel(f,r) {
    const sector=(start,span,depth,size)=>[0,size].map(a=>seq(16,t=>{
      const q=start+span*t
      return f(a*Math.cos(q),a*Math.sin(q),depth)
    }))
    skin(black,sector(0,Math.PI*2,0,r))
    oval(satin,(u,v)=>f(u,v,.001),0,0,r,r,.002)
    for(let n=0;n<4;n++)skin(n%2?paint:blue,sector(n*Math.PI/2,Math.PI/2,.002,r*.72))
  }
  const badge=(f,ink)=>{
    for(const [i,m] of [blue,gun,red].entries()){
      const x=-.072+i*.014
      skin(m,[[f(x,-.015),f(x+.012,-.015)],[f(x+.014,.015),f(x+.026,.015)]])
    }
    for(const path of [[[-.03,-.014],[-.016,.014],[-.01,.014],[-.011,-.007],[.01,.014],[.016,.014],[.002,-.014]],
      [[.022,-.014],[.056,-.014],[.062,.002],[.032,.002],[.038,.014],[.071,.014]]])
      strip(ink,path.map(([x,y])=>f(x,y)),.004)
  }
  begin('Hood roundel',[-.68,.86,.16])
  roundel((u,v,d)=>{
    const p=hoodAt(.059+v*.689,u/.867)
    p[1]+=.005+d
    return p
  },.043)
  const rear=(z,y,d)=>{
    const t=(y-c.sill)/.888
    return tail(z/.882,t-(tail(z/.882,t)[1]-y)/.888,d)
  }
  begin('M5 trunk roundel and lettering',[.68,.86,.16])
  roundel((u,v,d)=>rear(-u,.995+v,.014+d),.044)
  badge((u,v)=>rear(-.508-u,1.012+v,.02),black)
  g90Front(c,badge)
  g90Rear(c)

  for(const s of [-1,1]){
    const side=s>0?'Driver':'Passenger'
    const wing=(x,y,d=0)=>flank(s,x,y,d)
    begin(side+' rocker extension',[.07,-.34,s*1.154])
    // In profile the gloss blade grows upward just ahead of the arch,
    // revealing the lower painted extrusion below it.
    const spear=[[-1.084,.24],[-.847,.255],[-.311,.276],[.367,.299],[.836,.321],
      [.912,.344],[1.106,.556],[1.115,.507],[1.081,.302],[.957,.213],
      [.804,.192],[-.891,.188],[-1.083,.207]]
    patch(black,wing,spear,.018,.026)
    line(gun,wing,spear.slice(0,7),.021,.004)
    skin(paint,[[.165,.018],[.181,.024],[.215,.023],[.234,.011]].map(([y,d])=>
      seq(58,t=>wing(mix(-1.086,1.078,t),y+.039*t**8,d))))
    begin(side+' rear window trim and embossed M5 badge',[.46,.71,s*1.119])
    const quarter=(x,v,d=0)=>c.sideGlass(s,x,c.belt(x)+v,d)
    const kink=[[1.277,.024],[1.319,.066],[1.399,.172],[1.442,.207],[1.488,.201],
      [1.614,.143],[1.647,.104],[1.625,.059],[1.546,.035],[1.368,.019]]
    patch(black,quarter,kink,.014,.017)
    line(trim,quarter,kink.slice(0,6),.017,.005)
    badge((a,b)=>quarter(1.479+s*a*.925,.107+b*1.062,.023),gun)
    if(s>0){
      begin('Left front charging flap',[-.779,.24,1.231])
      const flap=[[-1.134,.793],[-1.117,.817],[-1.09,.826],[-.918,.835],[-.899,.831],
        [-.889,.813],[-.889,.677],[-.904,.66],[-.96,.654],[-1.05,.662],
        [-1.091,.682],[-1.125,.723],[-1.138,.758]]
      patch(paint,wing,flap,.005,.011)
      line(trim,wing,[...flap,flap[0]],.006,.0026)
    }
  }
  begin('Roof contours and shark fin antenna',[0,1.345,0])
  for(const s of [-1,1]){
    strip(paint,seq(45,t=>c.roofAt(mix(c.roofStart,c.roofFinish,t),s*.967)),.012)
    skin(black,seq(34,t=>seq(8,i=>{
      const p=c.roofAt(mix(c.roofStart,c.roofFinish,t),s*(.346+.081*i+.036*t))
      p[1]+=.0005+.003*Math.sin(i*Math.PI)*Math.sin(t*Math.PI)
      return p
    })))
  }
  skin(black,[[1.136,.002,.002],[1.179,.017,.023],[1.241,.026,.042],[1.281,.018,.038],[1.303,.003,.004]]
    .map(([x,w,h])=>seq(14,t=>[x,c.roofAt(x,0)[1]-.002+h*Math.sin(t*Math.PI),w*Math.cos(t*Math.PI)])))
}

export const design={
  transmission:zfAutomatic,electrification:bmwElectric,
  sections:g90,rearFascia,register:registerTrim,headerMatch:true,archPower:2.064,lip:.032,
  bonnet:{dome:.025,wing:.016},mirrorHalfSpan:1.078,mirrorStation:-.493,mirrorRise:-.008,
  wingMirrors:true,flushHandles:true,smoke:true,darkRoof:true,lightPillars:true,
  handles:{height:.068,inset:.006,offset:.219},pillarRake:.124,glassInset:.137,
  sideEnd:1.647,quarterSweep:.212,quarterDivider:false,
  leather:0x24262d,insert:0xbdbfc4,accent:0x4386d0,fuelSide:-1,
  details,interior,auxiliaries
}
