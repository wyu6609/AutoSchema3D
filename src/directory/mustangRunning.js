import {BufferGeometry,Float32BufferAttribute} from 'three'
import {X,Y,Z,add,circle,rot} from '../cars/castings.js'

const iron=0x525861,steel=0x98a3aa,silver=0xd2d9dc,dark=0x1d2125
const sides=[-1,1]

// US 64T wheel, PR3Z-1007-B. The five paired arms flank the lug pockets.
// The slot narrows near the root, then opens out sharply at the bead seat.
// Each station sets the radius, two tangent offsets and the face depth.
export function mustangWheel({wheel,B,lip,color,edge,radial}){
  const stations=[
    [.046,.013,.021,.53*lip+.013],[.058,.016,.029,.53*lip+.021],
    [.074,.011,.032,.53*lip+.025],[.088,.008,.034,lip-.017],
    [.153,.009,.042,lip-.002],[.184,.01,.047,lip+.004],
    [.194,.014,.049,lip+.006],[B-.012,.035,.055,lip+.002],[B-.004,.045,.058,lip-.002],
  ]
  // Creased shoulders and a shallow crown catch light on the black paint.
  const profile=[[0,-.009],[.08,-.004],[.25,-.002],[.81,0],[.95,-.003],
    [1,-.008],[.91,-.022],[.1,-.022],[0,-.009]]
  for(const s of sides){
    const vertices=[],indices=[]
    for(const [radius,inner,outer,height] of stations){
      const row=vertices.length/3
      for(const [t,depth] of profile){
        const w=inner+(outer-inner)*t
        vertices.push(Math.sqrt(radius**2-w**2),s*w,height+depth)
      }
      if(!row)continue
      for(let j=0;j<profile.length-1;j++){
        const b=row+j,a=b-profile.length
        if(s>0)indices.push(a,b,b+1,a,b+1,a+1)
        else indices.push(a,b+1,b,a,a+1,b+1)
      }
    }
    const blade=new BufferGeometry()
    blade.setAttribute('position',new Float32BufferAttribute(vertices,3))
    blade.setIndex(indices)
    blade.computeVertexNormals()
    circle(5,a=>wheel.put(blade.clone(),color,null,rot(Z,a)))
    blade.dispose()
  }
  circle(5,a=>wheel.lathe(edge,radial(.05715,a,.53*lip+.021),Z,
    [[.014,-.003],[.018,-.003],[.016,.003],[.014,.003],[.014,-.003]],16))
  wheel.lathe(edge,[0,0,.53*lip+.029],Z,[[.031,0],[.033,0],[.033,.003],[.031,.003]],32)
}

