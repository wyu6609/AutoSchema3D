import {MeshStandardMaterial} from 'three'
import {X,Y,Z,add,axis,rot,circle,Casting} from './castings.js'
import {tractionPack} from './toyotaHybridPack.js'

const black=0x17191c,slate=0x373d47,iron=0x5e6266,silver=0xb3bdc3,steel=0x868e95
const brass=0xcb954d,red=0xc51b27,sides=[-1,1]

// Demonstration in high range with the front output engaged. The reduction
// carrier is visible beside the dog collar. Both sprockets share shaft speed.
export function transfer({item},center,ratio){
  const takeoff=add(center,Z,.16)
  for(const [i,p] of [center,takeoff].entries()){
    const system=item(i?'Front output sprocket and flange':'Transfer shaft and high range collar','drive',
      [.11,-.21,i?.243:-.115],{pivot:p,dir:X,speed:ratio})
    system.disk(steel,p,X,.022,.196)
    system.disk(brass,add(p,X,.026),X,.051,.021,24)
    circle(22,a=>{
      const y=Math.cos(a)*.051,z=Math.sin(a)*.051
      system.box(silver,add(add(add(p,X,.026),Y,y),Z,z),[.022,.01,.007],0,rot(X,a))
    })
    system.disk(iron,add(p,X,i?-.068:.066),X,.039,.028,16)
  }
  const range=item('Transfer low range planetary set','drive',[.031,.282,-.108],{pivot:center,dir:X,speed:ratio})
  const sun=add(center,X,-.042)
  range.disk(brass,sun,X,.026,.049,24)
  circle(4,a=>{
    const p=add(add(sun,Y,.046*Math.cos(a)),Z,.046*Math.sin(a))
    range.disk(steel,p,X,.02,.042,16)
    range.disk(iron,p,X,.009,.046,14)
  })
  range.lathe(iron,sun,X,[[.066,-.024],[.074,-.024],[.074,.024],[.066,.024],[.066,-.024]],26)
  const chain=item('Transfer chain and shift fork','drive',[.214,.136,.212])
  const start=add(center,X,.026)
  for(const s of sides){
    for(let i=0;i<12;i++)chain.box(steel,add(add(start,Y,s*.056),Z,(i+.5)*.16/12),[.027,.008,.012])
    const pivot=add(start,Z,s>0?.16:0)
    for(let i=0;i<14;i++){
      const a=(i+.5)*Math.PI/14*s
      chain.box(steel,add(add(pivot,Y,.056*Math.cos(a)),Z,.056*Math.sin(a)),[.027,.008,.011],0,rot(X,a))
    }
  }
  chain.bar(iron,add(center,Y,.061),[-.261,.836,.091],.018,.016)
}

export function fuelTank({item}){
  const tank=item('Left fuel tank and protective shield','frame',[.22,-.32,.343])
  tank.box(slate,[.331,.414,.282],[1.145,.181,.27],.034)
  tank.box(steel,[.328,.316,.282],[1.161,.01,.284])
  for(const x of [-.058,.724])tank.path(iron,[[x,.47,.133],[x,.328,.135],[x,.306,.162],
    [x,.306,.395],[x,.329,.426],[x,.482,.427]],.009)
  tank.disk(silver,[.415,.502,.279],Y,.066,.019)
  tank.path(black,[[.837,.481,.319],[.928,.541,.421],[1.035,.832,.561],[1.486,.946,.712],[1.495,1.132,.901]],.022)
}

