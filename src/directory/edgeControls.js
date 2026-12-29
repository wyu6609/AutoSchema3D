import {material,seq,mix} from '../cars/bodyKit.js'

const turn=2*Math.PI
const oval=(u,v,a,b=a,n=24)=>seq(n,t=>[u+a*Math.cos(t*turn),v+b*Math.sin(t*turn)]).slice(0,-1)
const round=(u,v,w,h,r)=>[[1,1],[-1,1],[-1,-1],[1,-1]].flatMap(([i,j],q)=>
  seq(3,t=>[u+i*(w/2-r)+r*Math.cos((q+t)*turn/4),v+j*(h/2-r)+r*Math.sin((q+t)*turn/4)]))

// SE cabin reference in docs/references/08-edge.md. Apart from the display
// diagonal these are estimates from the dashboard and driver photographs.
export function edgeControls({begin,box,rod,bead,skin,panel,black,seal,trim,floor,dash,h,leather,fabric,lcd,ink,W}){
  const silver=material('Silver Twilight',0x93969a,.65,.36)
  const blue=material('Gauge illumination',0x289bdb,.16,.24,0x085591)
  const glass=material('SYNC 4A touchscreen',0xb6d7eb,.11,.24,0x30455e)
  const sides=[-1,1],driver=.391
  const face=(x,y,z=0,tilt=0)=>(u,v,d=0)=>[dash+x-v*Math.sin(tilt)+d*Math.cos(tilt),y+v*Math.cos(tilt)+d*Math.sin(tilt),z+u]
  const layer=(at,k)=>(u,v,d=0)=>at(u,v,d+k)
  const tile=(mat,at,k,z,y,w,b,r=.003)=>panel(mat,round(z,y,w,b,r),layer(at,k))

  begin('Dashboard and climate controls',[-.44,1.03,0],'cab')
  const width=.807*W
  box(black,dash-.069,h-.185,0,.299,.291,width*1.97,.056)
  // Roll the crash pad forward towards the windshield, wrapping into the doors.
  const section=[[-.24,-.096],[-.22,-.022],[-.112,.007],[.008,.006],[.067,-.009],[.097,-.044],[.102,-.113],[.08,-.153],[-.24,-.153]]
  const pad=(x,v,z)=>[dash+x+.023*(z/width)**2,h+v-.031*(z/width)**4,z]
  skin(fabric,seq(32,t=>section.map(([x,v])=>pad(x,v,mix(-width,width,t)))))
  for(const s of sides)panel(fabric,section,(x,v)=>pad(x,v,s*width))
  const fascia=face(.114,h)
  panel(leather,round(-.424,-.244,.462,.155,.027),face(.081,h),.019)
  panel(silver,[[-.684,-.183],[-.252,-.164],[-.191,-.177],[-.15,-.209],[-.401,-.202]],fascia,-.031)
  box(seal,dash+.103,h-.23,-.405,.011,.014,.108,.005)
  for(const s of sides){
    const vent=face(.131,h)
    const end=[[.6,-.15],[.752,-.167],[.733,-.078],[.636,-.087],[.615,-.099]].map(([u,v])=>[s*u,v])
    panel(silver,end,vent,-.042)
    panel(seal,end.map(([u,v])=>[mix(u,.676*s,.09),mix(v,-.12,.13)]),layer(vent,.002))
    for(let j=0;j<4;j++)rod(black,vent(s*(.617+j*.006),-.141+j*.013,.005),vent(s*.73,-.149+j*.016,.005),.003)
    rod(silver,vent(.66*s,-.117,.009),vent(.69*s,-.117,.009),.002)
  }

  // Hood over the central analog speedometer and twin information displays.
  const gauge=face(.127,h-.065,driver,.14)
  const arch=[[-.19,-.006],[-.176,.052],[-.117,.082],[0,.102],[.117,.082],[.176,.052],[.19,-.006]]
  panel(black,[...arch,[.174,-.062],[.11,-.078],[-.11,-.078],[-.174,-.062]],gauge,-.146)
  skin(leather,[[0,-.156],[.008,-.051],[0,.031],[-.008,.032],[-.011,.003]].map(([y,d])=>arch.map(([u,v])=>gauge(u,v+y,d))))
  for(const s of sides){
    tile(lcd,gauge,.003,.106*s,-.007,.095,.058,.009)
    for(let i=0;i<3;i++)tile(i===0?blue:ink,gauge,.004,.106*s,.005-i*.011,.055-.009*i,.002,.0006)
  }
  rod(trim,gauge(0,0),gauge(0,0,.005),.059,36)
  rod(seal,gauge(0,0,.005),gauge(0,0,.007),.056,36)
  for(let i=0;i<=32;i++){
    const a=(i/32-.5)*4.5
    const mark=r=>gauge(r*Math.sin(a),r*Math.cos(a),.009)
    rod(ink,mark(i%4?.047:.042),mark(.051),i%4?.0007:.0012,5)
  }
  rod(blue,gauge(.004,.003,.011),gauge(.04,-.023,.011),.002)

  // SYNC 4A standing screen, flanking vertical air registers and media keys.
  const stack=face(.157,h-.115,0,.155)
  const wide=.3048*5/Math.hypot(5,8),tall=wide*8/5
  panel(black,[[-.103,.145],[-.164,.119],[-.165,-.012],[-.107,-.229],[.107,-.229],[.165,-.012],[.164,.119],[.103,.145]],stack,-.139)
  panel(seal,round(0,0,.194,.284,.012),stack,.011)
  tile(glass,stack,.012,0,0,wide,tall,.002)
  tile(lcd,stack,.013,0,.069,wide-.001,.074)
  tile(ink,stack,.014,.036,.081,.05,.004,.001)
  tile(blue,stack,.014,.043,.068,.036,.003,.001)
  tile(ink,stack,.014,-.053,.064,.026,.026)
  for(const z of [-.057,0,.057]){
    tile(ink,stack,.013,z,-.031,.047,.053)
    tile(blue,stack,.014,z,-.025,.022,.004,.001)
    panel(lcd,oval(z,-.1,.005),layer(stack,.014))
  }
  tile(ink,stack,.013,0,-.075,.151,.002,.0006)
  for(const s of sides){
    const vent=[[.112,.133],[.151,.12],[.164,.012],[.159,-.015],[.115,-.034]].map(([u,v])=>[u*s,v])
    panel(silver,vent,stack,.006)
    panel(seal,vent.map(([u,v])=>[mix(u,.135*s,.18),mix(v,.05,.09)]),layer(stack,.007))
    for(const z of [.122,.132,.142])rod(black,stack(z*s,.111,.01),stack((z+.005)*s,-.013,.01),.003)
    rod(silver,stack(.132*s,.046,.014),stack(.132*s,.072,.014),.0035)
    const knob=d=>stack(.05*s,-.166,d)
    rod(trim,knob(0),knob(.019),.018,20)
    rod(black,knob(.019),knob(.022),.014,20)
  }
  for(const y of [-.159,-.176])for(const z of [-.02,0,.02])panel(seal,round(z,y,.019,.014,.002),stack,.008)
  tile(seal,stack,.003,0,-.202,.094,.012)
  const start=face(.139,h-.185,.153)
  rod(trim,start(0,0,-.06),start(0,0),.018,18)
  rod(black,start(0,0),start(0,0,.003),.015,18)

  begin('Steering wheel and tilt column',[-.28,1.14,.62],'cab')
  const wheel=face(.332,h-.133,driver,.31)
  rod(black,[dash+.04,h-.221,driver],wheel(0,0,-.029),.041,18)
  rod(seal,wheel(0,0,-.131),wheel(0,0,-.036),.059,18)
  skin(leather,seq(64,t=>seq(12,f=>{
    const r=.17+.017*Math.cos(turn*f)
    return wheel(r*Math.cos(turn*t),r*Math.sin(turn*t),.02*Math.sin(turn*f))
  })))
  // Paired switch pods and the open lower spoke surround.
  for(const s of sides){
    rod(seal,wheel(.035*s,0,-.102),wheel(.143*s,.022,-.081),.009)
    rod(black,wheel(.119*s,.018,-.086),wheel(.156*s,.024,-.08),.014)
    const side=points=>points.map(([u,v])=>[u*s,v])
    panel(leather,side([[.044,.039],[.092,.038],[.161,.014],[.168,-.013],[.107,-.018],[.078,-.068],[.045,-.079]]),layer(wheel,-.024),.036)
    panel(black,side([[.091,.027],[.127,.012],[.133,-.004],[.08,-.007]]),layer(wheel,.0125),.005)
    for(const y of [-.026,-.044])tile(seal,wheel,.013,(.09+y*.4)*s,y,.025,.016)
    for(const y of [.008,-.026,-.044])tile(silver,wheel,.018,(y>0?.104:.09+y*.4)*s,y,.009,.002,.0005)
    const spoke=side([[.054,-.044],[.084,-.044],[.026,-.169],[.013,-.161]])
    panel(black,spoke,layer(wheel,-.016),.026)
    bead(silver,[wheel(.075*s,-.053,.012),wheel(.024*s,-.158,.012),wheel(0,-.158,.012)],.0025)
  }
  const boss=[[-.077,.024],[-.064,.047],[-.032,.055],[.032,.055],[.064,.047],[.077,.024],[.053,-.061],[.035,-.091],[-.035,-.091],[-.053,-.061]]
  panel(leather,boss,layer(wheel,-.047),.063)
  skin(leather,[[1,.016],[.92,.027],[.74,.033]].map(([scale,d])=>[...boss,boss[0]].map(([u,v])=>wheel(u*scale,v*scale,d))))
  panel(leather,boss.map(([u,v])=>[u*.74,v*.74]),layer(wheel,.033))
  panel(trim,oval(0,.013,.03,.012),layer(wheel,.034))
  panel(lcd,oval(0,.013,.027,.01),layer(wheel,.035))

  begin('Console and selector',[0,.69,.066],'cab')
  const top=floor+.323,deck=(x,z,d=0)=>[dash+x,top+d,z]
  box(black,dash+.49,floor+.135,0,.823,.263,.25,.031)
  box(seal,dash+.173,top-.018,0,.185,.042,.221,.011)
  box(black,dash+.086,(h+top)/2-.148,0,.064,h-top-.261,.212,.016)
  for(const s of sides){
    const side=[[.055,top-.065],[.056,h-.307],[.179,h-.307],[.195,h-.381],[.247,top+.007],[.867,top+.008],[.867,top-.079]]
    panel(black,side,(x,y,d)=>[dash+x,y,s*(.099+d)],.025)
    skin(silver,[.101,.122].map(z=>side.slice(1,6).map(([x,y])=>[dash+x,y+.002,z*s])))
  }
  // Recessed twin cup wells to the passenger side of the rotary shifter.
  const cups=[.339,.47]
  panel(fabric,round(.411,0,.334,.224,.017),deck,-.069,cups.map(x=>oval(x,-.053,.047)))
  for(const x of cups){
    rod(seal,deck(x,-.053,-.067),deck(x,-.053,-.06),.047,24)
    skin(seal,[.001,-.06].map(d=>seq(24,t=>deck(x+.046*Math.sin(t*turn),-.053+.046*Math.cos(t*turn),d))))
    for(const s of sides)box(black,dash+x,top-.021,-.053+s*.043,.025,.029,.011,.004)
  }
  const dial=d=>deck(.33,.052,d)
  panel(trim,round(.373,.052,.194,.09,.012),deck,.003)
  panel(seal,round(.373,.052,.188,.084,.011),layer(deck,.004))
  rod(black,dial(.004),dial(.01),.039,32)
  rod(trim,dial(.01),dial(.041),.035,36)
  for(let i=0;i<32;i++){
    const x=.33+.035*Math.sin(i*turn/32),z=.052+.035*Math.cos(i*turn/32)
    rod(silver,deck(x,z,.014),deck(x,z,.032),.001,5)
  }
  rod(silver,dial(.041),dial(.047),.031,32)
  rod(seal,dial(.047),dial(.05),.026,32)
  for(let i=-2;i<=2;i++)rod(i===2?blue:ink,deck(.315+i*i*.002,.052+i*.007,.05),deck(.315+i*i*.002,.052+i*.007,.051),.0018)
  box(black,dash+.438,top+.012,.052,.041,.021,.064,.005)
  box(silver,dash+.454,top+.022,.052,.008,.004,.058,.002)
  box(black,dash+.729,top-.012,0,.312,.105,.228,.029)
  box(leather,dash+.724,top+.066,0,.335,.078,.237,.033)
  box(seal,dash+.894,top-.056,0,.028,.094,.188,.012)
  for(const s of sides)for(let j=0;j<5;j++)box(black,dash+.909,top-.083+.014*j,s*.044,.009,.005,.072)
}
