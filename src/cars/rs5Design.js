import {zfAutomatic} from './performanceAutomatics.js'
import {CylinderGeometry, ExtrudeGeometry, Shape, Vector2, TorusGeometry} from 'three'
import {seq,mix} from './bodyKit.js'
import {interior} from './rs5Interior.js'
import {sportback} from './rs5Sections.js'
import {registerTrim} from './panelTools.js'
import {rs5Front} from './rs5Front.js'
import {rs5Rear} from './rs5Rear.js'

export const design={
  transmission:zfAutomatic,
  sections:sportback,register:registerTrim,headerMatch:true,
  bonnet:{dome:.026,wing:.013,ridge:.012},
  details,interior,wheel,auxiliaries,hoodCreases:true,
  mirrorHalfSpan:1.0145,mirrorStation:-.52,mirrorRise:-.037,paintedMirrors:true,
  handles:{offset:.181,height:.125,inset:.008},smoke:true,chromeWindow:true,
  pillarRake:.114,quarterTip:.328,glassInset:.153,quarterPillar:[1.122,.026,-.104],
  sideEnd:1.541,archPower:2.07,lip:.047,
  leather:0x1b2026,insert:0x33383e,accent:0xbc2332
}

const signs=[-1,1]
const side=s=>s===1?'Left ':'Right '
const loop=arr=>[...arr,arr[0]]

function details(c){
  const {begin,flank,roofAt,strip,line,patch,skin,black,gun,satin,trim,glass}=c
  rs5Front(c)
  rs5Rear(c)
  // Reinforcement paths follow Audi's 2016-24 roof and door sections.
  // Offset beams inboard of the outer skin to clear the door cards.
  for(const s of signs){
    // Keep the intrusion tubes behind the deepest point of the pressed door.
    const rail=(x,y)=>[x,y,s*.764]
    begin(side(s)+'B-pillar reinforcement and inner sill',[.016,.072,s*.414],'frame')
    c.box(gun,.008,.212,s*.742,2.017,.098,.114,.022)
    const pillar=(x,y,d)=>[x,y,s*(c.sideGlass(1,x,y)[2]-.045-d)]
    const z=s*.772
    skin(gun,[[.003,.222,.186],[.113,.291,.338],[.181,.312,.78]].map(([a,b,y])=>[[a,y,z],[b,y,z]]))
    skin(gun,[[.181,.312,.78],[.202,.302,.951],[.321,.397,c.top(.36)-.027]]
      .map(([a,b,y])=>[pillar(a,y,0),pillar(b,y,0)]))
    begin(side(s)+'front door intrusion beam',[-.275,.161,s*.961],'frame')
    c.rod(satin,rail(-.856,.607),rail(.131,.431),.038)
    begin(side(s)+'rear door intrusion beams',[.278,.136,s*.961],'frame')
    c.rod(satin,rail(.319,.682),rail(.839,.342),.04)
    c.rod(satin,rail(.69,.868),rail(.997,.604),.023)
    const wing=(x,y,d)=>flank(s,x,y,d)
    begin(side(s)+'front arch trim and sill blade',[-.155,-.096,s*.676])
    const vent=[[-.994,.815],[-.913,.822],[-.703,.819],[-.661,.799],
      [-.904,.786],[-.946,.789]]
    patch(black,wing,vent,.009,.009)
    line(satin,wing,[[-.96,.811],[-.91,.802],[-.707,.808]],.017,.003)
    for(let i=0;i<3;i++)line(gun,wing,[[-.936+i*.018,.794],[-.926+i*.018,.814]],.018,.003)
    const sill=(x,y,d)=>wing(x,y+.014*(x+1)/2,d)
    skin(satin,[[.171,.001],[.185,.049],[.194,.049],[.217,.03],[.235,0]]
      .map(([h,d])=>seq(56,t=>sill(-1.019+2.038*t,h+.005*Math.cos(2*Math.PI*t),
        d*(.56+.44*Math.sin(Math.PI*t)**.42)))))
    const crease=seq(80,t=>{
      const x=-.928+1.933*t
      return [x,.278+.101*t+.007*Math.sin(t*Math.PI)]
    })
    skin(c.paint,[[0,0],[.013,.01],[.024,0]].map(([h,d])=>
      crease.map(([x,y])=>wing(x,y+h,d))))
  }
  begin('Tinted glass sunroof',[.13,1.64,0])
  const panel=(x,v,h)=>{
    const p=roofAt(x,v)
    p[1]+=h
    return p
  }
  // Follow the crown of the roof, keeping the glass flush with the seals.
  const aperture=[[-.232,-.828],[.355,-.828],[.355,.828],[-.232,.828]]
  skin(black,seq(24,t=>seq(30,v=>panel(-.232+.587*t,(v*2-1)*.828,.001))))
  skin(glass,seq(24,t=>seq(30,v=>panel(-.223+.568*t,(v*2-1)*.816,.0016))))
  line(trim,panel,loop(aperture),.001,.003)
  for(const s of signs)strip(trim,seq(38,t=>panel(c.roofStart+(c.roofFinish-c.roofStart)*t,.934*s,.002)),.003)
  // The roof antenna peak itself sits 12 mm above the highest roof point.
  skin(black,[[1.023,.004,.002],[1.076,.024,.025],[1.131,.021,.053],
    [1.151,.009,1.399-roofAt(1.151,0)[1]+.002],[1.16,.003,.004]].map(
    ([x,w,h])=>seq(18,t=>panel(x,w*Math.cos(Math.PI*t),h*Math.sin(Math.PI*t)-.002))))
}