export function exhaust({item,motor,running:r}){
  for(const [i,port] of motor.exhaust.entries()){
    const z=port[2],pipe=item((i?'Driver':'Passenger')+' bank catalysts','exhaust',[-.161,-.196,Math.sign(z)*.389])
    const outlet=[-.985,.381,z]
    pipe.path(steel,[port,[-1.092,.49,z],outlet],.029)
    pipe.disk(iron,[-.872,.381,z],X,.052,.224,18)
    const via=i?[[-.648,.346,.237],[-.589,.33,.165],[-.569,.33,-.135]]:[[-.652,.385,-.24]]
    pipe.path(silver,[[-.763,.381,z],...via,[-.41,.39,-.241]],.027)
  }
  const tube=item('Centre pipe and resonator','exhaust',[.15,-.204,-.364])
  tube.rod(steel,[-.418,.39,-.241],[.221,.39,-.241],.034)
  tube.disk(silver,[-.133,.39,-.241],X,.059,.319,20)
  tube.box(steel,[.56,.39,-.251],[.69,.153,.242],.049)
  for(const x of [.281,.829])tube.box(silver,[x,.39,-.251],[.011,.155,.244],.005)
  const tip=item('Passenger side angled exhaust tip','exhaust',[.44,-.204,-.592])
  const join=[2.123,.404,-.707]
  tip.path(steel,[[.895,.39,-.251],[1.162,.47,-.222],[1.394,.61,-.25],
    [1.568,.603,-.306],[1.662,.566,-.468],[1.804,.411,-.554],join],.032,30)
  const dir=axis(join,r.tip)
  tip.lathe(iron,r.tip,dir,[[.032,-.266],[.047,-.173],[.047,0],[.042,0],[.042,-.181],[.032,-.266]],24)
  tip.disk(black,add(r.tip,dir,-.119),dir,.042,.007,20)
}

export function cooling({item,motor,low}){
  const x=-1.963,y=.766
  const core=item('Radiator, end tanks and pressure cap','cooling',[-.439,.077,0])
  core.box(slate,[x,y,0],[.039,.482,.735])
  const ac=item('Air conditioning condenser','cooling',[-.521,-.14,0])
  ac.box(iron,[x-.057,y,0],[.019,.434,.709])
  const n=low?18:34
  for(let j=0;j<n;j++){
    core.box(steel,[x-.021,y+.462*(j/(n-1)-.5),0],[.008,.004,.731])
    ac.box(slate,[x-.068,y+.419*(j/(n-1)-.5),0],[.004,.006,.705])
  }
  const plumbing=item('Radiator inlet and return hoses','cooling',[-.26,.205,-.217])
  for(const s of sides){
    core.box(black,[x,y+.25*s,0],[.058,.04,.765],.008)
    core.box(silver,[x,y,s*.373],[.048,.478,.013])
    const end=motor.coolant[s===1?0:1]
    plumbing.path(black,[[x+.02,y+s*.243,.285],[x+.119,y+s*.189,.276],[x+.179,end[1],.245],end],.017)
    plumbing.disk(silver,end,X,.021,.014)
  }
  core.disk(silver,[x,1.046,.284],Y,.029,.022)
  const pivot=[-1.802,y,0],shroud=item('Fan shroud and fluid coupling','cooling',[-.358,.273,0])
  shroud.lathe(black,pivot,X,[[.209,-.136],[.224,-.137],[.217,.027],[.209,.027],[.209,-.136]],36)
  shroud.disk(steel,add(pivot,X,.079),X,.021,.193)
  shroud.disk(iron,pivot,X,.068,.059,24)
  const fan=item('Viscous cooling fan blades','cooling',[-.284,-.191,.113],{pivot,dir:X,speed:3.583})
  circle(7,a=>{
    const p=(r,t)=>add(add(pivot,Y,r*Math.cos(t)),Z,r*Math.sin(t))
    fan.bar(0xc7c2b5,p(.05,a),p(.199,a+.214),.02,.054)
  })
}

