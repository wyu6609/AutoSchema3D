import {ExtrudeGeometry,Shape,Vector2} from 'three'

const sides=[-1,1]
export function wheel({wheel,low,B,lip,color,edge,radial,rot,Z}){
  // Five forked sections alternate broad, offset shoulders with narrow blades.
  for(const s of sides){
    const profile=[[.055,.003],[.063,.024],[B-.022,.079],[B-.012,.043],[B-.022,.04],[.161,.029],[.133,.017]]
    const shape=new Shape(profile.map(([x,y])=>new Vector2(x,y*s)))
    const geometry=new ExtrudeGeometry(shape,{depth:.019,bevelThickness:.002,bevelSize:.002,bevelSegments:1})
    const pos=geometry.attributes.position
    for(let i=0;i<pos.count;i++){
      const r=(pos.getX(i)-.055)/(B-.067)
      pos.setZ(i,pos.getZ(i)+lip*(.53+.29*Math.sin(r*Math.PI*.56)))
    }
    geometry.computeVertexNormals()
    for(let i=0;i<5;i++){
      const a=i*2*Math.PI/5
      wheel.put(geometry.clone(),color,[0,0,0],rot(Z,a))
      if(!low)wheel.path(edge,[radial(.069,a+s*.161,lip*.764),radial(.143,a+s*.122,lip*.958),
        radial(B-.018,a+s*.194,lip*1.024)],.002,6,5)
      wheel.bar(color,radial(B-.033,a+s*.312,lip*.81),radial(B-.014,a+s*.428,lip*.806),.025,.024)
    }
    geometry.dispose()
  }
  const z=lip*.53+.033
  for(const [[x,y],[u,v]] of [[[-.022,-.007],[-.022,.007]],[[-.022,-.007],[0,.007]],
    [[0,.007],[0,-.007]],[[0,-.007],[.022,.007]],[[.022,.007],[.022,-.007]]])
    wheel.rod(0xdadee3,[x,y,z],[u,v,z],.0014)
}

export function auxiliaries({item,axis,trackRear,tire,motor,running,front,low}){
  const rubber=0x22262b,iron=0x616a72,silver=0xc1cbd1
  const [tx,ty,tz]=running.tip
  for(const s of sides){
    const side=s>0?'Left ':'Right '
    const arm=item(side+'rear trailing arm and bushing','suspension',[.124,-.1,s*.382])
    const pivot=[axis-.482,tire-.082,s*.548],end=[axis-.044,tire-.049,s*(trackRear-.118)]
    arm.disk(iron,pivot,[0,0,1],.041,.09)
    arm.disk(rubber,pivot,[0,0,1],.028,.093)
    arm.bar(rubber,pivot,end,.035,.058)
    arm.disk(iron,end,[0,0,1],.039,.074)
    const tips=item(side+'GT rectangular exhaust surrounds','exhaust',[.549,-.052,s*.516])
    const rim=(x,z,y)=>[tx+x,ty+y,s*tz+z]
    // Straight edges and chamfered corners surround two round inner pipes.
    const path=[[-.119,-.05],[.119,-.05],[.129,-.038],[.129,.036],[.11,.049],
      [-.11,.049],[-.129,.036],[-.129,-.038],[-.119,-.05]]
    for(let i=1;i<path.length;i++){
      const a=path[i-1],b=path[i]
      tips.bar(iron,rim(-.035,...a),rim(-.035,...b),.076,.01)
      tips.rod(silver,rim(.006,...a),rim(.006,...b),.005)
    }
    tips.box(iron,rim(-.034,0,0),[.076,.098,.009])
    tips.rod(silver,rim(.006,0,-.05),rim(.006,0,.049),.004)
  }
  // Connect to the compressor snail and intake throttle in performanceMotor.
  const cooler=item('Front charge air cooler and end tanks','boost',[-.649,-.102,0])
  const [cx,cy,cz]=motor.origin
  const x=front+.135,y=.31,deck=(motor.rod+motor.stroke/2+31)/1000
  const turbo=[cx+.251,cy+deck-.063,cz-.036]
  const throttle=[cx-.157,cy+deck-.046,cz-motor.crankEnd*.001-.047]
  cooler.box(iron,[x,y,0],[.056,.184,.59])
  const n=low?10:21
  for(let i=0;i<n;i++)cooler.box(silver,[x-.03,y+.18*((i+.5)/n-.5),0],[.006,.003,.586])
  for(const s of sides){
    cooler.box(rubber,[x,y,s*.324],[.072,.199,.069],.014)
    const hose=[[x,y,s*.34],[x+.02,y,s*.535],[cx-.35,cy-.027,s*.575]]
    if(s<0)hose.push([cx+.102,cy-.036,-.51],[cx+.251,cy+.054,-.308],turbo)
    else hose.push([cx-.318,cy+.124,.365],[cx-.313,cy+.144,-.396],[cx-.181,cy+.181,-.493],throttle)
    cooler.path(rubber,hose,.025,23,10)
    cooler.disk(silver,[x,y,s*.371],[0,0,1],.03,.017)
  }
}
