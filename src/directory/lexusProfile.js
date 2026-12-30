import {seq,mix,curve} from '../cars/bodyKit.js'

// The IS fixed quarter light gets wider towards the roof. Its back edge
// runs forward into the rear door, leaving a substantial painted C-pillar.
export function lexusGlass({s,cabinSide,base,pillar,rearCut,station,st,deck,skin,bead,paint,black,glass,onDoor}){
  const start=u=>base+.109+.042*u
  const post=u=>pillar+.042*u
  const divider=u=>rearCut-.092+.026*u
  const point=u=>mix(rearCut+.016,station(st.lightEnd)+.034,u**.8)
  const shift=(edge,d)=>u=>edge(u)+d
  const band=(a,b,finish,lo=0,hi=1)=>{
    const n=Math.max(3,Math.ceil(26*Math.abs(b(1)-a(1))))
    skin(finish,seq(12,k=>{
      const u=mix(lo,hi,k)
      return seq(n,i=>cabinSide(s,mix(a(u),b(u),i),u))
    }))
  }
  const frame=(a,b,finish,row)=>{
    onDoor(row,()=>{
      band(a,b,black,0,.039)
      band(a,b,finish,.039,.864)
      band(a,b,black,.864,.899)
      for(const [u,n] of [[.023,34],[.883,44]]){
        const steps=Math.ceil(n*(b(u)-a(u))/(point(u)-start(u)))
        bead(black,seq(steps,t=>cabinSide(s,mix(a(u),b(u),t),u,.005)),.009)
      }
    })
    band(a,b,paint,.899,1)
  }
  band(()=>base,start,paint)
  frame(start,shift(post,-.055),glass,'front')
  frame(shift(post,-.055),shift(post,.055),black)
  frame(shift(post,.055),shift(divider,-.012),glass,'rear')
  frame(shift(divider,-.012),shift(divider,.012),black)
  frame(shift(divider,.012),point,glass)
  band(point,()=>deck,paint)
  for(const end of [point,start])onDoor(end===start?'front':null,()=>bead(black,seq(12,k=>{
    const u=mix(.023,.883,k)
    return cabinSide(s,end(u),u,.005)
  }),.009))
  bead(paint,seq(52,t=>cabinSide(s,mix(base,deck,t),1)),.008)
}

// An angled pedestal and tapered cap, with the repeater on the front face.
export function lexusMirror({s,base,belt,W,skin,bead,rod,black,trim,light}){
  const x=base+.283,y=belt(x)
  rod(black,[x+.032,y-.009,s*(W-.068)],[x-.03,y+.07,s*(W+.062)],.026)
  const pt=(k,a,d=0)=>{
    const f=.19+.81*Math.sin(Math.PI*k)**.294
    const bevel=v=>Math.sign(v)*Math.abs(v)**.58
    return [x+.057*k+f*.089*bevel(Math.cos(a))+d,y+.076+.025*k+f*.061*bevel(Math.sin(a)),s*(W-.044+.215*k)]
  }
  skin(black,seq(22,k=>seq(20,i=>pt(k,2*Math.PI*i))))
  skin(trim,seq(14,k=>seq(8,i=>pt(.075+.833*k,mix(-.79,.84,i),.003))))
  bead(light,seq(16,i=>pt(.26+.692*i,3.16-.27*i,.001)),.004)
}

// Close the inboard wheel house behind the tread. Leave the middle clear
// for the upright and axle, and keep the arch attached to its own fender.
export function lexusLiner({s,cx,tire,radiusX,inner,skin,liner}){
  const wall=inner.map(([x,y])=>[x,y,s*.647])
  const rim=wall.map(([x,y,z])=>[mix(cx,x,.25),mix(tire,y,.25),z])
  skin(liner,[inner,wall,rim])
  for(const direction of [-1,1]){
    const i=direction===1?0:wall.length-1
    const [x,y,z]=wall[i]
    const outer=[cx+direction*radiusX,y,z]
    skin(liner,[[outer,wall[i],rim[i]],[[outer[0],y-.172,z],[x,y-.172,z],[cx+direction*.078,y-.172,z]]])
  }
}

export function lexusHandle({x,flank,skin,paint,black}){
  // Concave grip shadow and a separate pull reaching the fixed end cap.
  const at=(u,v,d)=>flank(x+u,.842+v,d)
  const well=(mat,r,d)=>skin(mat,seq(10,i=>seq(22,j=>{
    const a=Math.PI*(j-.5)*.997
    return at(-.024+.106*r*Math.sin(a),.057*r*(2*i-1)*Math.cos(a),d)
  })))
  well(black,1,.004)
  well(paint,.955,.006)
  const pull=(from,to,mat,h)=>skin(mat,seq(16,j=>{
    const u=mix(from,to,j),lift=curve(-.121,-.054,u)*curve(.087,.042,u)
    return seq(12,i=>{
      const a=Math.PI*2*i
      return at(u,.023*h*Math.cos(a),.018+.024*lift+.015*h*Math.sin(a))
    })
  }))
  pull(-.118,.064,paint,1)
  pull(.064,.069,black,.95)
  pull(.069,.111,paint,.97)
}

export function lexusRoof({skin,cabinTop,top,end,black,seal}){
  // The seal and moonroof conform to the transverse and fore-aft crown.
  for(const [mat,off,dy] of [[seal,0,.002],[black,.012,.0035]]){
    skin(mat,seq(18,t=>seq(32,k=>{
      const u=2*k-1
      const inset=.045*curve(.856,1,Math.abs(u))**2
      const x=mix(top+.076+off+inset,mix(top,end,.627)-off-inset,t)
      const [X,Y,Z]=cabinTop(x,u*(.701-off*1.4))
      return [X,Y+dy,Z]
    })))
  }
}

export function lexusWipers({cabinTop,base,bead,black,seal}){
  for(const q of [-1,1]){
    const pt=(u,d,h)=>{
      const [x,y,z]=cabinTop(base+d,u)
      return [x-.002,y+h,z]
    }
    const blade=seq(22,i=>pt(q*mix(-.033,.817,i),.034+.048*i+(q>0?.029:0),.005))
    bead(seal,blade,.007)
    const basePt=pt(q*.14,.015,.005)
    bead(black,[basePt,pt(q*.272,.029,.014),blade[11]],.009)
  }
}
