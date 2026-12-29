import {joint} from '../cars/motorCore.js'

// US YG2, four independent 38T VTC gears. Distances in engine-local mm.
// Cam and idler locations are schematic. See docs/references/17-pilot.md.
const {cos,sin,hypot,atan2,acos,PI}=Math,tau=2*PI
const steel=0xbac1c9,cast=0x858e97,iron=0x525b65,rubber=0x23272b,bronze=0xcfa05b
const pitch=8,camR=38*pitch/tau,spread=54,rise=88

function crank({gear,crankEnd}){
  gear(steel,-crankEnd-23,camR/2-1,19,24)
}
function bank({surface,head,side,row,deck,crankEnd,moving}){
  for(const s of [-1,1]){
    const inlet=s===-side,type=inlet?'intake':'exhaust'
    const cam=joint(head(type+' camshaft and dual VTC actuator',.199,.341),s*spread,deck+rise)
    const plane=-crankEnd-23
    surface(cam,({disk,gear,circle,sleeve})=>{
      disk(steel,0,0,-7,9.5,crankEnd*2+25)
      gear(iron,plane,camR-1,38,24)
      sleeve(cast,0,0,plane-10,41,18,6)
      circle(steel,0,0,plane-14,32,7,7,2,5)
      disk(inlet?bronze:steel,0,0,plane-13,16,6,'z',12)
      for(const {z,fire} of row){
        const a=PI-(fire+PI*(inlet?2.5:1.5))/2-.87*s
        for(const dz of [-16,16]){
          disk(iron,0,0,z+dz,12,11)
          disk(steel,-sin(a)*10,cos(a)*10,z+dz,10,11)
        }
        disk(steel,0,0,z+33,13,14)
      }
    })
    moving.push(({theta})=>{cam.rotation.z=theta*.5})
    for(const {number,fire,z} of row){
      const train=joint(head(type+' valve train, cylinder '+number,.146,.268),s*22,deck+11,z)
      const pair=surface(train,({disk,spring,box})=>{
        for(const t of [-16,16]){
          disk(steel,0,0,t,13,4,0)
          disk(steel,0,25,t,3,49,0,8)
          spring(t)
          disk(iron,0,47,t,10,5,0)
          box(cast,s*9,54,t,28,7,10,.21*s)
          disk(steel,s*19,58,t,6,10)
        }
      })
      const center=fire+PI*(inlet?2.5:1.5)
      moving.push(({theta})=>{
        const delta=2*atan2(sin((theta-center)*.5),cos((theta-center)*.5))
        const t=Math.abs(delta)<1.63?cos(PI*delta/3.26)**2:0
        train.position.y=deck+11-10*t
        if(pair.morphTargetInfluences)pair.morphTargetInfluences[0]=t
      })
    }
  }
}

// Tangent points on signed circles. Negative radii route the back of
// the belt over the smooth idlers. Solve a fixed 251-pitch closed loop.
export function beltRoute(deck,angle){
  const dx=cos(angle)*spread,dy=sin(angle)*spread
  const x=sin(angle)*(deck+rise),y=cos(angle)*(deck+rise)
  function trace(h){
    const wheels=[[0,0,camR/2],[103,184,-30],[x+dx,y-dy,camR],[x-dx,y+dy,camR],
      [0,h,-25],[-x+dx,y+dy,camR],[-x-dx,y-dy,camR],[-102,189,-28]]
    const exits=wheels.map(([x,y,r],i)=>{
      const [u,v,q]=wheels[(i+1)%wheels.length]
      return atan2(v-y,u-x)-acos((r-q)/hypot(u-x,v-y))
    })
    let length=0
    const spans=wheels.map(([x,y,r],i)=>{
      const a=exits.at(i-1),b=exits[i],dir=Math.sign(r)
      const sweep=dir*((dir*(b-a)+2*tau)%tau)
      const [u,v,q]=wheels[(i+1)%wheels.length]
      const arc=Math.abs(sweep*r),run=hypot(u-x+(q-r)*cos(b),v-y+(q-r)*sin(b))
      const start=length
      length+=arc+run
      return {x,y,r,a,b,sweep,arc,run,start}
    })
    return {length,spans}
  }
  let low=53,high=117
  for(let i=0;i<32;i++){
    const mid=(low+high)*.5
    if(trace(mid).length>251*pitch)low=mid
    else high=mid
  }
  return trace(low)
}

function drive({unit,surface,deck,halfAngle,crankEnd,moving}){
  const f=-crankEnd-23,{spans}=beltRoute(deck,halfAngle)
  const path=unit('251-tooth timing belt and stopper',[-.078,.088,-.246])
  surface(path,({beam,box,disk})=>{
    const point=(x,y,r,a)=>[x+r*cos(a),y+r*sin(a)]
    for(const [i,{x,y,r,a,b,sweep,start,arc,run}] of spans.entries()){
      const next=spans[(i+1)%spans.length],count=Math.ceil(Math.abs(sweep)*14)
      const end=point(x,y,r,b)
      for(let j=0;j<count;j++){
        const p=t=>point(x,y,r+1.8,a+sweep*t/count)
        beam(rubber,f,p(j),p(j+1),2.65,26)
      }
      beam(rubber,f,point(x,y,r+1.8,b),point(next.x,next.y,next.r+1.8,b),2.65,26)
      // Molded teeth follow the inside face on both the runs and wraps.
      for(let j=Math.ceil(start/pitch);j<251&&j*pitch<start+arc+run;j++){
        const d=j*pitch-start,t=d<arc?a+sweep*d/arc:b
        const [u,v]=d<arc?point(x,y,r-.8,t):point(...end,-.8,t)
        const k=Math.max(0,d-arc)
        box(iron,u-k*sin(t),v+k*cos(t),f,2.8,3.6,25,t)
      }
      if(r<0)disk(steel,x,y,f-13,7,5,'z',6)
    }
    beam(cast,f,[ -32,-13 ],[ -24,-31 ],4,23)
    beam(cast,f,[-24,-31],[24,-31],4,23)
    beam(cast,f,[24,-31],[32,-13],4,23)
    beam(cast,f+11,[103,184],[137,141],18,5)
    disk(steel,137,141,f,11,25)
  },true)
  for(const [i,name] of [[1,'Automatic tensioner'],[4,'Touch idler'],[7,'Fixed idler']]){
    const {x,y,r}=spans[i]
    const hub=joint(unit(name+' timing belt pulley',[x*.001,.089,-.288]),x,y,f)
    surface(hub,({disk,sleeve,circle})=>{
      sleeve(iron,0,0,0,-r-3,-r-6,26)
      disk(cast,0,0,0,-r-5,9)
      sleeve(steel,0,0,0,12,6,23)
      circle(iron,0,0,-5,-r*.53,5,4,2,6)
    })
    moving.push(({theta})=>{hub.rotation.z=theta*camR/(2*r)})
  }
}
// Feed each injector between the two inlet poppets, outside the VTC lobes.
function injection({surface,rail,deck,crankEnd,inlet,row}){
  surface(rail,({disk,tube,box})=>{
    const s=inlet
    disk(steel,s*91,deck+76,0,8,crankEnd*2)
    for(const {z} of row){
      tube(bronze,4,[[s*91,deck+76,z],[s*84,deck+56,z],[s*61,deck+36,z],[s*31,deck+15,z]])
      box(cast,s*85,deck+58,z,14,24,14,-s*.49)
      box(iron,s*97,deck+59,z,14,13,13)
      disk(steel,s*91,deck+76,z,11,13)
    }
  })
}
export const pilotTiming={dual:true,bank,drive,crank,injection}
