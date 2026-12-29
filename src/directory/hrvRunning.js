import {BufferGeometry,Float32BufferAttribute} from 'three'
import {X,Y,Z,tau,axis,add,circle,lerp,rot} from '../cars/castings.js'

// US MY24 RZ1H3. See docs/references/15-hrv.md for measurements and
// estimates. Metres in chassis space and mm in the local engine rig.
const silver=0xd8dcdf,steel=0x919ba1,iron=0x50565c,dark=0x30363c,black=0x171a1e
const sides=[-1,1]

// Silver Maxion 42700-3W0-A74. The five spokes widen into two shoulders
// at the barrel. A narrow, raised spine ends in a stepped triangular fold.
function wheelFace({wheel,B,hub,lip,color,edge,radial}){
  const p=[],index=[]
  circle(5,a=>{
    const angle=a+Math.PI/5
    const rows=[
      [.056,.34,.093,.085,.073,.054],
      [.084,.293,.099,.091,.079,.056],
      [.144,.207,.099,.091,.078,.053],
      [.177,.218,.096,.089,.076,.051],
      [.193,.263,.091,.089,.077,.052],
      [B-.009,.318,.079,.079,.075,.054],
    ]
    let base=p.length/3
    for(const [r,w,peak,step,face,back] of rows){
      for(const [d,z] of [[-w,face],[-.084,step],[-.049,peak],[.049,peak],[.084,step],
        [w,face],[w,back],[-w,back]])p.push(...radial(r,angle+d,z))
    }
    for(let j=0;j<rows.length-1;j++)for(let k=0;k<8;k++){
      const u=base+j*8+k,v=base+j*8+(k+1)%8
      index.push(u,u+8,v,v,u+8,v+8)
    }
    const end=base+8*(rows.length-1)
    for(let i=1;i<7;i++)index.push(base,base+i,base+i+1,end,end+i+1,end+i)
    for(const s of sides){
      const start=radial(.139,angle+.213*s,.078)
      const corner=radial(.192,angle+.239*s,.085)
      wheel.path(edge,[start,corner,radial(B-.006,angle+.319*s,lip)],.0023,7,6)
    }
    wheel.lathe(steel,radial(.05715,a,hub+.021),Z,
      [[.012,-.004],[.016,-.004],[.016,.001],[.013,.002],[.012,-.004]],16)
  })
  const g=new BufferGeometry()
  g.setAttribute('position',new Float32BufferAttribute(p,3))
  g.setIndex(index)
  const facets=g.toNonIndexed()
  facets.computeVertexNormals()
  wheel.put(facets,color)
  const z=hub+.033
  for(const s of sides)wheel.bar(iron,[s*.011,-.015,z],[s*.015,.015,z],.004,.003)
  wheel.box(iron,[0,-.001,z],[.024,.004,.003])
}

function brakes({item,running:r,low},{front,x,z,radius:y,brake:R,sign:d},s,label){
  const p=(u,h,t)=>[x+u,y+h,s*(z+t)],hub=p(0,0,0)
  const n=low?32:56,half=(front?r.rotorThickness:r.rotorRearThickness)/2
  const hat=front ? .078:.084,normal=[0,0,s]
  const disc=item(label+(front?'ventilated':'solid')+' rotor','brakes',[d*.176,.013,s*.794],{pivot:hub,dir:Z})
  disc.lathe(iron,hub,normal,[[.032,-half],[hat,-half],[hat,.032],[hat-.011,r.wheelOffset],
    [.032,r.wheelOffset],[.032,-half]],n)
  const cut=front ? .005:0
  for(const side of front?sides:[1]){
    const start=front&&side<0?-half:front?cut:-half,end=front&&side<0?-cut:half
    disc.lathe(silver,hub,Z,[[hat-.002,start],[R,start],[R,end],[hat-.002,end],[hat-.002,start]],n)
  }
  if(front)circle(low?24:42,a=>{
    const m=(R+hat)/2
    disc.box(iron,p(m*Math.cos(a),m*Math.sin(a),0),[R-hat-.004,.003,.01],0,rot(Z,a+.14))
  })
  const cal=item(label+'1-piston brake caliper and pads','brakes',[-d*.282,.171,s*.598])
  const at=(h,t,u=R-.023)=>p(-d*u,h,t)
  for(const k of sides){
    cal.box(dark,at(0,k*(half+.004)),[.036,.084,.007],.003)
    cal.box(steel,at(0,k*(half+.016)),[.047,.107,.019],.008)
    cal.box(iron,at(k*.026,0,R+.009),[.018,.028,.068],.005)
    cal.disk(iron,at(k*.044,-.016),Z,.007,.083,8)
  }
  cal.disk(iron,at(0,-half-.032),Z,front ? .026:.021,.031,16)
  cal.path(black,[at(.024,-.043),at(.062,-.084),p(-d*.037,.159,-.124),p(-d*.008,.165,-.184)],.004)
  if(!front){
    cal.disk(black,at(0,-.078),Z,.023,.06,16)
    cal.box(dark,at(.03,-.078),[.036,.048,.054],.007)
    cal.path(black,[at(.033,-.101),p(-.1,.103,-.154),p(-.058,.123,-.187)],.003)
  }
  const flange=item(label+'hub flange and wheel studs','suspension',[d*.085,-.061,s*.526],{pivot:hub,dir:Z})
  flange.disk(iron,p(0,0,-.042),Z,.062,.062)
  flange.disk(steel,p(0,0,.004),Z,.032,.105)
  circle(5,a=>flange.disk(steel,p(s*r.lugRadius*Math.cos(a),r.lugRadius*Math.sin(a),.037),Z,.006,.117,8))
}

