import {X,Y,Z,add,circle,rot} from '../cars/castings.js'

// US 2024 FE2 LX. Sources and dimensional limits in docs/references/13-civic.md.
// World dimensions in metres. The engine tooling uses local millimetres.
const steel=0xa5afb6,iron=0x515862,silver=0xd1d7da,dark=0x282e35,black=0x121619
const sides=[-1,1]

export function civicBrakes({item,running:r,low},{front,x,z,radius:y,brake:R,sign:d},s,label){
  const at=(dx,dy,dz)=>[x+dx,y+dy,s*(z+dz)]
  const hub=at(0,0,0),n=low?32:52
  const disc=item(label+(front?'ventilated':'solid')+' rotor','brakes',[d*.176,.013,s*.794],{pivot:hub,dir:Z})
  const half=(front?r.rotorThickness:r.rotorRearThickness)/2
  const hat=front?.077:.073
  disc.lathe(iron,hub,Z,[[.032,-half],[hat,-half],[hat,.028],[hat-.008,r.wheelOffset],
    [.032,r.wheelOffset],[.032,-half]],n)
  const gap=front?.005:0,w=front?(half-gap)/2:half
  for(const k of front?sides:[0]){
    disc.lathe(silver,at(0,0,k*(gap+w)),Z,[[hat-.002,-w],[R,-w],[R,w],[hat-.002,w],[hat-.002,-w]],n)
  }
  if(front)circle(low?24:40,a=>{
    const m=(R+hat)/2
    disc.box(iron,at(m*Math.cos(a),m*Math.sin(a),0),[R-hat-.006,.003,gap*2],0,rot(Z,a+.184))
  })
  const cal=item(label+'1-piston brake caliper and pads','brakes',[-d*.282,.171,s*.598])
  const p=(h,w,u=R-.029)=>at(-d*u,h,w)
  const size=front?.112:.095
  for(const face of sides){
    cal.box(dark,p(0,face*(half+.004)),[.036,size-.02,.008],.003)
    cal.box(steel,p(0,face*(half+.016)),[.05,size,.019],.008)
    cal.box(iron,p(face*.029,0,R+.008),[.018,.022,.065],.006)
    cal.disk(steel,p(face*(size/2-.011),-.015),Z,.006,.088,12)
  }
  cal.disk(iron,p(0,-half-.032),Z,front?.026:.019,.032,16)
  if(!front)cal.disk(dark,p(0,-.072),Z,.024,.054,16)
  cal.path(dark,[p(.026,-.04),p(.064,-.095),at(.019,.145,-.152),at(.01,.153,-.203)],.005)
  const flange=item(label+'hub flange and wheel studs','suspension',[d*.085,-.061,s*.526],{pivot:hub,dir:Z})
  flange.disk(iron,at(0,0,-.042),Z,.063,.062)
  flange.disk(steel,hub,Z,.032,.089)
  circle(5,a=>flange.disk(steel,at(r.lugRadius*Math.cos(a),r.lugRadius*Math.sin(a),.033),Z,.006,.115,8))
}

// 26.5 mm front tube with a 4.5 mm wall, 17 mm solid rear bar.
export function civicStabilizer(bar,{front,x,z,radius:y,width,sign:d},r){
  const radius=front?.01325:.0085,inner=radius-.0045
  const dx=front?.373:.256,h=front?.286:y+.041
  const at=(u,v,w)=>[x+d*u,v,w],center=at(dx,h,0)
  const v=z-width*.5-.037
  if(front)bar.lathe(iron,center,Z,[[inner,-.35],[radius,-.35],[radius,.35],[inner,.35],[inner,-.35]],24)
  else bar.disk(iron,center,Z,radius,.7,16)
  for(const s of sides){
    const end=at(.076,y+.017,s*v)
    bar.path(iron,[at(dx,h,s*.343),at(dx,h,s*r.rail),
      at(dx*.827,h,s*(v-.08)),at(.17,y+.008,s*v),end],radius,18,12)
    bar.rod(steel,end,at(.033,y-.076,s*v),.009)
    bar.disk(black,at(dx,h,s*r.rail),Z,radius+.008,.045)
  }
}

