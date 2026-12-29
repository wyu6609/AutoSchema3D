import * as T from 'three'

// A slim dark face on each fork visually separates the two milled edges.
// The paired arms rise from the central dish to meet the 19-inch barrel.
export function wheel({wheel,B,lip,color,edge,radial,rot,Z,low}){
  for(let i=0;i<5;i++){
    const a=(i+.5)*Math.PI*.4
    const root=radial(.063,a,lip*.53+.008),fork=radial(.123,a,lip*.83)
    wheel.bar(color,root,fork,.042,.027)
    for(const s of [-1,1]){
      const outline=[[.061,.015],[.11,.023],[B-.024,.072],[B-.018,.049],[.123,.004],[.066,.002]]
      const shape=new T.Shape(outline.map(([x,y])=>new T.Vector2(x,y*s)))
      const g=new T.ExtrudeGeometry(shape,{depth:.02,bevelSegments:1,bevelSize:.002,bevelThickness:.002})
      const pos=g.attributes.position
      for(let k=0;k<pos.count;k++){
        const u=(pos.getX(k)-.061)/.163
        pos.setZ(k,pos.getZ(k)+lip*(.5+.34*Math.sin(u*Math.PI*.625)))
      }
      g.computeVertexNormals()
      wheel.put(g,color,[0,0,0],rot(Z,a))
      if(!low)wheel.path(edge,[radial(.099,a+s*.153,lip*.83),
        radial(.158,a+s*.2,lip*.98),radial(.228,a+s*.251,lip*1.01)],.0023,7,5)
    }
  }
  // Interlocking chrome rings on the centre cap.
  for(let i=-1.5;i<2;i++)wheel.lathe(0xd4d9dc,[i*.011,0,lip*.53+.032],Z,
    [[.0062,0],[.008,0],[.008,.0015],[.0062,.0015],[.0062,0]],14)
}

export function auxiliaries({item,axis,trackRear,tireRear,motor,running,front,low}){
  const dark=0x242a31,steel=0x69747e,light=0xb0bac4
  const [tx,ty,tz]=running.tip
  for(const s of [-1,1]){
    const side=s===1?'Left ':'Right '
    const outlet=item(side+'oval RS exhaust finisher','exhaust',[.55,-.05,s*.516])
    const ellipse=(dx,w,h)=>Array.from({length:25},(_,i)=>{
      const a=i*Math.PI/12
      return [tx+dx,ty+h*Math.sin(a),s*tz+w*Math.cos(a)]
    })
    // Join the round tailpipe to a tapered oval outer sleeve.
    const points=ellipse(.009,.094,.051),inner=ellipse(-.078,.079,.043)
    for(let j=0;j<24;j++)outlet.bar(dark,inner[j],points[j],.021,.012)
    outlet.path(dark,ellipse(.009,.094,.051),.009,32)
    outlet.path(steel,ellipse(.017,.094,.051),.003,32)
    // Trailing link runs forward of the transverse toe and camber links.
    const arm=item(side+'rear longitudinal trailing link','suspension',[.129,-.091,s*.337])
    const a=[axis-.451,tireRear-.065,s*.559],b=[axis-.047,tireRear-.053,s*(trackRear-.119)]
    arm.disk(steel,a,[0,0,1],.04,.082)
    arm.disk(dark,a,[0,0,1],.022,.085)
    arm.bar(dark,a,b,.041,.05)
    arm.disk(steel,b,[0,0,1],.036,.081)
  }
  const cooler=item('Front charge air cooler and end tanks','boost',[-.634,-.086,0])
  const x=front+.131,y=.333
  cooler.box(steel,[x,y,0],[.059,.19,.575])
  const n=low?11:22
  for(let i=0;i<n;i++)cooler.box(light,[x-.032,y+.18*((i+.5)/n-.5),0],[.007,.004,.57])
  for(const s of [-1,1]){
    cooler.box(dark,[x,y,s*.318],[.075,.2,.069],.017)
    const [cx,cy,cz]=motor.origin
    const to=s<0?[cx+.251,cy+.1584,cz-.036]:[cx-.157,cy+.1754,cz+.114]
    const route=[[x,y-.02,s*.344],[x+.004,y-.013,s*.496],[x+.062,y-.011,s*.563],[cx-.303,cy-.032,s*.565]]
    if(s<0)route.push([cx+.148,cy-.025,-.485],[cx+.249,cy+.066,-.336])
    cooler.path(dark,[...route,to],.028,16,10)
    cooler.disk(light,[x,y-.02,s*.36],[0,0,1],.032,.018)
  }
}