export function auxiliaries(context){
  const {item,axis:a,tire,motor}=context
  const center=[a,tire,0],hub=add(center,Z,.115)
  const collar=item('Rear differential locking sleeve','drive',[.337,.173,.237],{pivot:hub,dir:Z})
  collar.disk(brass,hub,Z,.058,.035,26)
  circle(10,t=>collar.box(silver,add(add(hub,X,.056*Math.cos(t)),Y,.056*Math.sin(t)),
    [.014,.012,.025],0,rot(Z,t)))
  const actuator=item('Rear differential lock actuator and shift fork','drive',[.241,.283,.111])
  actuator.disk(iron,[a-.088,tire+.095,.133],Z,.034,.121,18)
  actuator.box(slate,[a-.066,tire+.063,.11],[.052,.085,.044],.01)
  actuator.bar(steel,[a-.07,tire+.069,.107],[a-.023,tire+.055,.107],.012,.018)
  const spare=item('Underfloor full size spare and hoist','wheels',[.591,-.527,0])
  const p=[2.106,.408,0]
  spare.lathe(black,p,Y,[[.228,-.094],[.283,-.132],[.348,-.121],[tire,-.103],[tire,.103],
    [.348,.122],[.283,.132],[.228,.094],[.228,-.094]],48)
  spare.lathe(slate,p,Y,[[.044,.026],[.17,.032],[.224,-.097],[.237,-.097],[.23,.099],[.202,.098],[.163,.05],[.044,.034]],32)
  spare.disk(steel,add(p,Y,.071),Y,.014,.207)
  spare.box(iron,p,[.193,.019,.041])
  const skid=item('Quarter inch aluminium front skid plate','frame',[-.413,-.265,0])
  skid.box(silver,[-1.414,.247,.001],[.821,.00635,.738])
  skid.box(0x42484f,[-1.949,.333,0],[.307,.00635,.738],.003,rot(Z,-.596))
  for(const s of sides){
    for(const x of [-1.134,-1.757])skid.disk(iron,[x,.247,s*.308],Y,.015,.00635,6)
    skid.bar(iron,[-1.311,.257,.348*s],[-1.306,.503,.472*s],.027,.038)
  }
  for(const z of [-.246,-.082,.082,.246])skid.box(black,[-1.969,.341,z],[.089,.007,.083],.003,rot(Z,-.596))
  hybridDrive(context)
  const intake=item('Driver airbox and mass airflow sensor','intake',[-.162,.314,-.351],{housing:true})
  const [u,v,w]=motor.airbox
  const air=[motor.origin[0]+w*.001,motor.origin[1]+v*.001,-u*.001]
  intake.box(black,air,[.269,.123,.205],.019)
  intake.box(slate,add(air,Y,.05),[.272,.015,.214])
  intake.path(black,[add(air,Z,.08),[-1.738,.922,.584],[-1.902,.963,.51]],.035)
  intake.disk(slate,[-1.902,.963,.51],X,.041,.019,20)
  intake.disk(black,[-1.914,.963,.51],X,.034,.013,20)
  intake.box(iron,add(air,Y,.069),[.046,.024,.038])
  const aux=item('12 V auxiliary battery and hold-down bracket','battery',[.24,.13,.42])
  aux.box(black,[2.126,.844,.732],[.235,.205,.176],.008)
  aux.box(slate,[2.126,.95,.732],[.246,.015,.186])
  aux.box(steel,[2.126,.966,.732],[.027,.013,.208])
  for(const s of sides){
    aux.disk(steel,[2.126,.854,.732+s*.099],Y,.005,.235,8)
    aux.disk(s>0?red:iron,[2.126+s*.082,.967,.786],Y,.016,.024,8)
  }
  const tray=item('Engine bay fuse box','frame',[-.185,.292,.422])
  tray.box(slate,[-1.279,.941,-.488],[.23,.119,.157],.016)
}