// Formed rear cradle and ribbed aluminum front truss. Both arch over
// the single exhaust line. Face positions use the OE exploded drawings.
function cradle(sub,{front,x,radius:y},r){
  const P=(u,v,z)=>[x+u,v,z]
  const paint=front?steel:dark
  for(const s of sides){
    const rail=(u,v,z)=>P(u,v,z*s)
    for(const d of sides){
      const pin=rail(d*.155,y-.054,front?r.frontPivot:.308)
      const ear=rail(d*(front ? .211:.169),y+.117,r.rail)
      const joint=rail(d*.145,y-.024,front ? .463:.334)
      sub.bar(paint,pin,joint,.064,.06)
      sub.bar(paint,joint,ear,.062,.074)
      sub.disk(front?steel:black,ear,Y,.043,.066,16)
      sub.disk(iron,ear,Y,.028,.082,16)
      sub.disk(silver,ear,Y,.013,.099,6)
      if(front){
        sub.bar(silver,add(joint,Y,.024),add(ear,Y,.022),.011,.074)
        sub.bar(silver,add(joint,Z,-s*.022),add(ear,Z,-s*.022),.08,.008)
      }
    }
    if(front){
      sub.box(steel,rail(0,.281,.446),[.399,.057,.052],.013)
      for(const u of [-.116,-.062,.002,.066,.129]){
        sub.box(silver,rail(u,.281,.446),[.008,.068,.067],.002)
      }
      sub.bar(iron,rail(-.159,.304,.457),rail(-.394,.381,.47),.059,.053)
      sub.disk(steel,rail(-.394,.381,.47),Y,.034,.077)
      sub.bar(steel,rail(.149,.286,.446),rail(.218,.301,.239),.062,.074)
    }else{
      const leading=rail(-.158,.337,.326),trailing=rail(.157,.336,.318)
      sub.bar(dark,leading,trailing,.069,.074)
      sub.bar(iron,leading,rail(.041,.385,.358),.056,.078)
      sub.bar(dark,trailing,rail(.041,.385,.358),.051,.058)
      sub.disk(black,rail(.041,.385,.358),X,.031,.068)
    }
  }
  if(front){
    sub.box(steel,P(.218,.303,0),[.072,.066,.537],.021)
    for(let i=-5;i<=5;i++){
      const a=P(.187,.272,i*.045),b=P(.244,.272,i*.045+.022)
      sub.bar(silver,a,b,.009,.012)
    }
  }else{
    for(const u of [-.117,.139]){
      sub.path(dark,[P(u,.34,-.324),P(u,.355,-.212),P(u,.391,0),P(u,.355,.212),P(u,.34,.324)],.033,20,12)
    }
    for(const z of [-.24,.24])sub.box(iron,P(.014,.362,z),[.256,.017,.069],.006)
  }
}

