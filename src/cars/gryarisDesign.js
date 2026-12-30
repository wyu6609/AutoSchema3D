import {grFourManual} from './toyotaManual.js'
import {curve,material,mix,seq} from './bodyKit.js'
import {wheel,transfer,auxiliaries} from './grcorollaChassis.js'
import {interior} from './grcorollaCabin.js'
import {rearFascia} from './grHatch.js'

const sides=[-1,1]
const both=p=>[...p,...p.slice().reverse().map(([u,v])=>[-u,v])]
function steering({item,floor,base},{x,radius:y,z}){
  const rack=item('Steering rack with electric assist','suspension',[-.165,.07,-.354])
  rack.disk(0x8e989e,[x+.172,y+.046,0],[0,0,1],.029,.759)
  rack.disk(0x43494e,[x+.192,y+.096,-.149],[0,0,1],.038,.176)
  const column=item('Steering intermediate shaft and two universal joints','suspension',[-.034,.158,-.392])
  const joint=[base-.106,floor+.173,-.271],pinion=[x+.204,y+.113,-.288]
  rack.rod(0x4b4e51,[x+.173,y+.046,-.264],pinion,.022)
  column.rod(0xc0c9cb,pinion,joint,.019)
  for(const p of [joint,pinion]){
    column.disk(0x797e82,p,[0,1,0],.013,.05)
    column.disk(0x414345,p,[0,0,1],.014,.053)
  }
  for(const s of sides)rack.rod(0x81888d,[x+.172,y+.046,s*.36],[x+.104,y+.016,s*(z-.092)],.014)
}

function sideStamp(x,y,axis,tire,section){
  const radius=Math.hypot(Math.abs(x)-axis,Math.max(y-tire,0))
  const swell=Math.exp(-(((radius-.411)/(x<0?.112:.152))**2))
  return mix(section,.889,swell*curve(.177,.39,y)*curve(.864,.633,y))
}

