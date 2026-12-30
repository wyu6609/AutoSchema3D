import {rearConsole} from './f90RearConsole.js'
import {seats,instruments,controls} from './g90Interior.js'
import {material,seq,mix} from './bodyKit.js'

// The cutouts pass through the carbon back, including the upholstery. The
// shoulder wings thicken at the perimeter while leaving the headrest open.
function buckets(c){
  const {part,box,strip,skin,panel,accent,led,daylight,leather,insert,black,gun,
    frontX:x,track,config:{floor}}=c
  const shell=material('Carbon seat shell',0x252632,.347,.247)
  const shoulder=[[-.181,.592],[-.058,.583],[-.058,.651],[-.112,.669],[-.188,.628]]
  const edge=[[.177,0],[.223,.103],[.209,.22],[.159,.312],[.185,.425],
    [.239,.526],[.245,.579],[.154,.688],[.125,.781],[.094,.803]]
  const mirror=points=>points.map(([u,v])=>[-u,v])
  for(const s of [-1,1]){
    const z=track*s,h=floor+.189
    part((s>0?'Driver':'Passenger')+' M Carbon bucket seat',[-.084,.417,.806*s])
    for(const sign of [-1,1])box(gun,x,floor+.042,z+sign*.151,.444,.065,.04,.009)
    box(shell,x,floor+.099,z,.452,.076,.455,.032)
    const pan=(a,u)=>[x+a,h-.153*a+.022*Math.cos(a*9)+.094*Math.abs(u)**4,z+.246*u]
    for(const [a,b,material] of [[-1,-.622,insert],[-.622,.622,leather],[.622,1,insert]]){
      skin(material,seq(12,t=>seq(10,r=>pan(mix(-.265,.175,t),mix(a,b,r)))))
    }
    for(const d of [-1,1]){
      const side=seq(12,t=>pan(mix(-.265,.175,t),d))
      skin(shell,[side,side.map(([a,,b])=>[a,floor+.103,b-.031*d])])
      const lip=seq(18,t=>pan(d<0?-.265:.175,t*2-1))
      skin(insert,[lip,lip.map(([a,,b])=>[a,floor+.116,b])])
      strip(insert,seq(8,t=>pan(mix(-.264,.175,t),d*.528)),.0022)
    }
    box(shell,x-.173,h+.056,z,.161,.071,.073,.03)
    const plane=(u,v,d=0)=>[x+.156+.211*v-.642*u*u-d,h+v,z+u]
    const cutouts=[shoulder,mirror(shoulder)]
    const outside=[...edge,...mirror(edge).reverse()]
    panel(shell,outside,plane,.042,cutouts)
    for(const opening of cutouts){
      strip(black,[...opening,opening[0]].map(([u,v])=>plane(u,v,.045)),.009)
    }
    const lining=(u,v,d=0)=>plane(u,v,d+.045)
    panel(leather,[[-.167,0],[.167,0],[.093,.348],[.109,.568],[-.109,.568],[-.093,.348]],lining,.037)
    panel(leather,[[-.077,.652],[.077,.652],[.106,.758],[.084,.791],[-.084,.791],[-.106,.758]],lining,.032)
    for(const sign of [-1,1]){
      const rows=[[0,.116,.201,.059],[.113,.076,.221,.121],[.31,.081,.158,.112],
        [.432,.094,.182,.119],[.535,.098,.239,.079],[.572,.102,.232,.05]]
      skin(insert,rows.map(([v,u,w,d])=>seq(12,t=>
        plane(mix(u,w,t)*sign,v,.041+d*Math.sin(Math.PI*t)**.722))))
      skin(insert,rows.map(([v,u])=>[plane(u*sign,v,.041),plane(u*sign,v,.086)]))
      strip(insert,rows.map(([v,u])=>lining(sign*u,v,.04)),.004)
      strip(insert,edge.slice(6).map(([u,v])=>lining((u-.009)*sign,v)),.011)
    }
    const plaque=(u,v,d=0)=>lining(u,.613+v,.016+d)
    panel(black,[[-.054,-.022],[.054,-.022],[.054,.022],[-.054,.022]],plaque,.004)
    for(const [j,m] of [accent,gun,led].entries()){
      const b=-.036+j*.008
      strip(m,[plaque(b,-.009,.006),plaque(b+.01,.009,.006)],.003)
    }
    for(const line of [[[-.011,-.009],[-.003,.009],[.001,-.003],[.011,.009],[.008,-.009]],
      c.id==='m2'?[[.015,.009],[.036,.009],[.032,0],[.016,0],[.012,-.009],[.032,-.009]]:
      [[.015,.009],[.036,.009],[.032,0],[.019,0],[.032,0],[.03,-.009],[.012,-.009]]]){
      strip(daylight,line.map(([a,b])=>plaque(a,b,.008)),.0019)
    }
    box(black,x+.069,h+.039,z-s*.269,.044,.113,.038,.008)
    box(led,x+.069,h+.096,z-s*.269,.042,.011,.029,.004)
  }
}

export function interior(c){
  rearConsole(c,'m3')
  const {skin,box,strip,gun,satin,black,insert,leather,dash,y,led}=c
  const day=material('Display pixels',0xe7f4ff,.08,.2,0xbce7ff)
  const nav=material('M blue lighting',0x3274dd,.22,.2,0x144db3)
  seats(c,true)
  buckets(c)
  instruments({...c,day,nav,ambient(path){
    skin(insert,[-.074,-.015].map(v=>path.map(([x,h,z])=>[x,h+v,z])))
    skin(gun,[-.015,.011].map(v=>path.map(([x,h,z])=>[x+.001,h+v,z])))
    strip(satin,path.map(([x,h,z])=>[x+.003,h-.015,z]),.0035)
  }})
  controls({...c,roundRim:true,selector(x,h,z){
    if(c.design.selector)return c.design.selector(c,x,h,z)
    box(gun,x,h+.041,z,.121,.078,.072,.025)
    box(leather,x+.013,h+.109,z,.095,.115,.065,.028)
    box(black,x+.048,h+.115,z,.034,.093,.052,.014)
    box(satin,x+.071,h+.138,z,.015,.008,.033,.003)
    for(const side of [-1,1])box(led,x+.02,h+.095,z+side*.031,.071,.007,.004)
  }})
  c.part('Hexagonal climate controls and M trim',[-.322,.486,-.03])
  const pt=(u,v,d=0)=>[dash+.181+d,y-.102+v,u]
  const surround=[[-.178,.029],[.178,.029],[.142,-.038],[-.142,-.038],[-.178,.029]]
  c.panel(black,surround.slice(0,4),pt,.004)
  strip(satin,surround.map(([u,v])=>pt(u,v,.005)),.005)
  for(const s of [-1,1]){
    for(const h of [-.022,-.011,0,.011])strip(gun,[pt(.023*s,h,.008),pt((.144+h*.55)*s,h,.008)],.0028)
    box(satin,dash+.195,y-.103,s*.072,.009,.008,.041)
  }
  strip(led,[[0,.012],[-.011,-.008],[.011,-.008],[0,.012]].map(([a,b])=>pt(a,b,.009)),.002)
}
