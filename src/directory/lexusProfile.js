import {seq,mix,curve} from '../cars/bodyKit.js'

// The IS fixed quarter light gets wider towards the roof. Its back edge
// runs forward into the rear door, leaving a substantial painted C-pillar.
export function lexusGlass({s,cabinSide,base,pillar,rearCut,station,st,deck,skin,bead,paint,black,glass}){
  const start=()=>base+.112
  const post=u=>pillar+.042*u
  const divider=u=>rearCut-.092+.026*u
  const point=u=>mix(rearCut+.014,station(st.lightEnd),u**.72)
  const shift=(edge,d)=>u=>edge(u)+d
  const band=(a,b,finish,lo=0,hi=1)=>{
    const n=Math.max(3,Math.ceil(26*Math.abs(b(1)-a(1))))
    skin(finish,seq(12,k=>{
      const u=mix(lo,hi,k)
      return seq(n,i=>cabinSide(s,mix(a(u),b(u),i),u))
    }))
  }
  const frame=(a,b,finish)=>{
    band(a,b,black,0,.039)
    band(a,b,finish,.039,.864)
    band(a,b,black,.864,.899)
    band(a,b,paint,.899,1)
  }
  band(()=>base,start,paint)
  frame(start,shift(post,-.055),glass)
  frame(shift(post,-.055),shift(post,.055),black)
  frame(shift(post,.055),shift(divider,-.012),glass)
  frame(shift(divider,-.012),shift(divider,.012),black)
  frame(shift(divider,.012),point,glass)
  band(point,()=>deck,paint)
  // Continuous black surround, with no strip running across the sail panel.
  const edge=(u,n)=>seq(n,t=>cabinSide(s,mix(start(),point(u),t),u,.005))
  bead(black,edge(.023,34),.009)
  bead(black,edge(.883,44),.009)
  for(const end of [point,start])bead(black,seq(12,k=>{
    const u=mix(.023,.883,k)
    return cabinSide(s,end(u),u,.005)
  }),.009)
  bead(paint,seq(52,t=>cabinSide(s,mix(base,deck,t),1)),.008)
}

// An angled pedestal and tapered cap, with the repeater on the front face.
export function lexusMirror({s,base,belt,W,skin,bead,rod,black,trim,light}){
  const x=base+.283,y=belt(x)
  rod(black,[x+.032,y-.009,s*(W-.068)],[x-.03,y+.07,s*(W+.062)],.026)
  const pt=(k,a,d=0)=>{
    const f=.12+.88*Math.sin(Math.PI*k)**.42
    return [x+.03*k+f*.085*Math.cos(a)+d,y+.091+.016*k+f*.061*Math.sin(a),s*(W-.044+.213*k)]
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
  const p=(k,h,d)=>flank(x+.199*(k-.5),.885+.016*k+h,d)
  const relief=(mat,w,d1,d2)=>skin(mat,seq(8,j=>seq(18,k=>{
    const r=Math.sin(Math.PI*k)**.54
    return p(k,w*r*(2*j-1),d1+d2*r*Math.sin(Math.PI*j))
  })))
  relief(black,.031,.003,0)
  relief(paint,.023,.006,.031)
}
