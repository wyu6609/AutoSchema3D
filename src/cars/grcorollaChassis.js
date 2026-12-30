const X=[1,0,0],Z=[0,0,1]
const steel=0x78858f,dark=0x222832,bronze=0xd68945,bright=0xc4ced5

// The Circuit Edition has ten slim forged spokes that curve out of the hub.
export function wheel({wheel,B,lip,color,edge,radial,low}){
  for(let i=0;i<10;i++){
    const a=Math.PI*i/5
    const rim=radial(B-.011,a,lip*.89),mid=radial(.117,a,lip*.86)
    wheel.bar(color,radial(.046,a,lip*.55),mid,.024,.024)
    wheel.bar(color,mid,rim,.017,.022)
    if(!low)wheel.path(edge,[radial(.065,a+.112,lip*.768),radial(.117,a+.059,lip*.958),
      radial(B-.017,a+.03,lip*.988)],.0018,8,5)
  }
  for(const [w,h,v] of [[.018,.011,0],[.005,.01,0],[.015,.004,.004]]){
    wheel.path(bright,Array.from({length:23},(_,i)=>[w*Math.cos(i*Math.PI/11),
      v+h*Math.sin(i*Math.PI/11),lip*.53+.032]),.0013,22,5)
  }
}

// The front takeoff is a fixed angle gear. The variable coupling sits at the rear.
export function transfer({motor,item},center,ratio){
  const [x,y,z]=motor.output
  const crown=item('GR-FOUR angle drive bevel gears','drive',[.087,.211,.174],{pivot:motor.output,dir:Z})
  crown.disk(steel,motor.output,Z,.075,.019,28)
  const pinion=item('GR-FOUR front takeoff pinion','drive',[.16,-.173,0],{pivot:center,dir:X,speed:ratio})
  pinion.disk(steel,center,X,.022,.181,20)
  pinion.disk(bronze,[x+.062,y,z],X,.033,.031,22)
  for(let i=0;i<26;i++){
    const a=i*Math.PI/13
    crown.disk(bright,[x+.073*Math.cos(a),y+.073*Math.sin(a),z],Z,.006,.023,6)
  }
}

export function auxiliaries({id,item,axis,motor,running,front,tireRear,trackFront,trackRear,low}){
  for(const rear of [false,true])for(const s of [-1,1]){
    const label=(rear?'Rear ':'Front ')+(s===1?'left ':'right ')
    const x=rear?axis:-axis,y=tireRear,z=s*(rear?trackRear:trackFront)
    const slots=item(label+'disc slots','brakes',[rear?.176:-.176,.013,s*.794],{pivot:[x,y,z],dir:Z})
    const radius=rear?running.rotorRear:running.rotor
    for(let j=0;j<12;j++){
      const a=j*Math.PI/6
      const at=(r,v)=>[x+r*radius*Math.cos(a+v),y+r*radius*Math.sin(a+v),z+s*.015]
      slots.rod(steel,at(.671,0),at(.958,.159),.0018,.0018,5)
    }
  }
  const hub=[axis-.245,tireRear,0]
  const clutch=item('Rear differential GR-FOUR multi-plate coupling','drive',[.173,.19,-.182],
    {pivot:hub,dir:X,speed:running.finalDrive})
  const cover=item('Rear differential coupling actuator and shell','drive',[.158,.318,.096],{housing:true})
  cover.disk(steel,hub,X,.083,.117,24)
  cover.box(dark,[hub[0],hub[1]+.077,0],[.092,.051,.087],.011)
  for(let j=-5;j<=5;j++)
    clutch.disk(j%2?bronze:bright,[hub[0]+j*.009,hub[1],0],X,j%2?.071:.065,.007,24)
  for(const rear of [false,true]){
    const center=rear?[axis,tireRear,0]:motor.output
    const [x,y,z]=center
    const gears=item((rear?'Rear':'Front')+' differential Torsen helical gears','drive',
      [rear?.217:-.324,.185,-.152],{pivot:center,dir:Z})
    for(const sign of [-1,1]){
      gears.disk(steel,[x,y,z+sign*.055],Z,.055,.029,24)
      for(let j=0;j<6;j++){
        const a=j*Math.PI/3+sign*.173
        const px=x+.06*Math.cos(a),py=y+.06*Math.sin(a),pz=z+sign*.052
        gears.disk(bronze,[px,py,pz],Z,.014,.056,12)
        for(let k=0;k<(low?3:7);k++){
          const t=2*Math.PI*k/(low?3:7)
          const at=s=>[px+.014*Math.cos(t+s*.63),py+.014*Math.sin(t+s*.63),pz+s*.026]
          gears.rod(bright,at(-1),at(1),.0023,.0023,5)
        }
      }
    }
  }

  const core=item('Front charge air cooler and end tanks','boost',[-.602,-.122,0])
  const x=front+.128,y=.337
  core.box(steel,[x,y,0],[.057,.172,.551])
  const n=low?9:19
  for(let i=0;i<n;i++)core.box(bright,[x-.031,y+.161*(i/(n-1)-.5),0],[.006,.004,.547])
  const [cx,cy,cz]=motor.origin
  for(const s of [-1,1]){
    core.box(dark,[x,y,s*.307],[.068,.19,.071],.018)
    const points=[[x,y,s*.327],[x,y,s*.479],[x+.095,y,s*.518],[cx-.289,cy,s*.52]]
    if(s<0)points.push([cx+.14,cy-.011,-.472],[cx+.247,cy+.071,-.306],[cx+.251,cy+.151,cz-.036])
    else points.push([cx-.241,cy+.113,.239],[cx-.157,cy+.167,cz+.101])
    core.path(dark,points,.027,18,10)
    core.disk(bright,[x,y,s*.354],Z,.033,.018)
  }

  if(id==='gryaris')return
  const [ex,ey,ez]=running.tip
  const end=item('Center exhaust bypass valve and oval tailpipe','exhaust',[.628,-.082,0])
  for(const s of [-1,1])
    end.path(steel,[[ex-.391,ey+.038,s*ez*.823],[ex-.328,ey+.035,s*.08],[ex-.229,ey,0],[ex-.087,ey,0]],.038,11,12)
  end.disk(dark,[ex-.031,ey,0],X,.047,.091)
  end.disk(steel,[ex-.14,ey,0],Z,.022,.115)
  const ring=dx=>Array.from({length:25},(_,i)=>{
    const a=i*Math.PI/12
    return [ex+dx,ey+.046*Math.sin(a),.078*Math.cos(a)]
  })
  const left=ring(-.094),right=ring(.007)
  for(let i=0;i<24;i++)end.bar(steel,left[i],right[i],.021,.005)
  end.path(bright,right,.006,36)
}
