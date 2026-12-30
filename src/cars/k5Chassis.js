import {contour,sleeve,outletSweep} from './k5Outlets.js'
import {ExtrudeGeometry,Shape,Vector2,LatheGeometry} from 'three'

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

// One rolled stainless bezel around a pair of dark throats. The outboard
// end sits further forward so that the surround follows the bumper sweep.
function surround(tips,side,center,pitch){
  const lip=contour(.115,.049,.026)
  lip.holes.push(contour(.109,.044,.023))
  tips.put(sleeve(lip,side,.036,.005,.0018),0xd8dadd,center)
  // Small folded tabs between the paired openings.
  for(const sign of sides){
    const tab=new Shape([new Vector2(-.013,sign*.045),new Vector2(.013,sign*.045),new Vector2(0,sign*.029)])
    tips.put(sleeve(tab,side,.004,.004,.0007),0xb9babc,center)
  }
  const throat=contour(.11,.045,.024)
  for(const sign of sides)throat.holes.push(contour(.047,.039,.026,sign*pitch/2))
  tips.put(sleeve(throat,side,.052,.001,.0015),0x34373a,center)
}

export function silencer({item,join,axis,running}){
  const [tx,ty,tz]=running.tip
  const tube=0xb8b6b1,steel=0xcac9c3,X=[1,0,0]
  const branch=[axis+.354,.206,0]
  const link=item('Rear exhaust Y pipe','exhaust',[.22,-.22,0])
  link.path(tube,[join,[axis-.076,.273,.02],[axis+.129,.269,0],branch],.033,24,14)
  link.disk(steel,[branch[0]-.036,.214,0],X,.039,.02,20)
  link.disk(tube,branch,[0,0,1],.032,.063,20)
  for(const s of sides){
    const side=s>0?'Left ':'Right '
    const rear=item(side+'Rear silencer and tailpipe','exhaust',[.36,-.117,s*.433])
    const center=[tx-.36,.265,s*(tz-.085)]
    // Pressed oval cans with rolled end seams and inboard pipe entries.
    const profile=[[0,-.181],[.084,-.181],[.116,-.174],[.133,-.16],[.134,-.148],
      [.128,-.144],[.128,.144],[.134,.148],[.133,.16],[.116,.174],[.084,.181],[0,.181]]
    const can=new LatheGeometry(profile.map(([r,x])=>new Vector2(r,x)),36)
    can.rotateZ(-Math.PI/2).scale(1,.68,1)
    rear.put(can,steel,center)
    rear.path(tube,[branch,[axis+.409,.204,s*.109],[axis+.444,.206,s*.302],
      [axis+.548,.23,s*.401],[center[0],.265,s*.461]],.027,26,14)
    const travel=[.549,-.052,s*.516]
    const tips=item(side+'Exhaust outlet trim','exhaust',travel)
    for(const sign of sides){
      const z=s*tz+sign*running.tipPitch/2
      const end=[tx-.019-s*outletSweep*(z-s*tz),ty,z],r=running.tipRadius
      rear.path(tube,[[center[0]+.14,.266,center[2]],[tx-.166,.269,center[2]+s*.024],
        [tx-.119,ty,z],[tx-.075,ty,z]],.029,16,12)
      tips.lathe(running.tipColor,end,X,[[.028,-.076],[r,-.051],[r,-.002],
        [r-.002,0],[r-.005,0],[r-.005,-.045],[.028,-.076]],32)
      tips.disk(0x08090a,[end[0]-.041,ty,z],X,r-.004,.004,28)
    }
    surround(item(side+'GT rectangular exhaust surrounds','exhaust',travel),s,[tx,ty,s*tz],running.tipPitch)
  }
}

export function auxiliaries({item,axis,trackRear,tire,motor,front,low}){
  const rubber=0x22262b,iron=0x616a72,silver=0xc1cbd1
  for(const s of sides){
    const side=s>0?'Left ':'Right '
    const arm=item(side+'rear trailing arm and bushing','suspension',[.124,-.1,s*.382])
    const pivot=[axis-.482,tire-.082,s*.548],end=[axis-.044,tire-.049,s*(trackRear-.118)]
    arm.disk(iron,pivot,[0,0,1],.041,.09)
    arm.disk(rubber,pivot,[0,0,1],.028,.093)
    arm.bar(rubber,pivot,end,.035,.058)
    arm.disk(iron,end,[0,0,1],.039,.074)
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
