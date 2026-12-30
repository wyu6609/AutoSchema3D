import {secondPairAt} from './divoBoost.js'
import * as T from 'three'
import {castingKit,Casting,X,Y,Z,add,rot,circle,tau} from './castings.js'
import {iceDrive} from './iceDrive.js'
import {spur} from './collectionDrive.js'

const cast=0x9ca6b1,steel=0xb7c3c9,iron=0x4d5661,black=0x20252a,copper=0xbd753c,brass=0xd5b565
const sides=[-1,1]
const {sin,cos,PI}=Math
const v10Order=[1,5,2,3,4]
// See the documented Bugatti W16 family cycle in collection-internals.md.
// Opposing rods 1 and 9, 2 and 10 etc. meet at a common crankpin.
const w16Order=[1,14,9,4,7,12,15,6,13,8,3,16,11,2,5,10]

export function crankGeometry(id){
  // The V10 shares five crankpins, so ignition advances by alternating
  // 90 and 54 degree intervals over the two turns of the cycle.
  // W16 has a 45 degree firing interval. Its two narrow-angle rows
  // share a head at each side of the 90-degree block.
  const w=id==='divo'||id==='chiron',n=w?8:5
  const result=[]
  for(const s of sides)for(let j=0;j<n;j++){
    const lean=s*PI/4+(w?((j%2?1:-1)*PI/24):0)
    const number=j+1+(s>0?n:0)
    const fire=w?w16Order.indexOf(number)*PI/4:v10Order.indexOf(j+1)*2*tau/n+(s>0?PI/2:0)
    result.push({s,lean,fire,x:(j-(n-1)/2)*(w?.076:.09)+s*.0125,number,pin:lean-fire})
  }
  return result
}

