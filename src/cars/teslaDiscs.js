import {circle,rot,Z} from './castings.js'

// US non-Performance Highland and Premium AWD Cybertruck. Disc, fixed
// front bridge and floating rear yoke use the same wheel-centred datum.
export function teslaDiscs(item,{hub,s,front,name,profile,truck=false}){
  const [diameter,thickness,pad]=truck?(front?[351,32,10]:[356,23,11]):(front?[320,25,10]:[335,20,9])
  const [x,y,z]=hub,r=diameter/2000,h=thickness/2000
  const axis=[0,0,s],dir=front?1:-1,n=profile?.tier==='Low'?40:64
  const steel=0xc5cbce,dark=0x35414b,cast=truck?0x3c424c:0x909da5
  const disc=item(name+' ventilated brake rotor','brakes',[0,-.08,s*.68],{pivot:hub,dir:Z})
  const rim=(color,points)=>disc.lathe(color,hub,axis,points,n)
  for(const u of [-1,1]){
    const band=[[.08,h*.38],[r-.002,h*.38],[r,h*.5],[r,h-.001],[r-.001,h],[.086,h],[.08,h*.38]]
    rim(steel,(u>0?band:band.reverse()).map(([a,b])=>[a,b*u]))
  }
  circle(n/2,t=>disc.box(dark,[x+(r+.083)*.5*Math.cos(t),y+(r+.083)*.5*Math.sin(t),z],[r-.084,.005,h*.81],0,rot(Z,t+.09)))
  rim(dark,[[.026,.032],[.026,-.01],[.085,-.01],[.091,h],[.078,.032],[.026,.032]])
  const p=(a,b,c)=>[x+dir*a,y+b,z+s*c]
  circle(truck?6:5,t=>disc.disk(steel,p(.057*Math.cos(t),.057*Math.sin(t),.039),axis,.007,.021,10))
  disc.disk(steel,p(0,0,.019),axis,.026,.045,20)
  const cal=item(name+' brake caliper','brakes',[dir*.22,.135,s*.47])
  const linings=item(name+' brake pads and backing plates','brakes',[dir*.067,.105,s*.575])
  const reach=h+pad*.001
  for(const u of [-1,1]){
    // Segment the arc so the pad follows the swept area on both disc faces.
    for(let j=-3;j<=3;j++){
      const a=.106*j
      const at=(radius,d)=>p(radius*Math.cos(a),radius*Math.sin(a),u*d)
      linings.box(0x5d4435,at(r-.029,(h+reach)/2),[.046,.016,reach-h],0,rot(Z,dir*a))
      linings.box(dark,at(r-.029,reach+.0025),[.052,.017,.005],0,rot(Z,dir*a))
    }
    cal.box(cast,p(r+.015,u*.051,0),[.034,.026,.089],.007)
    cal.disk(steel,p(r+.015,u*.051,0),axis,.004,.098,10)
    cal.box(cast,p(r-.012,0,u*(reach+.019)),[.05,.123,.026],.009)
    if(front)for(const v of [-1,1]){
      cal.disk(cast,p(r-.031,v*.034,u*(reach+.023)),axis,.029,.032,24)
      cal.disk(dark,p(r-.031,v*.034,u*(reach+.04)),axis,.019,.003,18)
      cal.disk(steel,p(r-.031,v*.034,u*(reach+.042)),axis,.011,.003,12)
    }
  }
  if(!front){
    cal.disk(dark,p(r-.035,0,-.058),axis,.035,.056,24)
    const epb=item(name+' electric parking brake actuator','brakes',[dir*.23,.018,s*.25])
    epb.disk(0x202630,p(r-.035,0,-.098),axis,.031,.04,20)
    epb.box(dark,p(r-.035,.034,-.107),[.053,.084,.031],.008)
    epb.disk(black,p(r-.035,.064,-.088),axis,.022,.063,16)
  }
  cal.disk(steel,p(r-.013,.062,-.04),axis,.006,.018,6)
}
const black=0x161d25