function rearSuspension({item,running:r,low},{x,radius:y,z,width},s,label){
  const at=(u,h,v)=>[x+u,h,s*v],v=z-width/2-.037
  const carrier=item(label+'rear hub carrier','suspension',[.058,.113,.393*s])
  carrier.disk(iron,at(0,y,z-.094),Z,.069,.062,24)
  carrier.rod(steel,at(0,y,z-.078),at(0,y,v),.048)
  carrier.rod(steel,at(0,.261,v),at(.007,.459,v),.027,.034)
  const hinge=(group,point,axis)=>{
    group.disk(black,point,axis,.026,.044)
    group.disk(steel,point,axis,.011,.059,8)
  }
  const trailing=item(label+'trailing arm and hub bracket','suspension',[.149,-.14,.326*s])
  const front=at(-.456,y-.01,.573),knuckle=at(0,.295,v)
  trailing.bar(dark,front,knuckle,.052,.054)
  for(const k of sides)trailing.bar(iron,add(front,Y,k*.025),add(knuckle,Y,k*.02),.012,.059)
  trailing.disk(iron,front,Z,.046,.074,24)
  trailing.disk(black,front,Z,.037,.084,24)
  trailing.disk(silver,front,Z,.013,.098,8)
  hinge(trailing,knuckle,Z)
  const link=item(label+'multi-link upper and toe arms','suspension',[.184,.202,s*.193])
  const top=at(.041,.385,.358),outer=at(.012,.445,v)
  link.path(dark,[top,at(.052,.395,.447),at(.049,.39,.536),outer],.021,13,8)
  for(const p of [top,outer])hinge(link,p,X)
  const toe=at(.145,.293,.306),joint=at(.067,.272,v)
  link.bar(iron,toe,joint,.029,.031)
  for(const p of [toe,joint])hinge(link,p,X)
  const lower=item(label+'multi-link lower spring arm B','suspension',[.102,-.209,.25*s])
  const pin=at(-.15,.295,.308),foot=at(-.018,.268,v)
  const seat=at(-.108,.294,.578)
  lower.bar(dark,pin,foot,.102,.029)
  for(const k of sides)lower.bar(iron,add(pin,X,.025*k),add(foot,X,.037*k),.013,.041)
  lower.disk(dark,add(seat,Y,-.016),Y,.076,.035,24)
  for(const p of [pin,foot])hinge(lower,p,X)
  const coil=item(label+'damper and coil spring','suspension',[.348,.165,s*.338])
  const damper=at(.09,.304,v),head=at(.114,r.seat,v-.059)
  const n=axis(damper,head)
  coil.rod(black,damper,lerp(damper,head,.608),.026)
  coil.rod(silver,lerp(damper,head,.585),head,.011)
  coil.bar(iron,damper,knuckle,.041,.054)
  for(let i=0;i<7;i++)coil.disk(dark,lerp(damper,head,.63+.038*i),n,.025,.011)
  const crown=at(-.108,r.seat-.034,.578)
  for(const p of [seat,crown])coil.disk(black,p,Y,.072,.014,18)
  const count=low?55:88
  const points=Array.from({length:count+1},(_,i)=>{
    const f=i/count,a=f*tau*5.5
    return at(-.108+.061*Math.cos(a),seat[1]+(crown[1]-seat[1])*f,.578+.061*Math.sin(a))
  })
  coil.path(iron,points,.0075,count,low?6:9)
  const tower=item(label+'suspension tower and top mount','frame',[.124,.187,.128*s])
  tower.disk(iron,head,Y,.054,.036,20)
  tower.disk(silver,head,Y,.018,.061,8)
  tower.bar(dark,head,at(.134,.464,r.rail),.066,.051)
  tower.bar(dark,add(crown,Z,-s*.062),at(-.099,.477,r.rail),.069,.058)
  tower.disk(iron,add(crown,Y,.016),Y,.076,.021,20)
}

function stabilizer(bar,{front,x,radius:y,z,width},r){
  const v=z-width*.5-.037,u=front?-.368:.243,h=front ? .334:.391
  const p=(a,b,c)=>[x+a,b,c],center=p(u,h,0)
  const radius=front ? .0135:.0086
  if(front)bar.lathe(iron,center,Z,[[.009,-.354],[radius,-.354],[radius,.354],[.009,.354],[.009,-.354]],24)
  else bar.disk(iron,center,Z,radius,.708,16)
  for(const s of sides){
    const point=(a,b,c)=>p(a,b,c*s)
    const end=front?point(-.068,y+.014,v-.011):point(.028,.359,.606)
    const anchor=front?point(-.013,.447,v):point(-.023,.283,.606)
    bar.path(iron,[point(u,h,.35),point(u,h,r.rail),point(u*.784,h-.017,v-.097),end],radius,17,12)
    bar.disk(black,point(u,h,r.rail),Z,radius+.01,.036)
    bar.rod(steel,end,anchor,.008)
    for(const a of [end,anchor])bar.disk(black,a,Z,.016,.027)
  }
}