function rotatingCore({id,config,part,profile},kit){
  const w=config.motor.layout==='W16'
  const {item}=kit,{origin,bore,stroke}=config.motor
  const radius=bore/2000,crankRadius=stroke/2000,rodLength=w?.153:.151,len=w?.32:.237
  const journals=crankGeometry(id)
  const core=item((w?'W16':'V10')+' crankshaft and counterweights','engine',[-.042,-.223,0],{pivot:origin,dir:X})
  core.disk(iron,origin,X,.022,len*2+.071,20)
  const block=item((w?'W16 staggered':'V10 dry-sump')+' cylinder block and liners','engine',[0,-.061,0],{housing:true})
  block.box(iron,add(origin,Y,-.076),[2*len,.033,.223],.009)
  const sump=item('Scavenge pumps and dry sump pan','engine',[0,-.321,.135])
  sump.box(cast,add(origin,Y,-.112),[len*1.79,.043,.205],.018)
  sump.disk(iron,add(add(origin,Y,-.098),Z,.129),X,.034,.267,22)
  for(const s of sides)sump.path(cast,[add(add(origin,X,len*.68*s),Y,-.104),
    add(add(add(origin,X,len*.54*s),Y,-.156),Z,.08),add(add(origin,Y,-.104),Z,.129)],.009)
  const low=profile?.tier==='Low',facets=low?12:24
  const actions=[]
  const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.34,metalness:.62})
  const piece=(name,offset,build)=>{
    const group=part(name,'engine',offset),shape=new Casting()
    build(shape)
    return shape.bake(group,material)
  }
  for(const {s,x,lean,number,pin,fire} of journals){
    const point=add(origin,X,x),up=[0,cos(lean),sin(lean)],radial=[0,-up[2],up[1]]
    const at=d=>add(point,up,d)
    const crankpin=add(point,[0,cos(pin),sin(pin)],crankRadius)
    core.disk(steel,crankpin,X,.022,.024,16)
    const web=add(point,X,s*.016)
    core.bar(iron,web,add(crankpin,X,s*.016),.012,.043)
    core.disk(iron,add(web,[0,cos(pin),sin(pin)],-.044),X,.03,.015)
    const bottom=.073,deck=rodLength+crankRadius+.036
    block.lathe(cast,point,up,[[radius,bottom],[radius+.005,bottom],[radius+.005,deck],
      [radius,deck],[radius,bottom]],facets)
    const p=piece('Cylinder '+number+' piston, pin and rings',[x*.16,.238,s*.14],b=>{
      b.disk(cast,[0,.005,0],Y,radius-.001,.043,facets)
      for(let j=0;j<3;j++)b.disk(iron,[0,.008+j*.005,0],Y,radius-.0004,.002,facets)
      b.disk(steel,[0,0,0],X,.009,bore*.00095)
    })
    p.rotation.x=lean
    const rod=piece('Cylinder '+number+' connecting rod',[x*.184,.128,s*.132],b=>{
      b.box(iron,[0,rodLength/2,0],[.009,rodLength,.015])
      for(const v of sides)b.box(steel,[0,rodLength/2,.008*v],[.014,rodLength,.003])
      b.disk(cast,[0,0,0],X,.026,.016,16)
      b.disk(iron,[0,rodLength,0],X,.014,.014,16)
      for(const v of sides)b.disk(steel,[0,-.017,.02*v],Y,.004,.027,6)
    })
    const poppets=[]
    for(const j of sides){
      const t=add(at(deck+.003),radial,.018*j)
      const v=piece('Cylinder '+number+(j===s?' exhaust':' intake')+' valve train',
        [x*.312,.296,s*.235+j*.036],b=>{
          for(const side of sides){
            const center=[side*.016,0,0]
            b.disk(steel,center,Y,.012,.003,12)
            b.disk(iron,add(center,Y,.031),Y,.003,.06,8)
            b.disk(cast,add(center,Y,.053),Y,.009,.005,10)
            for(let k=0;k<4;k++)b.disk(iron,add(center,Y,.024+.006*k),Y,.007,.002,9)
          }
        })
      v.rotation.x=lean
      poppets.push({v,t,center:fire+PI*(j===s?1.5:2.5)})
    }
    actions.push(theta=>{
      const angle=pin+theta
      const cross=crankRadius*sin(angle-lean)
      const distance=crankRadius*cos(angle-lean)+Math.sqrt(rodLength**2-cross**2)
      p.position.set(point[0],point[1]+distance*up[1],point[2]+distance*up[2])
      rod.position.set(point[0],point[1]+crankRadius*cos(angle),point[2]+crankRadius*sin(angle))
      rod.rotation.x=lean-Math.asin(cross/rodLength)
      for(const {v,t,center} of poppets){
        const lift=.01*Math.max(0,cos((theta-center)*.5))**8
        v.position.set(t[0],t[1]-lift*up[1],t[2]-lift*up[2])
      }
    })
  }
  for(const s of sides){
    const lean=s*PI/4,up=[0,cos(lean),sin(lean)],across=[0,-up[2],up[1]]
    const side=s>0?'Left ':'Right ',headOrigin=add(origin,up,.268)
    const head=item(side+'DOHC cylinder head and cam cover','engine',[0,.384,s*.292],{housing:true})
    head.box(cast,headOrigin,[2*len,.078,w?.201:.159],.009,rot(X,lean))
    head.box(w?0x252a32:0x333944,add(headOrigin,up,.063),[2*len,.056,w?.215:.173],.012,rot(X,lean))
    for(const j of sides){
      const center=add(add(headOrigin,up,.035),across,.048*j)
      const cam=item(side+(s===j?'exhaust':'intake')+' camshaft','engine',[.054,.325,s*.37+j*.033],{pivot:center,dir:X,speed:.5})
      cam.disk(iron,center,X,.012,2*len+.037)
      spur(cam,add(center,X,-len-.019),X,.043,36,.014,brass)
      for(const {x,fire} of journals.filter(t=>t.s===s)){
        const a=lean-(fire+PI*(s===j?1.5:2.5))*.5+PI
        for(const k of sides)cam.disk(steel,add(add(center,X,x+k*.015),[0,cos(a),sin(a)],.006),X,.017,.009,14)
      }
    }
    const timing=item(side+'timing chains and guide','engine',[-.294,.241,s*.188])
    const start=add(origin,X,-len-.019),end=add(add(headOrigin,up,.035),X,-len-.019)
    for(const j of sides)timing.bar(iron,add(start,across,j*.019),add(end,across,j*.087),.013,.008)
    timing.bar(iron,add(end,across,.086),add(end,across,-.086),.012,.009)
  }
  return t=>actions.forEach(fn=>fn(t))
}