// The motor sits on the transmission input in the 88 mm pocket between
// crank flange and converter. The engine disconnect sits inside the rotor.
function hybridDrive(context){
  const {item,motor,part}=context
  const [x,y]=motor.origin
  const hub=[x+motor.spacing*.002+.006+.061,y,0]
  const rotor=item('Traction motor rotor','hybrid',[.268,.136,.055],{pivot:hub,dir:X,speed:motor.finalDrive})
  rotor.lathe(steel,hub,X,[[.069,-.026],[.086,-.026],[.086,.026],[.069,.026],[.069,-.026]],36)
  // The K0 hub and steel plates stay on the engine side. The outer drum
  // and its alternating discs remain on the motor side with K0 released.
  const clutch=part('L580F K0 engine disconnect clutch','gearbox',[-.23,.16,.21])
  const hubSide=new Casting(),motorSide=new Casting(),piston=new Casting()
  hubSide.disk(iron,hub,X,.019,.082,24)
  hubSide.lathe(steel,hub,X,[[.016,-.028],[.034,-.028],[.034,.029],[.016,.029],[.016,-.028]],24)
  circle(12,t=>hubSide.box(steel,[hub[0],y+.034*Math.cos(t),.034*Math.sin(t)],[.053,.004,.004],0,rot(X,t)))
  for(let j=-4;j<=4;j++){
    const r=j%2?.064:.059,w=j%2?.037:.033
    const stack=j%2?motorSide:hubSide
    stack.lathe(j%2?0x98512c:silver,add(hub,X,j*.005),X,[[w,-.002],[r,-.002],[r,.002],[w,.002],[w,-.002]],28)
  }
  circle(14,t=>motorSide.box(iron,[hub[0],y+.065*Math.cos(t),.065*Math.sin(t)],[.058,.006,.008],0,rot(X,t)))
  piston.lathe(steel,hub,X,[[.036,-.027],[.062,-.027],[.062,-.022],[.036,-.022],[.036,-.027]],28)
  const finish=new MeshStandardMaterial({vertexColors:true,metalness:.54,roughness:.435})
  const hubNode=hubSide.bake(clutch,finish,hub)
  const drumNode=motorSide.bake(clutch,finish,hub)
  const pistonNode=piston.bake(clutch,finish,hub)
  context.auxiliaryPose=(seconds,amount,phase,operation)=>{
    const closed=operation?.combustion??true
    drumNode.rotation.x=seconds*2*Math.PI*motor.wheelRate*motor.finalDrive
    hubNode.rotation.x=closed?drumNode.rotation.x:0
    pistonNode.position.x=hub[0]-(closed?0:.004)
  }
  const stator=item('i-FORCE MAX stator and copper windings','hybrid',[-.236,.253,-.133])
  stator.lathe(iron,hub,X,[[.096,-.032],[.134,-.032],[.134,.032],[.096,.032],[.096,-.032]],36)
  circle(24,a=>{
    const p=(x,r)=>[hub[0]+x,y+r*Math.cos(a),r*Math.sin(a)]
    stator.rod(0xbb5d27,p(-.037,.117),p(.037,.117),.011)
    rotor.rod(0x327694,p(-.025,.083),p(.025,.083),.005)
  })
  const jacket=item('Hybrid motor cooling jacket','hybrid',[.049,.409,.353],{housing:true})
  jacket.lathe(slate,hub,X,[[.134,-.039],[.145,-.039],[.145,.039],[.134,.039],[.134,-.039]],36)
  circle(12,t=>jacket.disk(steel,[hub[0],y+.143*Math.cos(t),.143*Math.sin(t)],X,.006,.082,6))
  const pan=item('L580F transmission oil pan and sump ribs','gearbox',[.085,-.34,.115])
  pan.box(slate,[-.741,.499,0],[.397,.031,.158],.014)
  for(let j=-6;j<=6;j++)pan.box(iron,[-.741+j*.026,.482,0],[.009,.006,.127])
  for(const s of sides)for(let i=-4;i<=4;i++)pan.disk(steel,[-.741+i*.043,.49,s*.076],Y,.006,.014,6)
  pan.disk(silver,[-.915,.481,0],Y,.009,.01,6)
  const power=item('Inverter and high voltage cables','hybrid',[-.09,.34,-.406])
  power.box(steel,[hub[0],y+.186,0],[.226,.084,.243],.016)
  const [px,py,pz]=tractionPack({item,id:'4runner'})
  for(const s of sides){
    const lead=[[px,py,pz+s*.019],[1.409,.737,-.329+s*.015],[.965,.482,-.375+s*.015],
      [0,.42,-.369+s*.015],[hub[0]+.19,.616,-.195+s*.015],[hub[0],y+.164,s*.044]]
    power.path(0xfe701a,lead,.012,32)
    if(s>0)power.userData.powerPath=lead
  }
}