export function civicSteering({item,axis:a},axle){
  const rack=item('Steering rack, assist motor and tie rods','suspension',[.057,.026,.29])
  const column=item('Steering intermediate shaft and two universal joints','suspension',[-.061,.17,.37])
  const x=-a+.272,y=.28,v=axle.z-axle.width*.5-.037
  rack.disk(steel,[x,y,0],Z,.021,.735)
  rack.disk(iron,[x,y,0],Z,.026,.477)
  rack.disk(dark,[x+.04,y+.026,-.08],Z,.035,.198)
  rack.rod(iron,[x,y,-.172],[x+.04,y+.056,-.172],.022)
  for(const s of sides){
    const ball=[-a+.073,y+.117,s*v]
    rack.rod(steel,[x,y,.343*s],ball,.011)
    for(let i=0;i<8;i++)rack.disk(dark,[x-.007*i,y+.004*i,s*(.351+.01*i)],Z,.023-i*.001,.008)
    rack.disk(iron,ball,Y,.02,.031)
    rack.rod(iron,ball,[-a,y+.118,v*s],.016)
  }
  const pinion=[x+.014,y+.078,.277],end=[-.939,.52,.346]
  rack.rod(iron,[x,y,.246],pinion,.022)
  column.rod(steel,pinion,end,.014)
  for(const p of [pinion,end])column.disk(iron,p,Y,.022,.046)
}

// FE2 engine bay. The injection rail and cams follow the same port
// orientation as the runners. Keep the air cleaner on the driver's side.
export function civicPlumbing({make,surface,deck,journals,local,mounts}){
  const y=deck+32
  const inlet=make('intake','Intake plenum and individual runners',[.31,.48,-.05],true)
  surface(inlet,({tube,disk,box})=>{
    disk(black,161,189,0,43,380)
    for(const {z} of journals){
      tube(dark,22,[[76,y,z],[144,y+8,z],[198,y-8,z],[182,199,z],[161,189,z]])
      disk(iron,76,y,z,25,12,'x')
    }
    box(dark,164,144,0,53,9,302)
  },true)
  surface(make('intake','Air cleaner and electronic throttle',[-.298,.29,.48],true),({box,tube,disk,sleeve})=>{
    box(dark,-116,241,414,172,145,165)
    box(black,-116,281,414,178,8,171)
    for(let i=-4;i<=4;i++)box(iron,-116,315,414+i*16,145,7,6)
    box(black,-266,236,414,143,52,131)
    for(let i=-2;i<=2;i++)box(dark,-328,238+8*i,414,29,5,134)
    tube(dark,36,[[-56,248,414],[44,243,414],[136,231,331],[161,189,230]])
    for(let i=0;i<9;i++)sleeve(black,-22+i*8,246,411,39,34,5,'x')
    sleeve(steel,161,189,214,37,29,56)
    disk(iron,161,189,213,27,4)
    box(iron,202,187,211,24,42,38)
  },true)
  const outlet=local(mounts.exhaust[0])
  surface(make('engine','Exhaust collector',[-.38,-.11,.18]),({tube,disk,box})=>{
    for(const {z} of journals){
      disk(iron,-76,y,z,20,13,'x')
      tube(0x916952,17,[[-76,y,z],[-111,y-9,z],[-153,225,38+z*.54],[-192,201,65]])
    }
    tube(iron,28,[[-192,201,65],[-253,185,94],[-312,164,135],outlet])
    box(silver,-183,268,48,145,9,124)
    box(steel,-258,232,63,13,81,111)
    disk(iron,-194,280,49,16,27,0,6)
    disk(steel,-194,305,49,9,31,0)
  })
}