function breathing({config,id,part},kit){
  const secondary=castingKit(part),valves=castingKit(part)
  const {item}=kit,{origin}=config.motor
  const w=config.motor.layout==='W16',x=origin[0],y=origin[1],n=w?8:5
  const point=(dx,dy,dz)=>[x+dx,y+dy,dz]
  for(const s of sides){
    const side=s>0?'Left ':'Right '
    const inlet=item(side+'intake plenum and runners','intake',[.024,.519,s*.219],{housing:true})
    inlet.box(w?iron:0x31333a,point(0,.332,s*.093),[w?.592:.43,.091,.113],.028)
    const duct=item(side+'air filter and throttle body','intake',[.292,.346,s*.467])
    duct.box(black,point(.211,.222,s*.428),[.205,.139,.19],.017)
    duct.disk(cast,point(.191,.332,s*.093),X,.053,.087,22)
    if(!w)duct.path(black,[point(.235,.332,s*.093),point(.348,.34,s*.151),
      point(.363,.297,s*.316),point(.225,.222,s*.44)],.043,22,10)
    const duplex=id==='chiron'
    const rail=item(side+(duplex?'fuel rail and 16 paired injectors':'fuel rail and injectors'),'engine',[0,.381,s*.278])
    rail.disk(steel,point(0,.297,s*.147),X,.009,w?.573:.444)
    const runners=item(side+'exhaust collector and individual headers','engine',[.143,.122,s*.496])
    for(let i=0;i<n;i++){
      const u=(i-(n-1)/2)*(w?.076:.09)
      inlet.path(cast,[point(u,.316,s*.092),point(u,.261,s*.119),point(u,.221,s*.167)],.021,10,8)
      for(const dx of duplex?[-.009,.009]:[0]){
        rail.rod(brass,point(u+dx,.297,s*.147),point(u+dx,.244,s*.188),.005)
      }
      const v=w?(i<4?-.166:.166):.11
      runners.path(iron,[point(u,.157,s*.229),point(u,.123,s*.309),
        point((u+v)*.51,.031,s*.386),point(v,.027,s*.423)],.018,15,8)
    }
    if(!w)continue
    // The exhaust crossover supplies the primary turbine with all eight
    // cylinders of the bank until the secondary branch opens.
    const valveAt=point(.166,.088,.393*s)
    runners.path(iron,[point(-.166,.027,.423*s),point(-.166,.121,.379*s),
      point(.166,.121,.379*s),valveAt,point(.166,.027,.423*s)],.022,20,12)
    const valve=valves.item(side+'secondary turbine inlet flap','boost',[.17,.211,s*.406],
      {pivot:valveAt,dir:X})
    valve.disk(brass,valveAt,Y,.021,.004,16)
    valve.disk(steel,valveAt,X,.005,.093)
    valve.bar(brass,add(valveAt,X,.044),add(add(valveAt,X,.044),Z,.036*s),.008,.012)
    const cooler=item(side+'water-to-air charge cooler','boost',[.116,.38,s*.602])
    cooler.box(steel,point(-.018,.185,s*.452),[.254,.134,.126],.008)
    for(let j=-8;j<=8;j++)cooler.box(iron,point(j*.013,.257,s*.452),[.006,.012,.12])
    cooler.path(iron,[point(0,.248,s*.424),point(-.062,.352,s*.331),
      point(-.252,.362,s*.192),point(-.228,.331,s*.09)],.034,18,10)
    for(const j of sides){
      const tag=side+(j<0?'primary':'secondary')+' turbocharger'
      const hub=point(.166*j,.027,s*.423)
      const shell=item(tag+' turbine and compressor case','boost',[j*.221,.062,s*.468],{housing:true})
      const stage=j<0?kit:secondary
      const turbo=stage.item(tag+' shaft and impellers','boost',[j*.327,.158,s*.561],{pivot:hub,dir:X,speed:8})
      turbo.disk(steel,hub,X,.011,.138)
      for(const q of sides){
        const p=add(hub,X,q*.05)
        shell.lathe(q<0?iron:cast,p,X,[[.024,-.031],[.058,-.021],[.071,.002],[.062,.025],[.032,.027]],22)
        circle(12,a=>turbo.box(q<0?iron:steel,[p[0],p[1]+.029*cos(a),p[2]+.029*sin(a)],
          [.017,.043,.005],0,rot(X,a+.36)))
      }
      shell.path(cast,[add(hub,X,.054),add(hub,Y,.088),point(.097*j,.147,.452*s)],.022,13)
      duct.path(black,[point(.202,.206,.422*s),point(.159*j,.151,.522*s),point(.166*j+.047,.073,.47*s),add(hub,X,.059)],.027,18,9)
    }
  }
  if(!w)return
  valves.finish()
  secondary.finish()
  // Integrate a smoothstep for continuous shaft speed. The interval is
  // slowed for inspection and deterministic when the timeline is scrubbed.
  return (angle,key,age)=>{
    // Both W16 tours pass chapter time as the motor clock. A direct
    // timeline seek can also supply the cue time explicitly.
    const boost=key==='boost'
    const clock=boost&&Number.isFinite(age)?age:angle/tau
    const handoff=id==='divo'?secondPairAt:5
    const elapsed=clock-(boost?handoff:.75)
    const u=Math.min(1,Math.max(0,elapsed/.6))
    const staging=key==='launch'||key==='boost'
    const opening=staging?u*u*(3-2*u):key?0:1
    const travel=.6*u**3*(1-u/2)+Math.max(0,elapsed-.6)
    valves.spin(opening*PI/2)
    secondary.spin(staging?tau*travel:key?0:angle)
  }
}

