import {material,seq,mix} from '../cars/bodyKit.js'

const turn=2*Math.PI
const sides=[-1,1]
const oval=(x,y,a,b=a)=>seq(24,t=>[x+a*Math.cos(turn*t),y+b*Math.sin(turn*t)]).slice(0,-1)
const rect=(x,y,w,h,r=.004)=>[[1,1],[-1,1],[-1,-1],[1,-1]].flatMap(([i,j],q)=>
  seq(3,t=>[x+i*(w/2-r)+r*Math.cos((q+t)*turn/4),y+j*(h/2-r)+r*Math.sin((q+t)*turn/4)]))
const layer=(face,z)=>(u,v,d=0)=>face(u,v,z+d)

// Base RWD 100A. Cabin hard points estimated from the dealer interior views
// linked in docs/references/09-explorer.md. Driver is on the +Z side.
export function explorerControls({begin,skin,panel,box,rod,bead,black,seal,trim,floor,dash,h,leather,fabric,lcd,ink,W}){
  const silver=material('Satin console trim',0xb1b3b5,.55,.35)
  const blue=material('SYNC menu strip',0x132c80,.12,.32,0x061344)
  const screen=material('SYNC 3 touchscreen',0xd3dfeb,.14,.19,0x354757)
  const red=material('Hazard switch',0x9f171b,.06,.38)
  const driver=.391
  const face=(x,y,z=0,tilt=0)=>(u,v,d=0)=>[dash+x-v*Math.sin(tilt)+d*Math.cos(tilt),y+v*Math.cos(tilt)+d*Math.sin(tilt),z+u]
  const tile=(m,at,d,u,v,w,b,r=.003)=>panel(m,rect(u,v,w,b,r),layer(at,d))

  begin('Dashboard and climate controls',[-.44,1.03,0],'cab')
  const span=.799*W
  const profile=[[-.222,-.155],[-.218,-.026],[-.142,.003],[-.054,.015],[.055,.012],
    [.087,-.006],[.096,-.033],[.092,-.083],[.068,-.114],[.064,-.153]]
  const pad=(u,v,z)=>[dash+u+.018*(z/span)**2,h+v-.025*(z/span)**4,z]
  skin(fabric,seq(32,t=>profile.map(([u,v])=>pad(u,v,span*(2*t-1)))))
  for(const s of sides)panel(fabric,profile,(u,v)=>pad(u,v,span*s))
  box(black,dash-.061,h-.228,0,.274,.231,span*1.98,.046)
  const lower=face(.095,h)
  panel(leather,[[-.719,-.194],[-.658,-.18],[-.25,-.182],[-.202,-.203],[-.167,-.325],[-.681,-.325]],lower,-.048)
  tile(seal,lower,.002,-.32,-.229,.102,.027,.009)
  tile(silver,lower,.003,-.313,-.237,.074,.004,.001)
  const band=[[-.735,-.121],[-.686,-.14],[-.236,-.143],[-.178,-.16],[-.135,-.202]]
  for(const s of sides){
    const strip=band.map(([z,y])=>lower(z*s,y,.003))
    bead(silver,strip,.005,8)
    skin(black,[strip,strip.map(([x,y,z])=>[x-.025,y+.036,z])])
    // Shallow horizontal outboard vents and the longer central pair.
    for(const center of [false,true]){
      const vent=face(center?.149:.124,h-(center?.063:.075),s*(center?.169:.704))
      const rim=[[-.075,.045],[.041,.04],[.07,.033],[.077,.017],[.072,-.013],
        [.055,-.029],[.027,-.038],[-.075,-.041]].map(([u,v])=>[s*u,v])
      panel(fabric,rim,vent,-.077)
      panel(seal,rim.map(([u,v])=>[u*.93,v*.79]),layer(vent,.001))
      for(let j=0;j<4;j++)rod(black,vent(-.06*s,.019-.012*j,.006),vent(.06*s,.017-.012*j,.006),.0021)
      for(const z of [-.036,0,.036])rod(black,vent(z,-.026,.004),vent(z,.025,.004),.0016)
      rod(trim,vent(-.012,.005,.009),vent(.016,.005,.009),.003)
    }
  }
  // Swept cluster hood, two analog dials and the central information panel.
  const g=face(.118,h-.076,driver,.14)
  const arch=[[-.17,.005],[-.15,.068],[-.082,.102],[0,.11],[.084,.102],[.157,.067],[.187,.002]]
  panel(black,[...arch,[.16,-.069],[-.151,-.069]],g,-.13)
  skin(leather,[[-.007,-.158],[.009,-.034],[.006,.031],[-.003,.033],[-.008,.004]].map(([y,d])=>arch.map(([u,v])=>g(u,v+y,d))))
  tile(lcd,g,.003,0,.01,.073,.077)
  tile(blue,g,.004,0,.022,.066,.025)
  for(let i=0;i<4;i++)tile(ink,g,.005,.015*i-.022,-.017,.008,.004,.001)
  for(const s of sides){
    const dial=layer(g,.004),z=.093*s
    rod(silver,g(z,0),dial(z,0),.052,32)
    rod(seal,dial(z,0),dial(z,0,.002),.049,32)
    for(let i=0;i<=24;i++){
      const a=(i/24-.5)*4.57
      const p=r=>dial(z+Math.sin(a)*r,Math.cos(a)*r,.004)
      rod(i>21&&s>0?red:ink,p(i%3?.042:.038),p(.046),.0009,5)
    }
    rod(ink,dial(z,0,.005),dial(z+.034,s>0?-.006:-.022,.005),.0017)
    rod(black,dial(z,0,.005),dial(z,0,.008),.0065)
  }
  // Landscape display. Use the 8-inch diagonal with the photographed 5:3
  // aspect, above the recessed shelf and separate silver HVAC panel.
  const tablet=face(.169,h-.049,0,.118)
  const width=.2032*5/Math.hypot(5,3),height=width*3/5
  panel(black,rect(0,0,.214,.145,.009),tablet,-.052)
  tile(screen,tablet,.001,0,0,width,height)
  tile(blue,tablet,.002,-.011,-.042,.148,.017)
  tile(lcd,tablet,.002,0,.013,.033,.005,.001)
  for(let i=-2;i<=2;i++){
    const u=.034*i
    tile(lcd,tablet,.002,u,-.023,.014,.002,.0006)
    tile(i===2?blue:ink,tablet,.003,u,-.042,.008,.005,.001)
  }
  const stack=face(.188,h-.254,0,.19)
  const outline=[[-.145,.073],[-.118,.081],[.118,.081],[.145,.073],[.15,.035],
    [.131,-.058],[.119,-.069],[-.119,-.069],[-.131,-.058],[-.15,.035]]
  panel(black,outline,stack,-.142)
  panel(silver,outline.map(([u,v])=>[u*.976,v*.936]),stack,.006)
  box(seal,dash+.115,h-.172,0,.109,.014,.182,.006)
  panel(seal,[[-.134,.001],[.134,.001],[.12,-.055],[-.12,-.055]],layer(stack,.008))
  for(const s of sides){
    const knob=d=>stack(.099*s,.037,d)
    rod(trim,knob(.006),knob(.022),.02,22)
    rod(black,knob(.022),knob(.025),.015,22)
    tile(lcd,stack,.009,s*.094,-.012,.027,.012)
    tile(ink,stack,.01,s*.094,-.012,.012,.003,.001)
  }
  tile(seal,stack,.007,0,.037,.097,.017)
  panel(red,[[-.005,.033],[0,.042],[.005,.033]],layer(stack,.008))
  for(let i=-2;i<=2;i++){
    for(const y of [-.044,-.012])tile(black,stack,.009,.028*i,y,.026,.012)
    tile(silver,stack,.011,.039*i,-.028,.037,.012)
  }

  begin('Steering wheel and tilt column',[-.28,1.14,.62],'cab')
  const wheel=face(.327,h-.157,driver,.28)
  rod(black,[dash+.051,h-.235,driver],wheel(0,0,-.036),.039,16)
  rod(seal,wheel(0,0,-.122),wheel(0,0,-.029),.054,16)
  skin(leather,seq(56,t=>seq(12,f=>{
    const r=.173+.0165*Math.cos(turn*f)
    return wheel(r*Math.cos(turn*t),r*Math.sin(turn*t),.019*Math.sin(turn*f))
  })))
  for(const s of sides){
    rod(seal,wheel(.033*s,.015,-.108),wheel(.14*s,.041,-.081),.011)
    rod(black,wheel(.115*s,.036,-.087),wheel(.15*s,.044,-.078),.014)
    const side=poly=>poly.map(([u,v])=>[s*u,v])
    const spoke=side([[.067,.043],[.144,.027],[.168,.009],[.165,-.035],
      [.089,-.063],[.065,-.092],[.047,-.17],[.032,-.163],[.046,-.078]])
    panel(leather,spoke,layer(wheel,-.027),.037)
    bead(silver,[[.065,-.072],[.055,-.089],[.041,-.155],[0,-.155]].map(([u,v])=>wheel(s*u,v,.01)),.0028)
    tile(seal,wheel,.011,s*.112,-.003,.057,.052,.012)
    tile(silver,wheel,.012,s*.112,-.011,.052,.003,.001)
    for(let i=-1;i<=1;i++){
      tile(black,wheel,.013,.112*s+i*.016,.006,.014,.024)
      tile(ink,wheel,.014,.112*s+i*.016,.006,.006,.002,.0005)
      tile(silver,wheel,.014,.112*s+i*.016,-.019,.005,.002,.0005)
    }
  }
  const boss=[[-.086,.035],[-.075,.052],[0,.061],[.075,.052],[.086,.035],[.073,-.049],
    [.043,-.087],[-.043,-.087],[-.073,-.049]]
  panel(black,boss,layer(wheel,-.046),.059)
  skin(leather,[[1,.013],[.92,.03],[.72,.036]].map(([scale,d])=>[...boss,boss[0]].map(([u,v])=>wheel(u*scale,v*scale,d))))
  panel(leather,boss.map(([u,v])=>[u*.72,v*.72]),layer(wheel,.036))
  panel(trim,oval(0,.008,.03,.012),layer(wheel,.037))
  panel(lcd,oval(0,.008,.027,.01),layer(wheel,.038))

  begin('Console and selector',[0,.69,.066],'cab')
  const top=floor+.344,deck=(x,z,d=0)=>[dash+x,top+d,z]
  box(black,dash+.508,floor+.154,0,.813,.28,.252,.031)
  box(black,dash+.191,(top+h-.3)/2,0,.1,h-.3-top,.229,.02)
  box(fabric,dash+.262,top-.025,0,.279,.062,.22,.012)
  for(const s of sides){
    const side=[[.125,top-.083],[.129,h-.298],[.197,h-.298],[.227,top+.042],
      [.354,top+.009],[.628,top+.009],[.66,top-.071]]
    panel(black,side,(x,y,d)=>[dash+x,y,s*(.109+d)],.023)
    skin(silver,[.113,.128].map(z=>side.slice(1,-1).map(([x,y])=>[dash+x,y+.003,s*z])))
  }
  box(silver,dash+.293,top+.008,0,.159,.005,.205)
  box(trim,dash+.344,top+.013,0,.012,.007,.062,.003)
  // Through-openings in the top plate and recessed grip tabs in both cups.
  const cups=[.432,.544]
  panel(silver,rect(.496,0,.265,.228,.016),deck,-.058,cups.map(x=>oval(x,-.054,.045)))
  for(const x of cups){
    rod(seal,deck(x,-.054,-.054),deck(x,-.054,-.044),.045,24)
    skin(seal,[.0005,-.048].map(d=>seq(24,t=>deck(x+.044*Math.cos(turn*t),-.054+.044*Math.sin(turn*t),d))))
    for(const s of sides)box(black,dash+x,top-.02,-.054+s*.04,.023,.027,.012,.004)
  }
  const knob=d=>deck(.429,.054,d)
  panel(black,rect(.464,.054,.17,.084,.019),deck,.002)
  rod(silver,knob(.002),knob(.015),.039,30)
  rod(trim,knob(.015),knob(.056),.034,32)
  rod(silver,knob(.056),knob(.059),.031,32)
  rod(seal,knob(.059),knob(.062),.026,32)
  for(let j=0;j<32;j++){
    const x=.429+.034*Math.cos(j*turn/32),z=.054+.034*Math.sin(j*turn/32)
    rod(silver,deck(x,z,.019),deck(x,z,.049),.001,5)
  }
  for(let j=-2;j<=2;j++){
    const x=.414+.002*j*j,z=.054+.007*j
    rod(j===2?blue:ink,deck(x,z,.062),deck(x,z,.063),.0018,6)
  }
  for(const x of [.502,.534])box(black,dash+x,top+.006,.054,.03,.013,.067,.004)
  box(trim,dash+.511,top+.014,.054,.008,.004,.064)
  for(const s of sides)for(const x of [.57,.596])box(black,dash+x,top+.004,.054+.019*s,.024,.009,.035,.004)
  box(black,dash+.768,top-.022,0,.298,.127,.248,.022)
  box(leather,dash+.753,top+.067,0,.32,.089,.256,.031)
  box(seal,dash+.914,top-.029,0,.029,.087,.181,.01)
  for(const s of sides)for(let j=0;j<4;j++)box(black,dash+.93,top-.052+.015*j,.043*s,.01,.004,.072)
}
