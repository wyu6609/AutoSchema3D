import {raptor} from './superCrew.js'

// US 2020 SuperCrew. Use the same coordinate system as the larger-trim
// SuperCrew modules. Fit the driver, controls, mounts and 10R80 together.
// The 315/70R17 tires have their own radius, not the cab's height scale.
const scale=[145/145.4,78.5/80.7,86.3/86.6],radius=.4364

function extractor({sides,skin,seq,gun,black,trim,bead},hoodAt){
  const at=(u,v,h=0)=>hoodAt(.271+.552*u,(.354+.12*u)*v,.006+h+.023*Math.sin(u*Math.PI))
  skin(trim,seq(25,t=>[-1,-.92,0,.92,1].map(v=>at(t,v,Math.abs(v)<1?.012:0))))
  for(const s of sides){
    const vent=(u,t,k=0)=>at(.091+.781*u,s*(.069+.764*t),.014+k)
    skin(black,seq(19,t=>seq(15,q=>vent(t,q))))
    for(let j=0;j<6;j++){
      const u=.074+j*.164
      skin(gun,seq(16,t=>[vent(u,t),vent(u+.057,t,.012),vent(u+.071,t,.013)]))
    }
    bead(black,seq(26,t=>at(t,s,.003)),.006)
  }
}
function signature({panel,trim,bead,amber,prism,black},head){
  // Gen 2 has a separate C-shaped amber light pipe on either side.
  panel(black,[[.583,1.045],[.902,1.045],[.902,1.1],[.59,1.098]],(u,v,d)=>head(u,v,.041+d),.008)
  panel(trim,[[.599,1.058],[.853,1.058],[.873,1.087],[.596,1.087]],(u,v,d)=>head(u,v,.051+d),.006)
  const track=[[.618,1.239],[.894,1.241],[.924,1.219],[.916,.967],[.89,.944],[.693,.944]]
  bead(amber,track.map(([u,v])=>head(u,v,.046)),.019)
  bead(prism,track.map(([u,v])=>head(u,v,.061)),.008)
}
function graphics({boxSide,skin,badge,trim,gun,satin,seq},s){
  const at=(x,y,h=0)=>boxSide(s,x,y,.003+h)
  skin(trim,seq(26,t=>{
    const x=1.646+1.274*t
    return [at(x,1.419),at(x,1.278-.184*t*t,.002)]
  }))
  for(let j=0;j<4;j++){
    const x=1.452+j*.047
    skin(gun,[0,.018].map(t=>[at(x+t,1.412),at(x+t+.134,1.287)]))
  }
  badge('RAPTOR',.826,.098,(u,v,d)=>at(2.248+s*u,1.343+v,.009+d),satin,.002,.227)
}
function bumper({begin,skin,seq,bead,box,trim,black,gun,satin,sides,side}){
  begin('High clearance steel front bumper',[-1.266,-.321,0])
  const at=(z,y,d=0)=>[-2.754+.051*z*z-d,y,z]
  skin(trim,seq(48,t=>{
    const z=1.02*(2*t-1),a=Math.abs(z)
    return [at(z,.888+.029*a,-.169),at(z,.831+.015*a),at(z,.766,.006),at(z,.723,-.015),at(z,.718,-.178)]
  }))
  skin(black,seq(38,t=>{
    const z=(2*t-1)*.61
    return [at(z,.767,-.066),at(z,.559,-.068)]
  }))
  for(const y of [.587,.626,.665,.704])bead(gun,seq(23,t=>at(.592*(2*t-1),y,-.051)),.009)
  skin(satin,seq(35,t=>{
    const z=(2*t-1)*.588
    return [at(z,.565,-.028),at(z,.499,-.044),at(z*.833,.365,-.321)]
  }))
  for(const x of [-2,-1,0,1,2])box(black,-2.703,.497,.141*x,.038,.025,.083,.012)
  for(const s of sides){
    skin(gun,seq(15,t=>{
      const z=s*(.572+.445*t)
      return [at(z,.742),at(z,.53+.105*t,.007),at(z,.511+.117*t,-.152)]
    }))
    skin(trim,seq(18,t=>{
      const x=-2.704+.291*t
      return [[x,.641+.127*t,1.018*s],[x,.714+.117*t,1.046*s],
        [x,.824+.038*t,1.034*s],[x,.849+.025*t,.962*s]]
    }))
    box(black,-2.726,.674,.791*s,.037,.094,.285,.027)
    begin(side(s)+' forged recovery hook',[-1.17,-.55,.381*s])
    box(trim,-2.681,.546,s*.451,.177,.059,.136,.016)
    bead(black,seq(23,t=>[-2.701+.055*Math.cos(6.283*t),.525,s*.451+.061*Math.sin(6.283*t)]),.021,12)
  }
}