function dualClutch({config},part){
  const kit=castingKit(part),{item}=kit,w=config.motor.layout==='W16'
  const s=w?-1:1,origin=config.motor.origin,d=w?.343:.255
  const p=(u,dy=0,dz=0)=>[origin[0]+s*(d+u),origin[1]+dy,origin[2]+dz]
  const ratios=w?[3.176,2.235,1.680,1.29,1.057,.878,.784]:[15.332/4.8937,2.588,1.958,1.244,4.789/4.8937,.976,.841]
  const casing=item('Seven-speed dual-clutch transaxle casing','gearbox',[s*.342,.399,.138],{housing:true})
  casing.box(iron,p(.251,-.04),[.502,.338,.278],.047)
  for(let i=0;i<9;i++)casing.disk(cast,p(.123+i*.043,-.056),X,.145,.005,20)
  const hubs=[]
  const stacks=[]
  const spin=castingKit((name,...args)=>{
    const group=part(name,...args)
    stacks.push(group)
    return group
  })
  for(const [i,name] of ['Odd','Even'].entries()){
    const at=p(.026+.056*i)
    const drum=spin.item(name+' wet clutch and apply piston','gearbox',[s*.187,.252,(i?1:-1)*.298],{pivot:at,dir:X})
    for(let k=-3;k<=3;k++)drum.disk(k%2===0?copper:iron,add(at,X,k*.006),X,i?.085:.105,.005,28)
    drum.disk(steel,add(at,X,s*.023),X,.101,.007,24)
    const input=item(name+' concentric input shaft','gearbox',[s*.162,.016,.238*(i?1:-1)],{pivot:at,dir:X})
    input.disk(iron,p(i?.163:.238),X,i?.024:.015,i?.169:.447,16)
  }
  // Gear stations are staggered so the solid and hollow input shafts can
  // feed alternate clutches. Free pinions run independently on the output.
  const zAxis=p(.257,-.119)
  const out=castingKit(part)
  const counter=out.item('Countershaft and final drive pinion','gearbox',[.182,-.343,.188],{pivot:zAxis,dir:X})
  counter.disk(iron,zAxis,X,.017,.452,16)
  for(const [j,k] of [2,4,6,1,3,5,7].entries()){
    const u=.129+j*.048,r=.119/(1+ratios[k-1])
    const pinion=item('Gear '+k+' input pinion','gearbox',[s*u,.196,.042*(k-4)],{pivot:p(u),dir:X})
    const n=Math.round(56*r/.119)
    spur(pinion,p(u),X,r,n,.018)
    const mate=item('Gear '+k+' driven wheel','gearbox',[s*u,-.148,.061*(k-4)],{pivot:zAxis,dir:X,speed:-1/ratios[k-1]})
    spur(mate,p(u,-.119),X,.119-r,56-n,.018,cast,PI/(56-n))
    if([1,3,5,6].includes(k)){
      const at=p(u+.023,-.119)
      const hub=part('Selector sleeve for gear '+k,'gearbox',[s*.248,-.124,-.228])
      const body=new Casting()
      body.disk(brass,at,X,.038,.018,20)
      hubs.push({k,node:body.bake(hub,new T.MeshStandardMaterial({vertexColors:true,roughness:.37,metalness:.51}))})
    }
  }
  const mechatronic=item('Electrohydraulic selector valves and shift solenoids','gearbox',[s*.298,-.347,-.188])
  mechatronic.box(cast,p(.241,-.217),[.283,.033,.18],.008)
  for(let k=0;k<8;k++)mechatronic.disk(black,p(.146+k*.027,-.242),Z,.012,.131)
  kit.finish()
  spin.finish()
  out.finish()
  return (angle,drive,key)=>{
    const selected=key==='idle'?0:key==='launch'?1:5
    kit.spin(selected?angle:0)
    out.spin(-drive*config.motor.finalDrive)
    spin.spin(angle)
    for(const [i,b] of stacks.entries())b.children[0].position.x=p(.026+.056*i)[0]+(selected&&i===0?s*.005:0)
    for(const {k,node} of hubs)node.position.x=selected===k?-s*.01:0
  }
}