// 352 x 32 mm front and 350 x 26 mm rear friction rings. Only the hat,
// cooling vane shapes, pad outlines and mounting offsets are illustrative.
export function mustangBrakes({item,running:r,low},{front,x,z,radius:y,brake:R,pistons,sign:d},s,label){
  const point=(dx,dy,dz)=>[x+dx,y+dy,s*(z+dz)]
  const hub=point(0,0,0)
  const disc=item(label+'ventilated rotor','brakes',[d*.176,.013,s*.794],{pivot:hub,dir:Z})
  const half=(front?r.rotorThickness:r.rotorRearThickness)/2
  const gap=half-.008
  const n=low?32:56
  disc.lathe(iron,hub,Z,[[.036,-.016],[.09,-.016],[.093,.023],[.086,.037],[.036,.037],[.036,-.016]],n)
  for(const side of sides){
    const w=(half-gap)/2
    disc.lathe(silver,point(0,0,side*(gap+w)),Z,[[.089,-w],[R,-w],[R,w],[.089,w],[.089,-w]],n)
  }
  circle(low?24:40,a=>{
    disc.box(iron,point(.132*Math.cos(a),.132*Math.sin(a),0),[.078,.004,gap*2],0,rot(Z,a+.12))
  })

  const cal=item(label+pistons+'-piston brake caliper and pads','brakes',[-d*.282,.171,s*.598])
  const at=(h,w,rad=R-.035)=>point(-d*rad,h,w)
  const radius=front?r.pistonRadius:r.pistonRearRadius
  const length=front?.142:.106
  for(const face of sides){
    cal.box(dark,at(0,face*(half+.004)),[.044,length-.022,.008],.003)
    cal.box(r.caliper,at(0,face*(half+.021)),[.054,length,.025],.011)
    // Opposed front pistons vs. a single inboard piston and sliding pins.
    if(front||face<0)for(const h of front?[-.031,.031]:[0]){
      cal.disk(iron,at(h,face*(half+.024)),Z,radius,.032,20)
      cal.disk(r.caliper,at(h,face*(half+.04)),Z,radius-.003,.004,20)
    }
  }
  for(const side of sides){
    const h=side*(length/2-.022)
    cal.box(r.caliper,at(h,0,R+.009),[.02,.028,.084],.008)
    cal.box(r.caliper,at(h,.031,R-.007),[.033,.028,.021],.006)
    if(!front)cal.disk(steel,at(side*.042,-.012),Z,.007,.114)
  }
  if(!front)cal.disk(dark,at(0,-.079),Z,.027,.054,16)
  cal.path(dark,[at(.035,-.046),at(.084,-.102),point(.055,.131,-.192),point(.007,.119,-.238)],.005)
  const flange=item(label+'hub flange and wheel studs','suspension',[d*.085,-.061,.526*s],{pivot:hub,dir:Z})
  flange.disk(steel,point(0,0,-.041),Z,.073,.05)
  flange.disk(iron,hub,Z,.036,.076)
  circle(r.lugs,a=>flange.disk(steel,point(r.lugRadius*Math.cos(a),r.lugRadius*Math.sin(a),.026),Z,.007,.111,8))
}

// Standard 300A dual exhaust. The two banks keep independent pipes through
// a shared stamped tunnel resonator, then flare around the rear differential.
// Curves and hanger stations estimated from the original assembly photos.
export function mustangExhaust({item,motor,axis:a,running:r,clearance,low}){
  const [tx,ty,tz]=r.tip
  const n=low?12:20,y=clearance+.063
  const center=item('Centre pipe and resonator','exhaust',[.047,-.282,0])
  center.box(steel,[.026,y,0],[.566,.126,.312],.051)
  center.box(silver,[.026,y,0],[.572,.009,.318],.004)
  for(const x of [-.239,.291])center.box(iron,[x,y,0],[.009,.123,.304],.004)
  for(const [i,port] of motor.exhaust.entries()){
    const s=Math.sign(port[2]),label=s>0?'Left ':'Right '
    const at=(x,h,z)=>[x,h,s*z]
    const cat=item('Bank '+(i+1)+' Downpipe and catalytic converter','exhaust',[-.129,-.126,.374*s])
    const start=at(-.71,y,.15)
    cat.path(0xae7951,[port,add(port,X,.043),at(-.794,y+.028,.166),start],.03,16,n)
    cat.disk(iron,port,X,.038,.016,n)
    cat.lathe(steel,start,X,[[.03,0],[.055,.058],[.055,.249],[.03,.311],[.03,.333]],n*2)
    for(const x of [.057,.25])cat.disk(silver,add(start,X,x),X,.057,.009,n*2)
    cat.disk(iron,add(add(start,X,.111),Y,.056),Y,.008,.032,6)
    center.path(steel,[add(start,X,.332),at(-.338,y,.147),at(-.263,y,.097),at(-.219,y,.086)],.03,12,n)
    center.disk(iron,at(-.367,y,.15),X,.035,.02,n)
    center.box(silver,at(.026,y-.061,.074),[.371,.003,.016],.001)
    center.path(steel,[at(.268,y,.082),at(.401,y,.092),at(.575,y,.12),at(.81,y,.121)],.03,18,n)
    center.disk(iron,at(.8,y,.121),X,.035,.022,n)

    const can=item(label+'Rear silencer and tailpipe','exhaust',[.36,-.117,s*.433])
    const cx=tx-.364,cy=ty+.008,cz=tz-.077
    can.path(steel,[at(.81,y,.121),at(.91,y,.127),at(a-.285,.174,.194),
      at(a-.112,.172,.221),at(a+.131,.173,.225),at(a+.242,.188,.239),
      at(a+.292,.219,.31),at(a+.303,.249,.415),at(a+.368,.28,.473),
      at(a+.4,.289,.519),at(cx-.183,cy,cz),at(cx-.138,cy,cz)],.03,low?36:64,n)
    can.box(steel,at(cx,cy,cz),[.388,.154,.304],.063)
    for(const dx of [-.179,.179])can.box(silver,at(cx+dx,cy,cz),[.011,.155,.305],.005)
    for(const z of [-.06,0,.06])can.box(silver,at(cx,cy-.076,cz+z),[.247,.005,.016],.002)
    const mount=at(cx+.209,cy+.087,cz-.076)
    can.path(iron,[at(cx+.18,cy,cz-.076),at(cx+.211,cy,cz-.076),mount],.007)
    can.disk(dark,mount,X,.021,.023,n)
    can.disk(steel,at(tx-.14,ty,tz),X,.032,.123,n)

    const tip=item(label+'Exhaust outlet trim','exhaust',[.549,-.052,s*.516])
    const end=at(tx,ty,tz),R=r.tipRadius
    tip.lathe(silver,end,X,[[.032,-.113],[R,-.089],[R,-.004],[R-.002,0],[R-.005,0],
      [R-.006,-.004],[R-.006,-.066],[.03,-.085],[.03,-.113],[.032,-.113]],n*2)
    tip.disk(0x0d0e10,add(end,X,-.058),X,R-.006,.004,n*2)
  }
}

