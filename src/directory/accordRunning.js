import {BufferGeometry,Float32BufferAttribute} from 'three'
import {X,Y,Z,add,circle,rot} from '../cars/castings.js'
import {turbocharger} from '../cars/performanceMotor.js'

// Honda US LX hard points and sources in docs/references/12-accord.md.
// Sheet metal and pipe bends are illustrative. All lengths are metres,
// except inside the 1.5T installation where the crank frame uses mm.
const iron=0x515a62,steel=0x9ba6ae,silver=0xd1d6d9,dark=0x23282c,black=0x121518
const sides=[-1,1]

// 42800-30A-AA0. Five pairs of chisel faces meet at the inner rim.
// Trace each spoke's two edges, widening sharply over the last third.
// Radius, tangent offsets from the slot, depth to the shoulder.
export function accordWheel({wheel,B,lip,hub,color,edge,radial}){
  const rows=[
    [.042,.003,.02,hub+.016],[.062,.003,.022,hub+.019],
    [.082,.004,.031,lip-.009],[.123,.005,.032,lip+.003],
    [.153,.008,.037,lip+.005],[.174,.011,.055,lip+.005],
    [.191,.007,.079,lip+.003],[B-.013,.001,.096,lip-.001],[B-.004,0,.103,lip-.006],
  ]
  const profile=[[0,-.018],[.02,-.005],[.18,0],[.55,-.002],[.92,-.007],
    [1,-.014],[.93,-.023],[.02,-.024],[0,-.018]]
  for(const s of sides){
    const positions=[],indices=[]
    for(const [r,inner,outer,z] of rows){
      const row=positions.length/3
      for(const [f,d] of profile){
        const t=inner+(outer-inner)*f
        positions.push(Math.sqrt(r*r-t*t),s*t,z+d)
      }
      if(!row)continue
      for(let j=0;j<profile.length-1;j++){
        const b=row+j,a=b-profile.length
        if(s>0)indices.push(a,b,b+1,a,b+1,a+1)
        else indices.push(a,b+1,b,a,a+1,b+1)
      }
    }
    const blade=new BufferGeometry()
    blade.setAttribute('position',new Float32BufferAttribute(positions,3))
    blade.setIndex(indices)
    blade.computeVertexNormals()
    circle(5,a=>wheel.put(blade.clone(),color,null,rot(Z,a+Math.PI/5)))
    blade.dispose()
  }
  circle(5,a=>wheel.lathe(edge,radial(.05715,a,hub+.022),Z,
    [[.014,-.003],[.018,-.003],[.016,.003],[.014,.003],[.014,-.003]],20))
  wheel.lathe(iron,[0,0,hub+.031],Z,[[.031,-.004],[.034,-.004],[.034,.001],[.031,.001]],32)
  for(const s of sides)wheel.bar(iron,[s*.01,-.016,hub+.033],[s*.014,.016,hub+.033],.004,.002)
  wheel.box(iron,[0,0,hub+.033],[.023,.004,.002])
}

export function accordBrakes({item,running:r,low},{front,x,z,radius:y,brake:R,sign:d},s,label){
  const at=(dx,dy,dz)=>[x+dx,y+dy,s*(z+dz)]
  const hub=at(0,0,0),n=low?32:52
  const disc=item(label+(front?'ventilated':'solid')+' rotor','brakes',[d*.176,.013,s*.794],{pivot:hub,dir:Z})
  const half=(front?r.rotorThickness:r.rotorRearThickness)/2
  disc.lathe(iron,hub,Z,[[.033,-half],[.082,-half],[.082,.034],[.076,r.wheelOffset],
    [.033,r.wheelOffset],[.033,-half]],n)
  const gap=front?.005:0
  for(const k of front?sides:[0]){
    const w=front?(half-gap)/2:half
    disc.lathe(silver,at(0,0,k*(gap+w)),Z,[[.079,-w],[R,-w],[R,w],[.079,w],[.079,-w]],n)
  }
  if(front)circle(low?20:36,a=>disc.box(iron,at(.113*Math.cos(a),.113*Math.sin(a),0),[.06,.004,gap*2],0,rot(Z,a+.15)))
  const cal=item(label+'1-piston brake caliper and pads','brakes',[-d*.282,.171,s*.598])
  const p=(h,w,u=R-.032)=>at(-d*u,h,w)
  const size=front?.114:.097
  for(const f of sides){
    cal.box(dark,p(0,f*(half+.004)),[.04,size-.019,.008],.003)
    cal.box(steel,p(0,f*(half+.017)),[.052,size,.019],.008)
    cal.box(iron,p(f*.031,0,R+.009),[.019,.026,.066],.006)
    cal.disk(steel,p(f*(size/2-.012),-.016),Z,.007,.09)
  }
  cal.disk(iron,p(0,-half-.035),Z,front?.028:.02,.032,16)
  if(!front)cal.disk(dark,p(0,-.078),Z,.025,.053,16)
  cal.path(dark,[p(.026,-.04),p(.064,-.092),at(.031,.147,-.16),at(.011,.157,-.208)],.005)
  const flange=item(label+'hub flange and wheel studs','suspension',[d*.085,-.061,s*.526],{pivot:hub,dir:Z})
  flange.disk(iron,at(0,0,-.042),Z,.063,.062)
  flange.disk(steel,hub,Z,.033,.089)
  circle(5,a=>flange.disk(steel,at(r.lugRadius*Math.cos(a),r.lugRadius*Math.sin(a),.035),Z,.006,.112,8))
}