export function supercarEngine(args){
  const {id,part,config}=args,kit=castingKit(part)
  const move=rotatingCore(args,kit)
  const stage=breathing(args,kit)
  const gearbox=dualClutch(args,part)
  kit.finish()
  const animate=(t,spread,phase,running,op,age)=>{
    const drive=iceDrive(id,t,op?.key,config.motor)??t*tau*config.motor.wheelRate
    const angle=running===false&&!op?.overrun?0:t*tau
    kit.spin(angle)
    move(angle)
    stage?.(angle,op?.key??(phase==='boost'?phase:undefined),age)
    gearbox(angle,drive,op?.key)
  }
  animate(0)
  return animate
}

export function midTank({item,motor}){
  const tank=item('Fuel tank, pressure pump and retaining straps','frame',[.25,-.22,.338])
  const x=motor.layout==='W16'?.463:.402
  for(const s of sides){
    tank.box(iron,[x,.365,s*.366],[.247,.281,.297],.044)
    tank.disk(steel,[x,.512,s*.366],Y,.05,.02,18)
    for(const u of sides)tank.box(black,[x+.068*u,.365,s*.366],[.022,.288,.3],.015)
  }
}

// The Chiron has a single titanium silencer. Each pair of turbos feeds two
// pre-converters and one larger catalyst before entering its side of the can.
export function chironExhaust({item,motor,running:r}){
  const [x,y]=motor.origin,[tx,ty,tz]=r.tip,[dx,dy,dz]=r.downTip
  const titanium=0xb4b1ad
  const can=item('Titanium rear silencer','exhaust',[.335,.19,0])
  can.box(titanium,[tx-.377,.514,0],[.235,.173,.875],.057)
  for(const s of sides){
    const side=s>0?'Left ':'Right '
    const pre=item(side+'turbo outlets and two pre-converters','exhaust',[.212,-.166,.471*s])
    const merge=[tx-.725,.514,.393*s]
    for(const j of sides){
      const start=[x+j*.166,y+.027,.423*s]
      const z=(j<0?.551:.416)*s
      // Stagger the front pair outboard to clear the rear turbo housings.
      pre.path(iron,[start,[start[0]+.069,.424,z],[x+.259,.47,z],[x+.38,.47,z],merge],.031,24,12)
      pre.disk(steel,[x+.32,.47,z],X,.057,.138,22)
      for(const k of sides)pre.disk(iron,[x+.32+k*.059,.47,z],X,.059,.009,22)
    }
    const cat=item(side+'main catalytic converter','exhaust',[.283,.182,.472*s])
    cat.path(iron,[merge,[tx-.6,.514,.361*s],[tx-.449,.514,.361*s]],.048,14,12)
    cat.lathe(titanium,[tx-.606,.514,.361*s],X,[[.047,-.115],[.084,-.078],[.084,.078],[.047,.114]],28)
    can.box(iron,[tx-.377,.514,.312*s],[.242,.178,.023],.01)
    // Stop inside the imported finishers. The condensation origins follow
    // their outer lips instead of the recessed ends of the inner pipes.
    const rear=item(side+'paired rear exhaust pipes','exhaust',[.488,.133,.218*s])
    for(const j of sides){
      const z=s*(tz+j*r.tipPitch/2)
      const end=[tx-.093,ty,z]
      rear.path(titanium,[[tx-.319,.48,z],[tx-.241,.43,z],[tx-.195,ty+.018,z],add(end,X,-.054)],.037,18,14)
      rear.lathe(titanium,end,X,[[.037,-.062],[r.tipRadius,-.034],[r.tipRadius,0],[r.tipRadius-.004,0],[.033,-.055]],28)
      rear.disk(black,add(end,X,-.033),X,.037,.004,24)
    }
    const down=item(side+'downward diffuser tailpipe','exhaust',[.295,-.315,.334*s])
    down.path(titanium,[[dx-.072,.464,dz*s],[dx-.013,.41,dz*s],[dx,dy+.103,dz*s],[dx,dy+.065,dz*s]],.035,14,16)
    down.disk(black,[dx,dy+.072,dz*s],Y,.034,.004,20)
  }
}

