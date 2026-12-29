import {curve,mix,seq} from './bodyKit.js'

// Panoramic windshield, arched instrument hood and horizontal trim shelf.
// Follow the windshield's 48 mm fall toward the corners of the cowl.
export function modelXCockpit({cab,skin,box,panel,rod,leather,trim,metal,screen,accent,upholstery}){
  cab('Minimal dashboard and concealed air ducts',[-.48,.42,0])
  const across=seq(72,t=>2*t-1)
  const pad=(t,u,h=0)=>{
    const z=.811*u,edge=curve(.66,.81,Math.abs(z))
    const brow=1-curve(.12,.232,Math.abs(z-.386))
    const y=mix(1.016-.048*u*u,1.17+.088*brow-.071*edge,t)
    return [mix(-1.128,-.388-.043*edge,t),y+h,z]
  }
  const profile=[[0,0],[.3,0],[.86,0],[.986,0],[1,-.006],[1,-.018],[.95,-.021]]
  skin(trim,profile.map(([t,h])=>across.map(u=>pad(t,u,h))))
  skin(leather,[.128,.153].map(t=>across.map(u=>pad(t,.913*u,.001))))
  skin(leather,[.939,.943].map(t=>across.map(u=>pad(t,u,.001))))
  // Air outlet sits in the shadow of the soft upper pad. The folded lower
  // return meets the toe board, concealing the cooling assembly below.
  skin(leather,[across.map(u=>pad(.95,u,-.021)),across.map(u=>[-.43,1.047,.811*u])])
  const lower=[[-.43,1.089],[-.374,1.073],[-.411,.926],[-.614,.889],[-.82,.905],[-1.128,.886]]
  skin(trim,lower.map(([x,y])=>across.map(u=>[x,y,.811*u])))
  skin(trim,[across.map(u=>[-1.128,.886,.811*u]),across.map(u=>pad(0,u))])
  for(const s of [-1,1]){
    const edge=profile.map(([t,h])=>pad(t,s,h).slice(0,2))
    panel(trim,[...edge,...lower],(x,y)=>[x,y,s*.811])
  }
  box(upholstery,-.387,1.018,0,.059,.108,1.604,.019)
  box(metal,-.374,1.078,0,.037,.007,1.596,.003)
  box(trim,-.396,1.091,0,.068,.021,1.6,.01)
  box(trim,-.363,1.014,-.505,.013,.003,.477)
  // Recessed cluster, simplified lane markings, vehicle icon and status bar.
  box(leather,-.416,1.159,.386,.046,.139,.398,.027)
  box(screen,-.393,1.161,.386,.009,.116,.344,.004)
  const dash=(v,u)=>[-.387,1.161+v,.386+u]
  for(const s of [-1,1]){
    rod(metal,dash(-.043,s*.071),dash(.035,s*.018),.0016)
    for(let i=0;i<4;i++)box(metal,...dash(.032-i*.014,s*.133),.002,.002,.027-i*.003)
  }
  box(upholstery,...dash(0,0),.005,.045,.022,.002)
  box(leather,...dash(.004,0),.009,.024,.018,.004)
  box(metal,...dash(-.044,.127),.002,.005,.047)
  // Mirror under the black camera housing at the top of the windshield.
  rod(trim,[-.197,1.612,0],[-.128,1.487,0],.015)
  box(leather,-.128,1.486,0,.035,.075,.225,.016)
  box(metal,-.11,1.486,0,.006,.064,.211,.003)

  cab('Landscape touchscreen and centre console',[-.01,.57,0])
  rod(trim,[-.429,1.095,0],[-.298,1.131,0],.044)
  box(trim,-.298,1.131,0,.042,.255,.412,.012)
  box(screen,-.273,1.131,0,.008,.237,.387,.004)
  // The driving sequence draws its animated surface just ahead of the
  // static map used by the exploded view. Keep this trim behind X = -.264.
  for(let i=0;i<6;i++){
    box(trim,-.268,1.064+i*.031,.059,.001,.002,.222)
    box(trim,-.268,1.142,-.039+i*.04,.001,.18,.002)
    box(metal,-.268,1.033,.10-i*.04,.003,.005,.018,.001)
  }
  box(metal,-.268,1.141,-.064,.001,.181,.001)
  const route=[[.144,1.068],[.1,1.124],[.035,1.124],[-.017,1.203]]
  for(let i=1;i<route.length;i++){
    const at=([z,y])=>[-.2666,y,z]
    rod(accent,at(route[i-1]),at(route[i]),.002,6)
  }
  for(let i=0;i<3;i++)box(i===0?accent:metal,-.268,1.192-i*.024,-.121,.003,.006,.076-i*.009,.001)
  // Wireless charging pad, brushed console rim, cup holders and armrest.
  box(trim,-.08,.703,0,.768,.277,.252,.024)
  box(metal,-.079,.842,0,.72,.008,.25,.004)
  box(trim,-.079,.846,0,.713,.007,.24,.003)
  box(upholstery,.125,.883,0,.344,.095,.258,.034)
  for(const x of [-.241,-.11]){
    rod(metal,[x,.848,0],[x,.854,0],.057,24)
    rod(trim,[x,.853,0],[x,.855,0],.051,24)
  }
  panel(trim,[[-.443,.85],[-.302,.85],[-.398,.993],[-.448,.993]],(x,y,d)=>[x,y,d-.119],.238)
  for(const z of [-.113,0,.113])rod(metal,[-.302,.854,z],[-.398,.994,z],.003)
  box(metal,-.302,.855,0,.01,.012,.234,.004)

  cab('Steering wheel and control column',[-.22,.35,.60])
  const wheel=(u,v,d=0)=>[-.19-.28*v+d,1.106+v,.386+u]
  rod(trim,[-.462,1.031,.386],wheel(0,0),.045,16)
  skin(leather,seq(72,t=>{
    const a=2*Math.PI*t
    return seq(12,r=>{
      const b=2*Math.PI*r,radius=.171+.019*Math.cos(b)
      return wheel(radius*Math.cos(a),radius*Math.sin(a),.022*Math.sin(b))
    })
  }))
  const spoke=(m,path,d,w)=>panel(m,path,(u,v,x)=>wheel(u,v,d+x),w)
  // Metallic edge follows the U-shaped lower spoke and both thumb controls.
  const half=[[.014,-.171],[.032,-.158],[.06,-.025],[.153,-.025],[.166,-.016],[.162,.011],[.144,.031],[.07,.052],[.055,.044]]
  spoke(metal,[...half,...half.map(([u,v])=>[-u,v]).reverse()],-.019,.031)
  spoke(trim,[[.016,-.157],[.058,-.018],[.058,.034],[-.058,.034],[-.058,-.018],[-.016,-.157]],.009,.009)
  for(const s of [-1,1]){
    spoke(trim,[[.041,.044],[.078,.047],[.15,.03],[.163,-.006],[.144,-.019],[.052,-.019]].map(([u,v])=>[u*s,v]),.009,.014)
    rod(leather,wheel(.113*s,.011,.019),wheel(.113*s,.011,.028),.012,16)
    rod(metal,wheel(.113*s,.011,.027),wheel(.113*s,.011,.029),.008,16)
    for(const v of [.017,.005])rod(metal,wheel(.136*s,v,.023),wheel(.136*s,v,.025),.0022,8)
  }
  spoke(leather,[[-.066,.045],[-.054,.056],[.054,.056],[.066,.045],[.047,-.049],[.034,-.062],[-.034,-.062],[-.047,-.049]],-.028,.069)
  const letters=['0020 1012','0020 0002 0121 0222','200001212202','000222','02002022 0121']
  letters.forEach((g,i)=>g.split(' ').forEach(stroke=>{
    const points=stroke.match(/../g).map(([u,v])=>wheel((2-i)*.012+(1-u)*.003,.018-v*.003,.041))
    for(let j=1;j<points.length;j++)rod(metal,points[j-1],points[j],.00087,5)
  }))
}