function steering({item,axis:a},axle){
  const rack=item('Steering rack, assist motor and tie rods','suspension',[.057,.026,.29])
  const column=item('Steering intermediate shaft and two universal joints','suspension',[-.061,.17,.37])
  const x=-a+.36,y=.458,v=axle.z-axle.width*.5-.037
  rack.disk(steel,[x,y,0],Z,.021,.938)
  rack.disk(iron,[x,y,0],Z,.027,.515)
  rack.disk(steel,[x+.044,y+.036,-.117],Z,.039,.196)
  rack.rod(iron,[x,y,-.207],[x+.044,y+.036,-.207],.026)
  for(const s of sides){
    const end=[-a+.09,.428,s*v]
    rack.rod(steel,[x,y,s*.463],end,.011)
    for(let i=0;i<9;i++)rack.disk(black,[x-.012*i,y-.001*i,s*(.463+.009*i)],Z,.024-.0011*i,.009)
    rack.disk(iron,end,Y,.018,.038)
    rack.rod(iron,end,[-a,.423,s*v],.016)
  }
  const pinion=[x+.029,y+.092,.286],columnEnd=[-.744,.813,.365]
  rack.rod(iron,[x,y,.231],pinion,.022)
  // Stop the upper yoke at the matching bearing plane on the tilt
  // sleeve. The pivot lets the intermediate section angle inboard.
  const neck=axis(columnEnd,[-.703,.856,.365]),pivot=add(columnEnd,neck,-.0184)
  const dir=axis(pinion,pivot)
  column.rod(steel,pinion,pivot,.013)
  column.rod(iron,lerp(pinion,pivot,.3),lerp(pinion,pivot,.63),.018)
  column.disk(iron,pinion,dir,.021,.036)
  column.disk(iron,pivot,neck,.021,.036)
  for(const p of [pinion,pivot])column.disk(silver,p,Z,.01,.048,8)
}

// Port-injected K20Z5. Air enters the raised scoop, through a ribbed
// filter cover ahead of the 12 V battery, and back to the throttle.
function plumbing({make,surface,deck,journals,local,mounts}){
  const y=deck+32
  surface(make('intake','Intake plenum and individual runners',[.31,.48,-.05],true),({tube,disk,box})=>{
    disk(black,152,189,0,44,368)
    for(const {z} of journals){
      tube(dark,21,[[76,y,z],[121,y+19,z],[189,y-5,z],[196,213,z],[152,189,z]])
      disk(iron,76,y,z,26,11,'x')
    }
    box(dark,152,143,0,68,13,324)
  },true)
  surface(make('intake','Air cleaner and electronic throttle',[-.298,.29,.48],true),({box,tube,disk,sleeve})=>{
    box(dark,-124,256,422,184,142,172)
    box(black,-124,279,422,192,12,178)
    for(let i=-4;i<=4;i++)box(iron,-124,327,422+i*17,154,8,6)
    tube(black,39,[[-213,271,422],[-274,263,422],[-328,308,422],[-376,321,422]])
    box(dark,-394,321,422,81,79,132)
    box(black,-436,321,422,12,66,115)
    for(let i=-3;i<=3;i++)box(iron,-443,321,422+i*14,15,63,4)
    tube(dark,35,[[-49,255,422],[28,254,393],[115,241,325],[152,189,224]])
    for(let i=0;i<7;i++)sleeve(black,-21+i*7,256,405-i*2,38,32,4,'x')
    sleeve(steel,152,189,206,36,29,49)
    disk(iron,152,189,206,27,4)
    box(iron,197,191,213,23,42,38)
  },true)
  const outlet=local(mounts.exhaust[0])
  surface(make('engine','Exhaust collector',[-.38,-.11,.18]),({tube,disk,box})=>{
    for(const {z} of journals){
      disk(iron,-76,y,z,21,12,'x')
      tube(0x926e58,18,[[-76,y,z],[-113,y-4,z],[-157,227,43+z*.44],[-198,201,55]])
    }
    tube(iron,28,[[-198,201,55],[-257,184,76],[-319,173,125],outlet])
    box(silver,-202,272,49,154,12,146)
    box(steel,-281,236,61,12,84,117)
    disk(iron,-212,282,52,17,24,0,6)
    disk(steel,-212,306,52,8,31,0)
  })
}