// 18200-T21-A02 A-pipe and 18307-T21-A01 single rear silencer.
// Straight spans under each cradle preserve the space above the pipe.
// Pipe bores and heat-shield folds are estimated from catalog illustrations.
export function civicExhaust({item,motor,axis:a,running:r,clearance,low}){
  const [port]=motor.exhaust,n=low?12:20,h=clearance+.020
  const head=item('Downpipe and catalytic converter','exhaust',[-.22,-.143,-.348])
  const top=[-1.93,.464,0],bottom=add(top,Y,-.214)
  head.path(iron,[port,add(port,Y,-.024),top],.026,10,n)
  head.lathe(steel,top,[0,-1,0],[[.026,0],[.054,.037],[.054,.176],[.019,.214]],n*2)
  for(const y of [.039,.174])head.disk(silver,add(top,Y,-y),Y,.056,.008,n*2)
  head.disk(iron,add(add(top,Y,-.145),Z,-.055),Z,.009,.031,6)
  const start=[-1.78,h,0],end=[-1.057,h,0]
  head.path(steel,[bottom,[-1.898,.192,0],[-1.849,h+.012,0],start],.019,18,n)
  head.rod(steel,start,end,.019,.019,n)
  const pipe=item('Centre pipe and resonator','exhaust',[.041,-.217,-.321])
  const mid=[-.338,clearance+.052,0]
  pipe.path(steel,[end,[-.927,.18,0],[-.751,.183,0],mid],.019,17,n)
  for(let i=0;i<10;i++)pipe.disk(iron,[-.845+i*.011,.182,0],X,.028,.006,n)
  pipe.lathe(steel,mid,X,[[.019,0],[.052,.039],[.052,.498],[.019,.536]],n*2)
  for(const x of [.046,.492])pipe.disk(silver,add(mid,X,x),X,.052,.012,n*2)
  const rearStart=[a-.279,h,0],rearEnd=[a+.213,h,0]
  pipe.path(dark,[add(mid,X,.536),[.47,.179,.065],[.86,.173,.065],[1,.162,.012],rearStart],.019,24,n)
  pipe.rod(dark,rearStart,rearEnd,.019,.019,n)
  const flange=[1.76,.217,-.365]
  pipe.path(dark,[rearEnd,[1.674,.163,-.067],[1.697,.179,-.231],flange],.019,21,n)
  pipe.disk(dark,flange,Z,.031,.012,n)
  const can=item('Rear silencer and tailpipe','exhaust',[.377,-.113,-.412])
  can.path(iron,[flange,[1.786,.255,-.41],[1.776,.304,-.481],[1.819,.324,-.525]],.022,14,n)
  const center=[1.934,.327,-.543]
  can.box(steel,center,[.287,.136,.278],.055)
  can.box(silver,center,[.292,.009,.283],.004)
  for(const s of sides){
    can.box(iron,add(center,X,s*.094),[.011,.138,.251],.005)
    const mount=[1.934+s*.098,.415,-.632]
    can.rod(iron,add(mount,Y,-.083),mount,.007)
    can.disk(black,mount,X,.017,.036,n)
  }
  const tip=item('Exhaust outlet trim','exhaust',[.518,-.067,-.486])
  const out=[.8,-.6,0],R=r.tipRadius
  tip.path(iron,[[2.042,.322,-.543],[2.091,.304,-.543],add(r.tip,out,-.029)],R,12,n)
  tip.lathe(iron,r.tip,out,[[R,-.031],[R,0],[R-.002,0],[R-.002,-.031]],2*n)
  tip.disk(black,add(r.tip,out,-.022),out,R-.002,.003,2*n)
}