function leaves({item,side,s,shock,r,eye}){
  const grey=0x46494f,steel=0x969da6,Z=[0,0,1]
  const spring=item(side+'rear leaf spring pack and shackles','suspension',[.314,.282,s*.513])
  for(let k=0;k<4;k++){
    const span=.765-k*.103
    const pt=t=>r(span*t,.546+.125*(span*t/.765)**2-.014*k,.526)
    for(let i=-9;i<9;i++)spring.beam(grey,pt(i/9),pt((i+1)/9),.077,.012)
    if(k===0)for(const u of [-1,1]){
      eye(spring,pt(u),Z,.039)
      const mount=r(u*.745,.752,.526)
      spring.beam(steel,pt(u),mount,.047,.069)
      eye(spring,mount,Z,.028)
    }
  }
  for(const a of [-1,1]){
    spring.pipe(steel,[r(-.069,.557,.526+a*.04),r(-.057,.418,.526+a*.04),r(0,.397,.526+a*.04),r(.057,.418,.526+a*.04),r(.069,.557,.526+a*.04)],.009)
  }
  spring.box(steel,r(0,.559,.526),[.177,.012,.119])
  const damper=item(side+'rear FOX 3.0 Live Valve damper','suspension',[.621,.1,s*.546])
  shock(damper,r(.081,.376,.692),r(.32,.929,.692),false,s)
}

function cooler({start,box,hose}){
  start('Air-to-air intercooler and charge piping',[-.931,-.178,0],true)
  box(0x3e484f,[-2.68,.724,0],[.061,.264,.835],.013)
  for(let j=-8;j<=8;j++)box(0x89949b,[-2.715,.724+.014*j,0],[.006,.006,.745])
  for(const s of [-1,1]){
    box(0x14171c,[-2.681,.723,.401*s],[.077,.265,.053],.017)
    hose(0x232529,.031,[[-1.706,.949,.32*s],[-1.878,.96,.396*s],[-2.192,.834,.474*s],[-2.57,.71,.467*s],[-2.676,.701,.405*s]])
  }
  hose(0x262930,.044,[[-2.68,.769,.245],[-2.529,.743,.243],[-2.266,.758,.231],[-2.176,1.107,.178],[-2.074,1.185,.045],[-1.864,1.185,0]])
}

function sync3({box,ring,disk,hose}){
  const black=0x14171c,satin=0x858c95,X=[1,0,0]
  box(black,[-.784,1.296,0],[.074,.248,.347],.02)
  box(0x233c52,[-.743,1.324,0],[.009,.111,.178],.004)
  for(let j=-2;j<=2;j++)box(0x708193,[-.738,1.328,j*.032],[.002,.078,.002])
  for(let j=0;j<3;j++)box(0x708193,[-.738,1.301+j*.029,0],[.002,.002,.161])
  hose(0x46b9e6,.003,[[-.735,1.306,.038],[-.735,1.33,.019],[-.735,1.331,-.037],[-.735,1.364,-.038]])
  for(const s of [-1,1]){
    disk(satin,[-.741,1.22,.125*s],X,.024,.031)
    disk(black,[-.722,1.22,.125*s],X,.017,.009)
    ring(satin,[-.74,1.325,.132*s],X,.017,.003,18)
    for(let j=0;j<4;j++)box(satin,[-.744,1.221,(j+.51)*.024*s],[.009,.019,.021])
  }
}

const gen2={extractor,graphics,bumper,signature,leaves,cooler,sync3}
export const superCrew2020=build=>p=>{
  const wheels=[]
  const animate=build({...p,gen2,part(name,system,offset){
    const label=name.replace('37-inch','35-inch').replace('FOX 3.1 dual live valve','FOX 3.0 Live Valve')
      .replace('active valve and black tip','silencer and outlet tip').replace('Digital gauges','Twin gauges')
    const group=p.part(label,system,offset)
    group.scale.set(...scale)
    if(system==='wheels')wheels.push(group)
    return group
  }})
  for(const group of wheels){
    const spindle=group.children[0],t=radius/raptor.tire
    const track=(spindle.position.x<0?73.9:73.6)*.0127
    spindle.position.y=radius/scale[1]
    spindle.position.z=Math.sign(spindle.position.z)*track/scale[2]
    spindle.scale.set(t/scale[0],t/scale[1],.315/.343)
  }
  return animate
}