// The front tube passes below the timing case, ahead of the cradle.
export function accordStabilizer(bar,{front,x,z,radius:y,width,sign:d},r){
  const radius=front?.0135:.008
  const at=(dx,h,w)=>[x+d*dx,h,w]
  const height=front?.298:y+.04
  const v=z-width*.5-.037
  if(front)bar.lathe(iron,at(front?.365:.259,height,0),Z,[[.009,-.36],[radius,-.36],[radius,.36],[.009,.36],[.009,-.36]],24)
  else bar.disk(iron,at(front?.365:.259,height,0),Z,radius,.72,16)
  for(const s of sides){
    const end=at(.076,y+.017,s*v)
    bar.path(iron,[at(front?.365:.259,height,s*.35),at(front?.365:.259,height,s*r.rail),
      at(front?.287:.234,height,s*(v-.08)),at(.17,y+.008,s*v),end],radius,18,12)
    bar.rod(steel,end,at(.033,y-.076,s*v),.009)
    bar.disk(black,at(front?.365:.259,height,s*r.rail),Z,radius+.008,.045)
  }
}

export function accordSteering({item,axis:a},axle){
  const rack=item('Steering rack, assist motor and tie rods','suspension',[.057,.026,.29])
  const column=item('Steering intermediate shaft and two universal joints','suspension',[-.061,.17,.37])
  const x=-a+.267,y=.291,v=axle.z-axle.width*.5-.037
  rack.disk(steel,[x,y,0],Z,.022,.77)
  rack.disk(iron,[x,y,0],Z,.029,.503)
  rack.disk(dark,[x+.041,y+.029,-.082],Z,.037,.205)
  rack.rod(iron,[x,y,-.174],[x+.041,y+.075,-.174],.023)
  for(const s of sides){
    const ball=[-a+.078,y+.119,s*v]
    rack.rod(steel,[x,y,.36*s],ball,.011)
    for(let i=0;i<8;i++)rack.disk(dark,[x-.007*i,y+.0015*i,s*(.364+.01*i)],Z,.024-i*.001,.008)
    rack.disk(iron,ball,Y,.022,.032)
    rack.rod(iron,ball,[-a,y+.117,v*s],.017)
  }
  const pin=[x+.019,y+.075,.279],end=[-.984,.532,.345]
  rack.rod(iron,[x,y,.244],pin,.022)
  column.rod(steel,pin,end,.015)
  for(const p of [pin,end])column.disk(iron,p,Y,.022,.046)
}

// Front-facing turbo under the heat shield. The air cleaner is on the
// driver's side, next to the battery, with the plenum against the cowl.
export function accordPlumbing(rig){
  const {surface,make,deck,journals,local,mounts}=rig
  const y=deck+32
  const inlet=make('intake','Intake plenum and individual runners',[.29,.48,-.05],true)
  surface(inlet,({tube,disk})=>{
    disk(black,165,198,0,41,340)
    for(const {z} of journals)tube(dark,19,[[75,y,z],[141,y,z],[198,y-19,z],[165,198,z]])
  },true)
  const feed=make('intake','Air cleaner and electronic throttle',[-.31,.22,.49],true)
  surface(feed,({box,sleeve,disk})=>{
    box(dark,-151,231,425,152,122,157)
    box(black,-151,274,425,158,9,163)
    for(let i=-4;i<=4;i++)box(iron,-151,293,425+i*15,124,6,5)
    sleeve(steel,165,198,190,35,29,53)
    disk(iron,165,198,190,28,4)
  })
  const outlet=local(mounts.exhaust[0])
  surface(make('engine','Exhaust collector',[-.38,-.11,.18]),({tube,box})=>{
    for(const {z} of journals)tube(iron,15,[[-75,y,z],[-111,y-6,z],[-132,252,57+z*.37],[-153,247,59]])
    tube(iron,27,[[-165,194,99],[-165,194,120],[-204,195,146],[-279,171,136],outlet])
    box(steel,-242,194,73,9,81,109)
  })
  turbocharger(rig,'',-1,-165,194,23)
  surface(make('boost','Compressor inlet and charge cooler',[-.31,.26,-.28],true),({box,tube,disk})=>{
    tube(dark,27,[[-151,231,380],[-182,285,282],[-182,308,-53],[-210,275,-119],[-165,194,-43]])
    for(let i=0;i<7;i++)disk(iron,-182,289+i*1.6,252-i*11,30,6)
    tube(dark,22,[[-209,194,-13],[-267,157,-72],[-328,34,-74],[-386,-33,-100],[-417,-46,-110]])
    box(steel,-424,-46,140,38,108,537)
    for(let j=-4;j<=4;j++)box(iron,-445,j*11-46,140,6,5,488)
    tube(dark,22,[[-424,-46,394],[-315,-21,467],[-126,-5,483],[6,120,467],[130,198,373],[165,198,211]])
  })
}