function details(c){
  const {begin,skin,patch,line,oval,strip,mesh,rod,box,flank,roofAt,roofStart,roofFinish,
    black,gun,red,led,daylight,trim,alloy,amber,rubber,satin,lens,detail}=c
  const front=(u,v,d=0)=>c.nose(u,v,.601*d)
  const back=(u,v,d=0)=>c.tail(u,v,.658*d)
  const emblem=(f,y)=>{
    const at=(u,v)=>f(u,v,.054)
    patch(black,f,seq(32,t=>[.098*Math.cos(6.283*t),y+.096*Math.sin(6.283*t)]),.042)
    for(const [r,h,k] of [[.085,.073,0],[.024,.069,0],[.07,.023,.024]])oval(alloy,at,0,y+k,r,h,.005)
  }
  const badge=(f,x,y)=>{
    for(const s of sides){
      const p=x+s*.027
      patch(s>0?black:red,f,[[p-.027,y-.026],[p+.027,y-.026],[p+.027,y+.026],[p-.027,y+.026]],.053)
      line(alloy,f,[[p+.017,y-.012],[p-.013,y-.012],[p-.004,y+.014],[p+.016,y+.014]],.062,.003)
    }
  }
  begin('GR mesh grille and lower lip',[-.813,-.157,0])
  const opening=both([[0,.725],[.321,.725],[.431,.696],[.482,.633],[.57,.151],[.537,.086],[0,.081]])
  patch(black,front,opening,.029,.027)
  const cells=both([[0,.667],[.358,.667],[.442,.61],[.524,.175],[.501,.137],[0,.134]])
  patch(rubber,front,cells,.035,.005)
  mesh(gun,front,cells,detail===1?.071:.051,.041)
  patch(black,front,both([[0,.957],[.356,.913],[.507,.781],[.332,.772],[0,.705]]),.031)
  patch(black,front,both([[0,.157],[.602,.158],[.828,.085],[.859,.031],[.693,.012],[0,.008]]),.042)
  emblem(front,.832)
  badge(front,.342,.554)
  begin('Rear bumper diffuser and exhaust bezels',[.751,-.166,0])
  patch(black,back,both([[0,.243],[.496,.26],[.69,.202],[.756,.068],[.711,-.021],[0,-.017]]),.036)
  patch(red,back,[[-.095,.086],[.095,.086],[.085,.131],[-.085,.131]],.045)
  for(const s of sides){
    const side=s>0?'Left':'Right'
    const f=(u,v,d)=>front(s*u,v,d),b=(u,v,d)=>back(s*u,v,d)
    const exhaust=(u,v)=>b(.582+.086*u,.101+.083*v,.041)
    oval(gun,exhaust,0,0,1,1,.007)
    begin(side+' LED projector headlight',[-.764,.276,s*.674])
    const lensPath=[[.173,.917],[.43,.99],[.78,1.018],[.941,1.01],[.882,.892],
      [.771,.746],[.65,.711],[.529,.727],[.399,.849]]
    patch(black,f,lensPath,.023,.011)
    patch(gun,f,[[.413,.931],[.733,.976],[.909,.993],[.767,.802],[.623,.741],[.487,.799]],.032,.004)
    for(const [u,v,r] of [[.596,.875,.044],[.719,.879,.031]]){
      rod(alloy,f(u,v,.027),f(u,v,.051),r,22)
      rod(black,f(u,v,.05),f(u,v,.062),r*.806,22)
      rod(lens,f(u,v,.061),f(u,v,.071),r*.576,22)
      rod(daylight,f(u,v,.071),f(u,v,.075),r*.331,18)
    }
    line(daylight,f,[[.34,.927],[.456,.891],[.537,.766],[.663,.747],[.764,.789],[.913,.993]],.067,.007)
    line(amber,f,[[.84,.927],[.902,.968]],.071,.005)
    const vent=[[.543,.658],[.681,.716],[.775,.655],[.825,.244],[.753,.151],[.605,.148]]
    patch(black,f,vent,.034,.017)
    patch(gun,f,[[.602,.63],[.673,.651],[.724,.598],[.758,.335],[.618,.326]],.041,.008)
    for(let i=0;i<5;i++)line(black,f,[[.617,.39+.041*i],[.745-.006*i,.39+.041*i]],.05,.004)
    rod(satin,f(.684,.233,.023),f(.684,.233,.067),.039,22)
    rod(daylight,f(.684,.233,.067),f(.684,.233,.076),.024,22)
    begin(side+' wraparound tail lamp',[.693,.307,s*.758])
    const path=[[.579,.984],[.923,1.016],[.979,.928],[.932,.702],[.674,.692],[.55,.826]]
    patch(black,b,path,.026,.018)
    patch(red,b,[[.622,.969],[.916,.99],[.946,.933],[.911,.733],[.69,.727],[.614,.844]],.036,.01)
    patch(gun,b,[[.717,.929],[.871,.947],[.881,.817],[.697,.807]],.042,.005)
    line(led,b,[[.636,.949],[.917,.965],[.932,.934],[.899,.75],[.684,.743],[.634,.791]],.068,.008)
    line(satin,b,[[.682,.842],[.835,.851]],.066,.006)
    const wing=(t,q)=>{
      const x=mix(1.492,c.rx,t)
      return flank(s,x,c.belt(x)-.018-(.035+.152*t)*q,.021)
    }
    skin(red,seq(24,t=>seq(16,q=>wing(t,q))))
    strip(led,seq(21,t=>wing(t,.076)),.006)
    skin(red,seq(14,t=>seq(16,q=>b(1-.083*t,.978-.228*q,.032))))
    strip(led,seq(14,t=>b(1-.083*t,.96,.032)),.006)
    line(red,b,[[.683,.374],[.858,.389]],.055,.012)
    begin(side+' lower sill blade',[0,-.17,s*1.127])
    skin(black,seq(34,t=>{
      const x=mix(-.91,.909,t)
      return [flank(s,x,.247,.01),flank(s,x,.194,.028),flank(s,x,.138,.029),flank(s,x,.134,-.047)]
    }))
  }
  begin('Liftgate garnish and camera',[.715,.487,0])
  skin(black,seq(15,t=>seq(34,u=>{
    const [x,y,z]=c.deckAt(t,1.295*(u-.5))
    return [x,y+.004,z]
  })))
  patch(black,back,both([[0,1.008],[.624,1.002],[.613,.781],[.436,.752],[0,.764]]),.031)
  emblem(back,.889)
  badge(back,-.452,.674)
  patch(trim,back,[[-.253,.698],[.253,.698],[.217,.461],[-.217,.461]],.029,.016)
  box(satin,1.861,.623,0,.014,.119,.321,.006)
  box(black,1.87,.623,0,.007,.109,.303,.003)
  begin('Forged carbon roof panel',[.149,1.232,0])
  const carbon=material('Forged carbon composite',0x23272b,.275,.429)
  carbon.polygonOffset=true
  carbon.polygonOffsetFactor=-1
  carbon.polygonOffsetUnits=-2
  skin(carbon,seq(39,t=>seq(36,v=>{
    const [x,y,z]=roofAt(mix(roofStart,roofFinish,t),1.873*(v-.5))
    return [x,y+.004,z]
  })))
  begin('Roof spoiler',[.713,.814,0])
  skin(black,seq(41,t=>{
    const [x,y,z]=roofAt(roofFinish,2*t-1)
    return [[x-.052,y-.013,z],[x,y+.021,z],[x+.201,y+.001,z],[x+.225,y-.044,z],[x+.054,y-.067,z],[x,y-.024,z]]
  }))
  box(led,roofFinish+.22,roofAt(roofFinish,0)[1]-.029,0,.012,.014,.333,.006)
  begin('Shark fin antenna',[.28,1.028,0])
  skin(black,[[.717,.001,.002],[.79,.022,.049],[.847,.028,.064],[.864,.001,.001]].map(
    ([x,w,h])=>seq(18,t=>[x,roofAt(x,0)[1]-.003+h*Math.sin(t*Math.PI),w*Math.cos(t*Math.PI)])))
}

export const design={
  transmission:grFourManual,
  coupe:true,rhd:true,smoke:true,darkRoof:true,lightPillars:true,manual:true,quarterDivider:false,
  mirrorHalfSpan:1.022,roofStart:-.172,roofFinish:1.075,deck:1.582,division:.345,
  sideEnd:1.154,quarterSweep:.148,quarterTip:.171,pillarRake:.113,firstDoor:-.892,
  roofProfile:{frontDrop:.045,peak:.32,rearDrop:.098,glassDrop:.365},
  bonnet:{dome:.041,wing:.016,ridge:.026},hoodCreases:true,
  haunch:{front:.432,rear:.55,power:3.7,flute:[.148,.268]},archPower:2.19,
  gap:.039,lip:.039,sill:.16,flare:.066,crease:.028,rake:.347,noseRake:.042,
  noseHeight:.559,hoodHeight:.614,cowlHeight:.637,waistHeight:.668,quarterHeight:.712,tailHeight:.68,
  sideStamp,fuelSide:1,leather:0x212325,insert:0x333942,accent:0xb51c24,
  details,interior,wheel,transfer,auxiliaries,steering,rearFascia,
}