// T125/80D16 on 16 x 4T steel, below the trunk floor. The jack and tools
// separate from the spare during frame inspection.
export function civicAncillaries({item,low}){
  const spare=item('Compact spare tire and hold-down','frame',[.417,.31,0])
  const p=[1.942,.342,0],B=.2032,R=B+.125*.8
  spare.lathe(dark,p,Y,[[B,-.05],[B+.034,-.0625],[R-.018,-.059],[R,-.041],
    [R,.041],[R-.018,.059],[B+.034,.0625],[B,.05],[B,-.05]],low?36:60)
  spare.lathe(iron,p,Y,[[B-.008,-.0508],[B+.005,-.0508],[B+.005,.0508],[B-.009,.0508],
    [B-.015,-.029],[.079,-.022],[.078,.013],[.032,.013],[.032,.001],
    [.067,.001],[.067,-.031],[B-.009,-.04],[B-.008,-.0508]],40)
  circle(10,a=>spare.disk(black,add(add(add(p,Y,-.023),Z,.136*Math.cos(a)),X,.136*Math.sin(a)),Y,.024,.004))
  spare.disk(steel,p,Y,.015,.106)
  spare.disk(black,add(p,Y,.05),Y,.041,.013)
  const tools=item('Scissor jack and wheel wrench','frame',[.251,.284,.425])
  const base=[1.94,.329,.531]
  tools.box(dark,base,[.314,.081,.108],.018)
  for(const s of sides){
    const hinge=[1.94+s*.113,.373,.531]
    tools.bar(steel,[1.94,.35,.531],hinge,.012,.02)
    tools.bar(steel,hinge,[1.94,.403,.531],.012,.02)
    tools.disk(iron,hinge,Z,.011,.039)
  }
  tools.disk(iron,[1.94,.373,.531],X,.006,.292)
  tools.rod(steel,[1.802,.381,.49],[2.05,.381,.49],.006)
  tools.disk(steel,[2.05,.381,.49],Y,.011,.036,6)
  const battery=item('12-volt battery and hold-down bracket','frame',[-.215,.341,.496])
  battery.box(black,[-1.279,.601,.304],[.202,.174,.155],.009)
  battery.box(dark,[-1.279,.689,.304],[.206,.015,.157],.004)
  battery.box(steel,[-1.279,.702,.304],[.024,.008,.16])
  for(const s of sides){
    battery.disk(steel,[-1.279,.615,.304+.084*s],Y,.004,.184)
    battery.disk(iron,[-1.279+.068*s,.707,.254],Y,.011,.022)
  }
  battery.box(0xb13329,[-1.347,.714,.254],[.051,.028,.034],.005)
}

// 17044-T20-A01. One moulded tank with a single pump access ring.
// The stepped underside clears the offset pipe as it turns into the rear
// cradle. Its contours and the strapped guard are illustrative.
export function civicTank({item,low}){
  const tank=item('Saddle fuel tank, pump and straps','frame',[.234,-.251,-.292])
  const shell=0x353a41,x=.682
  tank.box(shell,[x,.241,-.192],[.452,.181,.345],.043)
  tank.box(shell,[x,.241,.245],[.452,.181,.239],.045)
  tank.box(shell,[x,.278,.052],[.452,.108,.247],.041)
  for(const z of [-.308,-.23,-.151,.175,.254,.303]){
    tank.box(dark,[x,.153,z],[.327,.017,.031],.008)
    tank.box(iron,[x,.33,z],[.286,.008,.017],.004)
  }
  const pump=[x-.015,.333,-.034]
  tank.disk(iron,pump,Y,.087,.012,low?20:32)
  tank.disk(steel,add(pump,Y,.009),Y,.07,.009,low?20:32)
  tank.disk(dark,add(pump,Y,.017),Y,.052,.01,low?20:32)
  circle(8,a=>tank.disk(silver,add(add(add(pump,Y,.009),X,.077*Math.cos(a)),Z,.077*Math.sin(a)),Y,.004,.01,6))
  for(const [z,width] of [[-.192,.344],[.245,.237]]){
    tank.box(dark,[x,.146,z],[.361,.011,width-.047],.005)
    for(const s of sides){
      tank.box(iron,[x+s*.132,.139,z],[.024,.006,width-.044],.002)
      tank.box(iron,[x+s*.132,.244,z],[.026,.007,width+.014],.003)
      tank.disk(steel,[x+s*.132,.241,Math.sign(z)*.365],Y,.009,.023,6)
    }
  }
}