export function mustangHose(start,mount,upper){
  // Pass above and below the front brace, then inside the intake ducts.
  const x=start[0],z=upper?.26:.271
  return [start,[x+.023,start[1],start[2]],[x+.065,upper?.593:.335,z],
    [x+.125,upper?.586:.337,z*.28],[x+.191,upper?.57:.309,z*.2],
    [mount[0]-.103,upper?.526:.295,mount[2]],[mount[0]-.043,mount[1],mount[2]],mount]
}

// Front-steer EPAS. Keep the rack ahead of the crank pulley and the
// intermediate shaft between the left collector and the frame rail.
export function mustangSteering({item,axis:a},axle){
  const rack=item('Steering rack, assist motor and tie rods','suspension',[.057,.026,.29])
  const column=item('Steering intermediate shaft and two universal joints','suspension',[-.061,.17,.37])
  const x=-a-.253,y=.228,z=axle.z-axle.width*.5-.037
  const black=0x292d31
  rack.disk(steel,[x,y,0],Z,.026,.768)
  rack.disk(iron,[x,y,-.057],Z,.034,.38)
  rack.disk(dark,[x-.046,y+.025,-.09],Z,.038,.239)
  for(const s of sides){
    const point=(dx,dy,w)=>[x+dx,y+dy,w*s]
    const ball=point(.187,.1,z)
    rack.rod(steel,point(0,0,.37),ball,.012)
    for(let i=0;i<7;i++){
      const k=i*.034
      rack.disk(black,point(.187*k,.1*k,.37+k*(z-.37)),Z,.03-i*.002,.006)
    }
    rack.disk(iron,ball,Y,.024,.037)
    rack.rod(iron,ball,[-a,axle.radius,z*s],.018)
  }
  const pinion=[x-.064,.437,.362],joint=[-.804,.578,.365]
  rack.rod(iron,[x,y,.364],pinion,.022)
  column.rod(steel,pinion,joint,.015)
  for(const p of [pinion,joint]){
    column.disk(iron,p,Y,.023,.046)
    column.disk(steel,p,Z,.014,.054)
  }
}