// LX CVT pipe diagram, items 1, 9, 10 and 11. One resonator, a split
// aft of the fuel tank and separate hidden left and right silencers.
export function accordExhaust({item,motor,axis:a,running:r,clearance,low}){
  const [port]=motor.exhaust,[tx,ty,tz]=r.tip,n=low?12:20
  const h=clearance+.023
  const down=item('Downpipe and catalytic converter','exhaust',[-.23,-.13,-.34])
  const top=[-1.956,.451,0],bottom=add(top,Y,-.19)
  down.path(iron,[port,add(port,Y,-.032),top],.026,10,n)
  down.lathe(steel,top,[0,-1,0],[[.026,0],[.054,.032],[.054,.155],[.021,.19]],n*2)
  for(const y of [.035,.154])down.disk(silver,add(top,Y,-y),Y,.056,.008,n*2)
  down.path(steel,[bottom,[-1.92,.201,0],[-1.8,h+.007,0],[-1.601,h,0],[-1.414,h+.005,0],[-1.23,h,0],[-1.134,h+.004,0],[-1.05,h+.022,0]],.021,32,n)
  const pipe=item('Centre pipe and resonator','exhaust',[.041,-.204,-.326])
  const mid=[-.386,clearance+.055,0]
  pipe.path(steel,[[-1.05,h+.022,0],[-.756,h+.026,0],mid],.024,18,n)
  for(let i=0;i<9;i++)pipe.disk(iron,[-.86+i*.012,h+.026,0],X,.029,.007,n)
  pipe.lathe(steel,mid,X,[[.024,0],[.055,.037],[.055,.521],[.024,.558]],n*2)
  for(const x of [.046,.512])pipe.disk(silver,add(mid,X,x),X,.055,.012,n*2)
  const fork=[a+.18,h,0]
  pipe.path(steel,[add(mid,X,.558),[.47,h+.019,.053],[.91,h+.018,.054],
    [a-.24,h,0],[a-.11,h,0],fork],.021,42,n)
  for(const s of sides){
    const label=s>0?'Left ':'Right ',at=(x,y,z)=>[x,y,s*z]
    const flange=at(1.784,.217,.377)
    pipe.path(steel,[fork,at(1.693,.162,.073),at(1.726,.178,.229),flange],.021,18,n)
    pipe.disk(iron,flange,Z,.033,.014,n)
    const can=item(label+'Rear silencer and tailpipe','exhaust',[.38,-.12,s*.405])
    can.path(steel,[flange,at(1.834,.256,.462),at(1.84,.277,.551),at(1.912,.285,.579)],.023,18,n)
    const center=at(2.034,.285,.579)
    can.box(steel,center,[.35,.152,.306],.067)
    can.box(silver,center,[.355,.009,.311],.004)
    for(const u of sides){
      can.box(iron,add(center,X,u*.108),[.012,.154,.277],.005)
      const anchor=at(2.034+u*.112,.389,.69)
      can.rod(iron,add(anchor,Y,-.084),anchor,.007)
      can.disk(dark,anchor,X,.019,.036,n)
    }
    const tip=item(label+'Exhaust outlet trim','exhaust',[.51,-.06,s*.497])
    const end=at(tx,ty,tz),out=[.8,-.6,0],R=r.tipRadius
    tip.path(iron,[at(2.166,.281,tz),at(2.224,.277,tz),add(end,out,-.028)],R,12,n)
    tip.lathe(iron,end,out,[[R,-.03],[R,0],[R-.002,0],[R-.002,-.03]],n*2)
    tip.disk(black,add(end,out,-.023),out,R-.002,.003,n*2)
  }
}

// Handbook p. 513. T135/90D16, stowed flat below the luggage board.
export function accordSpare({item,low}){
  const spare=item('Compact spare tire and hold-down','frame',[.43,.31,0])
  const p=[2.035,.335,0],B=8*.0254,R=B+.135*.90
  spare.lathe(dark,p,Y,[[B,-.051],[B+.043,-.0675],[R-.019,-.064],[R,-.048],
    [R,.048],[R-.019,.064],[B+.043,.0675],[B,.051],[B,-.051]],low?36:60)
  spare.lathe(iron,p,Y,[[B-.009,-.051],[B+.005,-.051],[B+.005,.051],[B-.009,.051],
    [B-.015,-.029],[.079,-.022],[.078,.013],[.032,.013],[.032,.001],
    [.067,.001],[.067,-.031],[B-.009,-.04],[B-.009,-.051]],40)
  circle(10,a=>spare.disk(black,add(add(add(p,Y,-.023),Z,.136*Math.cos(a)),X,.136*Math.sin(a)),Y,.027,.004))
  spare.disk(steel,p,Y,.016,.109)
  spare.disk(black,add(p,Y,.051),Y,.043,.014)
}