// The ten straight arms fan out over a shallow dish. Keep the five bolts
// between spokes. Both axles reuse this single casting and tyre geometry.
function wheel({wheel,B,lip,color,edge,radial,rot,Z}){
  const outline=[[.062,-.021],[.089,-.013],[B-.024,-.009],[B,-.016],
    [B,.016],[B-.024,.009],[.089,.013],[.062,.021]]
  for(let i=0;i<10;i++){
    const a=(i+.5)*Math.PI/5
    const geo=new ExtrudeGeometry(new Shape(outline.map(p=>new Vector2(...p))),
      {depth:.016,bevelSegments:1,bevelSize:.001,bevelThickness:.001})
    const pos=geo.attributes.position
    for(let j=0;j<pos.count;j++){
      const t=(pos.getX(j)-.062)/(B-.062)
      pos.setZ(j,pos.getZ(j)+mix(.059,lip-.016,t)+.007*Math.sin(t*Math.PI))
    }
    geo.computeVertexNormals()
    wheel.put(geo,color,null,rot(Z,a))
    for(const s of signs)wheel.path(edge,[
      radial(.077,a+s*.165,.079),radial(.146,a+s*.061,.101),radial(B-.008,a+s*.032,lip)
    ],.0016,6,5)
  }
  for(let i=-1.5;i<=1.5;i++)wheel.put(new TorusGeometry(.0073,.0012,5,16),edge,[.011*i,0,lip*.53+.033])
}

