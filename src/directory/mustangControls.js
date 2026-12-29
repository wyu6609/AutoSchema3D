import {material,mix,seq} from '../cars/bodyKit.js'

const tau=Math.PI*2
const sides=[-1,1]
const loop=p=>[...p,p[0]]
const rect=(u,v,w,h,r=.003)=>[[1,1],[-1,1],[-1,-1],[1,-1]].flatMap(([a,b],i)=>
  seq(3,t=>[u+a*(w/2-r)+r*Math.cos((i+t)*tau/4),v+b*(h/2-r)+r*Math.sin((i+t)*tau/4)]))
const lift=(map,h)=>(x,y,d=0)=>map(x,y,h+d)

// 300A cloth cabin. The manual gets a floor shifter and an electric
// parking brake switch, without the optional Performance Pack hand lever.
export function mustangControls({begin,skin,panel,box,rod,bead,black,seal,trim:alloy,
  floor,dash,h,leather,fabric,lcd,ink,W}){
  const trim=material('Molded console trim',0x272931,.13,.48)
  const gun=material('Tarnished dash trim',0x505460,.48,.36)
  const red=material('Starter button',0xb22216,.32,.25,0x490803)
  const blue=material('SYNC graphics',0x3980c3,.14,.16,0x113375)
  const driver=.3935, span=.8*W
  // U points to the driver's left. The center touchscreen and the vents
  // face inwards, the binnacle remains square to the driver's shoulders.
  const face=(x,y,z,pitch=0,yaw=0)=>(u,v,d=0)=>{
    const a=d*Math.cos(pitch)-v*Math.sin(pitch)
    return [dash+x+a*Math.cos(yaw)-u*Math.sin(yaw),
      h+y+v*Math.cos(pitch)+d*Math.sin(pitch),z+u*Math.cos(yaw)+a*Math.sin(yaw)]
  }
  const tile=(m,at,d,u,v,w,b,r=.002)=>panel(m,rect(u,v,w,b,r),lift(at,d))
  const disk=(m,at,x,y,d,l,r,n=20)=>rod(m,at(x,y,d),at(x,y,d+l),r,n)

  begin('Dashboard and climate controls',[-.44,1.03,0],'cab')
  const pad=[[-.178,-.249],[-.173,-.06],[-.141,-.044],[-.044,-.031],[.032,-.032],
    [.067,-.043],[.086,-.061],[.092,-.083],[.081,-.107],[.074,-.14],[.068,-.161],
    [.082,-.178],[.091,-.207],[.059,-.292],[-.111,-.305]]
  const shoulder=(x,y,z)=>[dash+x+.032*(z/span)**4,h+y-.045*(z/span)**6,z]
  skin(fabric,seq(28,t=>loop(pad).map(([x,y])=>shoulder(x,y,span*(t*2-1)))))
  for(const s of sides)panel(fabric,pad,(x,y)=>shoulder(x,y,s*span))
  const fascia=face(.106,-.162,0)
  const glove=[[-.681,-.048],[-.64,-.039],[-.216,-.039],[-.19,-.051],[-.188,-.139],[-.686,-.146]]
  panel(black,glove,fascia,-.059)
  panel(leather,glove.map(([u,v])=>[mix(u,-.47,.014),mix(v,-.084,.055)]),fascia,.004)
  tile(seal,fascia,.005,-.341,-.069,.114,.022,.007)
  tile(gun,fascia,.006,-.34,-.076,.094,.005)
  panel(gun,[[-.654,.047],[-.57,.071],[-.159,.088],[-.148,.022],[-.608,.016]],fascia,-.05)
  tile(black,fascia,.002,-.428,.044,.277,.032,.006)
  tile(alloy,fascia,.003,-.43,.04,.244,.003,.001)

  // A 12.4-inch cluster and separate 13.2-inch center display. Keep the
  // two bezels apart, including the small return at the right of the cluster.
  const gauge=face(.119,-.017,driver,.086)
  const screen=face(.14,-.013,.01,.094,.151)
  for(const [at,w,b] of [[gauge,.293,.115],[screen,.3,.15]]){
    panel(seal,rect(0,0,w+.025,b+.024,.009),at,-.053)
    tile(black,at,.001,0,0,w+.021,b+.02,.007)
    tile(lcd,at,.002,0,0,w,b,.004)
  }
  for(const s of sides){
    const a=(q,r)=>[s*(.076+r*Math.cos(q)),r*Math.sin(q)-.005]
    const arc=(m,l,r,t)=>skin(m,[l,r].map(k=>seq(22,i=>gauge(...a(mix(-.84,t,i),k),.003))))
    arc(gun,.044,.047,3.3)
    arc(s===1 ? red:blue,.043,.047,s===1 ? .034:1.354)
    for(let i=0;i<13;i++){
      const q=mix(-.84,3.3,i/12)
      rod(ink,gauge(...a(q,i%3 ? .039:.035),.004),gauge(...a(q,.042),.004),.0007,4)
    }
    rod(ink,gauge(.076*s,-.005,.004),gauge(...a(s>0 ? 2.96:3.29,.035),.004),.0012,5)
    disk(black,gauge,.076*s,-.005,.005,.002,.004,12)
    tile(blue,gauge,.004,.011*s,-.016,.013,.003,.0006)
  }
  tile(ink,gauge,.004,0,.006,.018,.004,.001)
  tile(blue,screen,.003,0,-.059,.298,.029)
  tile(seal,screen,.003,.016,.012,.002,.106,.0007)
  for(let i=0;i<7;i++){
    const u=.04*(i-3)
    tile(ink,screen,.004,u,-.059,.011,.006,.001)
    tile(i<3 ? blue:gun,screen,.003,u,.066,.019,.003,.001)
  }
  for(let i=0;i<3;i++){
    const v=.041-.033*i
    tile(blue,screen,.004,.04,v,.018,.017)
    tile(ink,screen,.004,.091,v,.069-.009*i,.003,.001)
    tile(gun,screen,.004,.085,v-.008,.056,.003,.001)
  }
  disk(blue,screen,-.064,.011,.003,.001,.037,24)
  disk(lcd,screen,-.064,.011,.004,.001,.034,24)
  tile(ink,screen,.006,-.064,.012,.033,.006)
  for(const s of sides)for(const center of [true,false]){
    const vent=face(center ? .156:.141,center ? -.158:-.131,center ? .014+s*.077:s*(span-.088),
      .07,center ? .15:-s*.22)
    const ring=[[-.065,.024],[-.051,.035],[.059,.035],[.067,.023],[.067,-.018],
      [.054,-.034],[-.043,-.034],[-.067,-.008]].map(([u,v])=>[s*u,v])
    panel(trim,ring,vent,-.068)
    skin(gun,[[1,0],[1,.005],[.91,.008],[.85,.003]].map(([r,d])=>
      loop(ring).map(([u,v])=>vent(u*r,v*r,d))))
    tile(seal,vent,.001,.004*s,.004,.103,.043,.009)
    for(const y of [-.012,.002,.016])rod(black,vent(-.046,y,.006),vent(.05,y,.006),.0021,5)
    rod(alloy,vent(-.017,.002,.008),vent(.018,.002,.008),.003,6)
  }
  const switches=face(.177,-.233,.014,.167,.115)
  panel(black,rect(0,0,.269,.059,.018),switches,-.104)
  for(const s of sides){
    disk(alloy,switches,.111*s,0,0,.013,.020)
    disk(s>0 ? red:seal,switches,.111*s,0,.013,.002,.017)
    tile(ink,switches,.016,.111*s,0,.017,.003,.001)
  }
  for(let i=-2;i<=2;i++){
    tile(trim,switches,.002,i*.033,.002,.03,.028)
    tile(alloy,switches,.003,i*.033,-.01,.024,.004,.001)
    if(i)tile(ink,switches,.003,i*.033,.005,.006,.003,.001)
    else panel(red,[[-.006,0],[.006,0],[0,.011]],lift(switches,.004))
  }

  // Short storage recess and USB stack between the switches and shifter.
  const tray=face(.122,-.357,.005,.123)
  panel(seal,rect(0,0,.245,.211,.019),tray,-.083)
  for(const s of sides){
    skin(trim,[[.056,-.264],[.155,-.264],[.229,-.443],[.058,-.443]].map(([x,y])=>
      [.104,.128].map(z=>[dash+x,h+y,z*s])))
    panel(trim,[[.054,-.253],[.16,-.253],[.226,-.427],[.223,-.451],[.054,-.451]],
      (x,y)=>[dash+x,h+y,.128*s])
  }
  box(seal,dash+.193,floor+.252,0,.1,.013,.211,.006)
  disk(trim,tray,.071,.012,.002,.012,.018)
  for(const y of [.004,.024]){
    tile(gun,tray,.003,-.052,y,.026,.014,.004)
    tile(black,tray,.004,-.052,y,.021,.008)
  }

  begin('Steering wheel and tilt column',[-.28,1.14,.62],'cab')
  const wheel=face(.29,-.144,driver,.26)
  rod(seal,[dash+.03,h-.214,driver],wheel(0,0,-.027),.042,16)
  rod(black,wheel(0,0,-.133),wheel(0,0,-.046),.054,20)
  // The bottom rim is a straight run with radiused shoulders. The
  // spoke opening is cut through so the column is visible behind it.
  const rim=(a,v)=>{
    const x=Math.cos(a),y=Math.sin(a)
    const r=.17+.018*Math.cos(v)
    const k=Math.min(1,Math.max(0,(-y-.79)/.12))
    return wheel(x*r,mix(y*r,-.145-.018*Math.cos(v),k),.019*Math.sin(v))
  }
  skin(leather,seq(64,t=>seq(12,q=>rim(t*tau,q*tau))))
  const bottom=[[-.081,-.052],[-.053,-.151],[.053,-.151],[.081,-.052]]
  const space=[[-.05,-.079],[-.034,-.127],[.034,-.127],[.05,-.079]]
  panel(black,bottom,lift(wheel,-.015),.027,[space])
  bead(alloy,space.map(([u,v])=>wheel(u,v,.013)),.004,8)
  for(const s of sides){
    rod(trim,wheel(.037*s,.014,-.127),wheel(.153*s,.047,-.104),.011,8)
    rod(black,wheel(.112*s,.037,-.108),wheel(.167*s,.049,-.102),.014,10)
    panel(leather,[[.044,.041],[.171,.034],[.162,-.037],[.065,-.049]]
      .map(([u,v])=>[u*s,v]),lift(wheel,-.023),.044)
    tile(alloy,wheel,.022,.113*s,0,.076,.06,.012)
    tile(seal,wheel,.023,.111*s,0,.066,.052,.008)
    for(const u of [-1,0,1])for(const v of [-1,1]){
      tile(trim,wheel,.024,.111*s+.02*u,.011*v,.018,.019)
      tile(ink,wheel,.025,.111*s+.02*u,.011*v,.007,.002,.001)
    }
  }
  const hub=[[-.082,.016],[-.066,.049],[-.046,.059],[.046,.059],[.066,.049],[.082,.016],
    [.074,-.034],[.041,-.078],[-.041,-.078],[-.074,-.034]]
  panel(leather,hub,lift(wheel,-.037),.065)
  const mark=[[34,5],[26,11],[20,10],[13,13],[1,8],[-12,10],[-23,9],[-34,13],[-29,8],
    [-17,6],[-20,0],[-31,-7],[-28,-9],[-12,-3],[-6,-13],[-3,-11],[-6,-1],[11,-1],
    [25,-11],[28,-10],[18,0],[29,-1],[33,-6],[31,2],[16,4],[22,7],[33,3]]
  panel(alloy,mark,(u,v,d)=>wheel(.001*u,.001*v,d+.029),.002)

  begin('Clutch, brake and accelerator pedals',[-.46,.18,.52],'cab')
  const rail=dash-.096
  rod(black,[rail,floor+.324,.235],[rail,floor+.324,.549],.014,10)
  for(const [z,w,b,dx] of [[.506,.073,.059,.012],[.398,.075,.059,.019],[.284,.048,.107,0]]){
    const y=floor+.11+(w>.06 ? .013:0)
    const pedal=face(.002+dx,y-h,z,.43)
    rod(black,[rail,floor+.32,z],pedal(0,0,-.01),.011,8)
    panel(seal,rect(0,0,w,b,.009),pedal,-.018)
    for(let j=-2;j<=2;j++)tile(trim,pedal,.001,0,j*b*.156,w*.78,.004,.001)
  }

  begin('Console and selector',[0,.69,.066],'cab')
  const top=floor+.25
  const work=(x,z,d=0)=>[dash+x,top+d,z]
  const stick=.325,axis=.022
  const plate=rect(.482,0,.705,.264,.038)
  const surround=rect(stick,axis,.158,.154,.032)
  const cups=[...seq(20,t=>[.477-.045*Math.cos((t-.5)*5.07),-.04+.045*Math.sin((t-.5)*5.07)]),
    ...seq(20,t=>[.592+.045*Math.cos((t-.5)*5.07),-.04-.045*Math.sin((t-.5)*5.07)])]
  box(seal,dash+.475,top-.171,0,.73,.153,.25,.034)
  skin(leather,[[-.112,.955],[-.018,1],[0,1]].map(([d,r])=>loop(plate).map(([x,z])=>work(x,z*r,d))))
  panel(trim,plate,work,0,[surround,cups])
  for(const cut of [surround,cups]){
    const pivot=cut===cups ? .535:stick, z0=cut===cups ? -.04:axis
    skin(seal,[[1,0],[.952,-.007],[.888,-.097]].map(([r,d])=>
      loop(cut).map(([x,z])=>work(mix(pivot,x,r),mix(z0,z,r),d))))
    bead(cut===cups ? alloy:gun,loop(cut).map(([x,z])=>work(x,z,.001)),.0027,5)
  }
  // Pleats gather around the shaft above a recessed square bezel.
  const boot=(t,q)=>{
    const a=q*tau,fold=(.005*Math.sin(5*a+t)+.003*Math.sin(8*a))*Math.sin(t*Math.PI)
    const r=mix(.078,.021,t)+fold-.014*Math.sin(Math.PI*t)
    return work(stick+.017*t+r*Math.cos(a),axis+r*Math.sin(a),-.016+.087*t)
  }
  skin(leather,seq(10,t=>seq(32,q=>boot(t,q))))
  for(const k of [.18,.67])bead(gun,seq(8,t=>boot(t,k)),.0015,5)
  const gear=d=>work(stick+.017,axis,d)
  for(const [m,a,b,r] of [[alloy,.063,.075,.025],[black,.075,.107,.015],
    [alloy,.101,.111,.023],[gun,.111,.129,.018]]){
    rod(m,gear(a),gear(b),r,20)
  }
  const knob=(u,v,d)=>work(stick+.017+u,axis+v,d)
  const cap=(r,d)=>seq(24,t=>knob(r*Math.cos(tau*t),r*Math.sin(tau*t),d))
  skin(leather,[cap(.019,.122),cap(.032,.134),cap(.036,.152),cap(.033,.165),cap(.024,.176)])
  skin(alloy,[cap(.024,.176),cap(.021,.178),cap(.001,.18)])
  // Reverse at the far left, forward of the neutral run.
  rod(black,knob(0,.015,.181),knob(0,-.012,.181),.0009,5)
  for(const z of [-.012,-.003,.006,.015])rod(black,knob(-.009,z,.181),knob(z>.012 ? 0:.009,z,.181),.0009,5)
  box(seal,dash+.465,top+.004,.062,.055,.011,.056,.004)
  box(gun,dash+.477,top+.009,.062,.026,.009,.047,.004)
  box(leather,dash+.749,top+.014,0,.213,.086,.247,.037)
}