function exhaust({item,motor,running:r,clearance,low}){
  const port=motor.exhaust[0],n=low?12:20
  const inlet=item('Downpipe and catalytic converter','exhaust',[-.22,-.143,-.348])
  const top=[-1.91,.494,0],bottom=add(top,Y,-.196)
  inlet.path(iron,[port,add(port,Y,-.025),top],.026,10,n)
  inlet.lathe(steel,top,[0,-1,0],[[.026,0],[.055,.032],[.055,.161],[.021,.196]],n*2)
  for(const y of [.039,.154])inlet.disk(silver,add(top,Y,-y),Y,.058,.009,n*2)
  inlet.disk(iron,[-1.91,.399,-.057],Z,.012,.04,6)
  const y=clearance+.019,start=[-1.74,y,0],end=[-1.009,y,0]
  inlet.path(iron,[bottom,[-1.879,.241,0],[-1.815,.207,0],start],.019,18,n)
  inlet.rod(iron,start,end,.019,.019,n)
  const pipe=item('Centre pipe and resonator','exhaust',[.041,-.217,-.321])
  const a=[-.487,clearance+.053,0],b=add(a,X,.532)
  pipe.path(iron,[end,[-.928,.219,0],[-.702,.227,0],a],.019,18,n)
  for(let i=0;i<10;i++)pipe.disk(steel,[-.829+i*.011,.226,0],X,.029,.007,n)
  pipe.lathe(steel,a,X,[[.019,0],[.053,.036],[.053,.496],[.022,.532]],n*2)
  for(const x of [.048,.486])pipe.disk(silver,add(a,X,x),X,.053,.012,n*2)
  const flange=[1.694,.291,-.352]
  pipe.path(iron,[b,[.283,.232,.02],[.54,.241,.023],[.878,.233,.023],
    [1.14,.236,-.059],[1.461,.245,-.124],[1.566,.263,-.186],[1.624,.274,-.318],flange],.022,44,n)
  pipe.disk(iron,[1.526,.262,-.156],X,.029,.018)
  const can=item('Rear silencer and tailpipe','exhaust',[.377,-.113,-.412])
  can.path(iron,[flange,[1.741,.316,-.394],[1.754,.335,-.459],[1.799,.338,-.52]],.023,14,n)
  const center=[1.88,.338,-.556]
  can.box(iron,center,[.263,.139,.29],.049)
  can.box(steel,center,[.267,.011,.293],.005)
  for(const s of sides){
    can.box(steel,add(center,X,.081*s),[.009,.141,.244],.004)
    const mount=[1.88+s*.078,.43,-.48]
    can.rod(iron,add(mount,Y,-.047),mount,.008)
    can.disk(black,mount,X,.017,.027,n)
  }
  const tail=item('Exhaust outlet trim','exhaust',[.518,-.067,-.486])
  const dir=[.6,-.8,0],R=r.tipRadius
  tail.path(iron,[[1.991,.342,-.596],[2.024,.338,-.624],add(r.tip,dir,-.031)],R,11,n)
  tail.lathe(iron,r.tip,dir,[[R,-.034],[R,0],[R-.002,0],[R-.002,-.034]],n*2)
  tail.disk(black,add(r.tip,dir,-.022),dir,R-.002,.003,n*2)
}