// Sectioned superposition stages outboard of the common rear carrier.
// The clutch stack rotates with the shaft. Fluid pressure and clutch slip
// are not simulated. Hardpoints and internal clearances are illustrative.
function auxiliaries({item,axis,tireRear,running,id}){
  const [x,y,z]=running.tip
  const Z=[0,0,1],steel=0x9aa4ae,bronze=0xc99a61,iron=0x3f484f
  const tray=item('Luggage floor and battery tray','frame',[.463,.089,0])
  tray.box(iron,[1.888,.493,0],[.487,.024,1.03],.011)
  const battery=item('12 V starter battery and hold-down','frame',[.698,.316,0])
  battery.box(0x20232a,[1.89,.596,-.061],[.194,.189,.349],.01)
  battery.box(iron,[1.89,.692,-.061],[.194,.014,.349])
  for(const s of signs){
    battery.disk(s===1?0xbf2426:steel,[1.924,.707,-.061+s*.139],[0,1,0],.014,.029)
    battery.bar(steel,[1.89+s*.105,.496,-.061],[1.89+s*.105,.703,-.061],.011,.015)
    tray.box(steel,[1.892,.51,s*.336],[.421,.014,.016])
  }
  battery.box(steel,[1.89,.703,-.061],[.219,.01,.026])
  // The C8's second supply occupies the right luggage side, leaving
  // the central tray for the 48 V battery (Audi rescue sheet 9823).
  if(id==='rs7r'){
    for(const geometry of battery.parts)
      geometry.translate(-1.89,0,.061).rotateY(Math.PI/2).translate(2.012,0,-.691)
    tray.box(iron,[2.012,.493,-.691],[.397,.024,.246])
  }
  const control=item('Rear differential hydraulic pump and valve block','drive',[.41,.326,0])
  control.box(iron,[axis+.108,tireRear,0],[.044,.102,.149],.013)
  control.disk(steel,[axis+.144,tireRear,0],Z,.031,.141,14)
  for(const s of signs){
    const centre=[axis,tireRear,s*.191]
    const name='Rear differential '+side(s).toLowerCase()
    // Two internal meshes on one eccentric ring. Illustrative tooth counts
    // preserve the Audi reference overdrive (22/30 * 24/16 = 1.10).
    const module=.0035,off=4*module
    const ring=item(name+'stepped internal gear','drive',[.16,.25,s*.234],
      {pivot:[axis+off,tireRear,0],dir:Z,speed:22/30})
    const overdrive=item(name+'superposition gears','drive',
      [.27,.139,s*.291],{pivot:centre,dir:Z,speed:1.1})
    const input=item(name+'input sun and flange','drive',[.223,.183,s*.149],
      {pivot:centre,dir:Z})
    input.disk(iron,centre,Z,.018,.114,24)
    ring.lathe(iron,[axis+off,tireRear,s*.173],Z,[[.054,-.013],[.059,-.013],[.059,.013],[.054,.013]],32)
    for(const [k,sun,n] of [[-1,input,22],[1,overdrive,16]]){
      const centreZ=s*(.173+.014*k),r=n*module/2,outer=r+off
      sun.disk(steel,[axis,tireRear,centreZ],Z,r-.001,.017,24)
      ring.lathe(steel,[axis+off,tireRear,centreZ],Z,[[outer+.001,-.009],[.059,-.009],
        [.059,.009],[outer+.001,.009],[outer+.001,-.009]],32)
      for(const [gear,count,cx,radius,phase] of [[sun,n,axis,r,0],[ring,n+8,axis+off,outer,.5]]){
        for(let i=0;i<count;i++){
          const a=(i+phase)*Math.PI*2/count
          gear.disk(bronze,[cx+Math.cos(a)*radius,tireRear+Math.sin(a)*radius,centreZ],Z,.0024,.017,6)
        }
      }
    }
    const pack=item(name+'wet clutch pack','drive',
      [.306,.083,s*.425],{pivot:centre,dir:Z})
    for(let i=0;i<9;i++)pack.disk(i%2?bronze:steel,[axis,tireRear,s*(.206+i*.005)],Z,.056,.004,20)
    const ram=item(name+'hydraulic piston','drive',[.447,.212,s*.389])
    ram.disk(iron,[axis,tireRear,s*.256],Z,.057,.014,24)
    ram.path(steel,[[axis+.144,tireRear,s*.066],[axis+.113,tireRear+.045,s*.162],
      [axis+.065,tireRear+.03,s*.256],[axis+.046,tireRear+.023,s*.256]],.005)
    if(running.tips===4)continue // ABT uses four individual round finishers.
    // The flared oval finisher surrounds the central circular tailpipe.
    const outlet=item(side(s)+'RS oval exhaust finisher','exhaust',[.607,-.068,s*.538])
    const oval=(r,t=0)=>seq(36,u=>[x+.016+t,y+.06*r*Math.cos(Math.PI*2*u),s*z+.121*r*Math.sin(Math.PI*2*u)])
    outlet.path(0xc5c9cd,oval(1),.007,36,7)
    outlet.path(0x17191d,oval(.93,-.004),.006,36,6)
    const sleeve=new CylinderGeometry(.059,.059,.093,32).rotateZ(Math.PI/2).scale(1,1,2)
    outlet.put(sleeve,0x17191d,[x-.039,y,s*z])
  }
}