export function midExhaust({item,motor,running:r}){
  const w=motor.layout==='W16',x=motor.origin[0],y=motor.origin[1]
  const [tx,ty,tz]=r.tip
  for(const s of sides){
    const side=s>0?'Left ':'Right '
    const c=item(side+'catalysts and exhaust pipes','exhaust',[.245,-.206,.413*s])
    for(const u of w?[-.166,.166]:[.11]){
      const z=s*(u<0?.521:.412)
      const q=[x+u,.027+y,s*.423]
      c.path(iron,[q,[q[0]+.092,.364,z],[x+.337,.474,z],[tx-.568,.531,z],[tx-.336,.544,.321*s]],.033,24,12)
      c.disk(steel,[x+.356,.486,z],X,.061,.175,22)
    }
    const can=item(side+'rear muffler and valve','exhaust',[.333,.12,.32*s])
    can.box(cast,[tx-.334,.541,.288*s],[.239,.146,.351],.041)
    can.disk(iron,[tx-.234,.556,.212*s],Y,.025,.147)
    const tips=item(side+'exhaust outlet trim','exhaust',[.511,.186,.247*s])
    for(const i of w?[-1,1]:[0]){
      const end=[tx,ty,s*(tz+i*.051)]
      tips.path(steel,[[tx-.246,.527,.262*s],[tx-.196,.516,.188*s],add(end,X,-.122),add(end,X,-.062)],.037,12,11)
      tips.lathe(cast,end,X,[[.037,-.087],[r.tipRadius,-.062],[r.tipRadius,0],[r.tipRadius-.004,0],[.037,-.058]],28)
      tips.disk(black,add(end,X,-.031),X,r.tipRadius-.006,.006,22)
    }
  }
}