// Two upper service rings on 17044-3W0-A01. The shallow saddle clears
// the centre pipe under the raised rear seat pan.
function fuelTank({item,low}){
  const tank=item('Saddle fuel tank, pump and straps','frame',[.234,-.251,-.292])
  const x=.659
  tank.box(dark,[x,.353,0],[.426,.114,.462],.036)
  for(const s of sides){
    const z=s*.227
    tank.box(dark,[x,.304,z],[.451,.213,.278],.044)
    const p=[x+s*.064,.413,s*.162]
    tank.disk(iron,p,Y,.075,.014,low?20:32)
    tank.disk(steel,add(p,Y,.009),Y,.061,.009,low?20:32)
    tank.disk(black,add(p,Y,.016),Y,.05,.013)
    circle(8,a=>tank.disk(silver,add(add(add(p,Y,.01),Z,.067*Math.cos(a)),X,.067*Math.sin(a)),Y,.004,.011,6))
    for(const k of sides){
      const u=x+.13*k
      tank.path(iron,[[u,.351,s*.358],[u,.219,s*.352],[u,.194,s*.307],
        [u,.194,s*.149],[u,.221,s*.104],[u,.304,s*.092]],.009,19,8)
    }
    for(let i=0;i<3;i++)tank.box(black,[x,.2,z+(i-1)*.054],[.398,.011,.026],.005)
  }
  tank.path(black,[[x-.064,.432,-.162],[x-.09,.441,-.052],[x+.061,.441,.051],[x+.064,.432,.162]],.007)
  tank.path(iron,[[x+.125,.354,.292],[.816,.377,.331],[.893,.395,.323]],.022)
}

function auxiliaries({item,low}){
  const spare=item('Compact spare tire and hold-down','frame',[.417,.31,0])
  const p=[1.767,.602,0],B=.2159,R=B+.135*.9,n=low?40:68
  spare.lathe(black,p,Y,[[B,-.05],[B+.039,-.0675],[R-.023,-.063],[R-.006,-.048],
    [R-.006,.048],[R-.023,.063],[B+.039,.0675],[B,.05],[B,-.05]],n)
  for(const h of [-.031,0,.031])spare.lathe(dark,add(p,Y,h),Y,[[R-.008,-.014],[R,-.012],[R,.012],[R-.008,.014]],n)
  spare.lathe(dark,p,Y,[[B-.008,-.0508],[B+.004,-.0508],[B+.004,.0508],[B-.012,.0508],
    [B-.018,-.031],[.103,-.024],[.084,.01],[.032,.01],[.032,.001],
    [.075,.001],[.09,-.031],[B-.009,-.04],[B-.008,-.0508]],n)
  for(const [count,radius,size,h] of [[12,.151,.023,-.029],[5,.05715,.009,.011]]){
    circle(count,a=>spare.disk(black,add(add(add(p,Y,h),Z,radius*Math.cos(a)),X,radius*Math.sin(a)),Y,size,.005))
  }
  spare.disk(steel,p,Y,.015,.109)
  spare.disk(iron,add(p,Y,.051),Y,.039,.015)
  spare.box(black,add(p,Y,.061),[.062,.011,.011],.004)
  const jack=item('Scissor jack and wheel wrench','frame',[.251,.284,.425])
  jack.box(black,[1.895,.557,.518],[.325,.063,.147],.015)
  for(const s of sides){
    const hinge=[1.895+s*.122,.602,.518]
    jack.bar(steel,[1.895,.566,.518],hinge,.014,.023)
    jack.bar(steel,hinge,[1.895,.642,.518],.014,.023)
    jack.disk(iron,hinge,Z,.013,.04)
  }
  jack.disk(iron,[1.895,.602,.518],X,.006,.304)
  jack.rod(steel,[1.754,.6,.475],[2.034,.6,.475],.007)
  jack.disk(steel,[2.034,.6,.475],Y,.012,.043,6)
  const battery=item('12-volt battery and hold-down bracket','frame',[-.215,.341,.496])
  battery.box(black,[-1.303,.649,.297],[.209,.188,.153],.013)
  battery.box(dark,[-1.303,.741,.297],[.216,.018,.161],.006)
  battery.box(steel,[-1.303,.755,.297],[.023,.01,.17])
  for(const s of sides){
    battery.disk(steel,[-1.303,.66,.297+.084*s],Y,.004,.201)
    battery.disk(iron,[-1.303+.068*s,.759,.247],Y,.011,.023)
  }
  battery.box(0xc32721,[-1.371,.767,.247],[.052,.028,.036],.005)
  const fuse=item('Engine bay fuse and relay box','frame',[-.294,.183,.546])
  fuse.box(dark,[-1.712,.648,.493],[.249,.119,.153],.014)
  fuse.box(black,[-1.712,.709,.493],[.258,.022,.164],.007)
  for(const x of [-1.794,-1.64])fuse.box(iron,[x,.696,.411],[.023,.031,.009])
}

export const hrvDesign={wheel:wheelFace,brakes,rearSuspension,cradle,stabilizer,
  steering,plumbing,exhaust,fuelTank,auxiliaries}
