import {material,mix,seq} from '../cars/bodyKit.js'

// The two model years reverse the red/black panel layout and use different belt colours.
export function isSeat({box,rod,bead,skin,leather,trim,black,fabric,x,y,z,w,head,j,i},v8){
  const bolster=v8?leather:black,insert=v8?fabric:leather
  const height=head-y
  box(black,x,y-.065,z,.456,.153,w-.012,.055)
  box(insert,x-.02,y+.01,z,.381,.054,w*.617,.025)
  for(const s of [-1,1]){
    const at=(t,d,h)=>[x+.107+t*.073+d,y+t*height,z+s*w*h]
    // Sweep the two raised wings independently around the shoulder.
    skin(bolster,seq(12,t=>{
      const u=t*.858,flare=.04*Math.sin(t*Math.PI)+.036*Math.sin(t*t*Math.PI)
      return [at(u,.032,.237),at(u,-.042,.255),at(u,-.056-flare,.323),
        at(u,-.061-flare,.389),at(u,-.023,.462),at(u,.064,.45),at(u,.085,.28),at(u,.032,.237)]
    }))
    bead(black,seq(14,t=>at(.85*t,-.05-.039*Math.sin(t*Math.PI)-.036*Math.sin(t*t*Math.PI),.309)),.0025)
    box(bolster,x-.015,y+.009,z+s*.369*w,.408,.103,.091,.04)
    rod(trim,[x+.181,head-.158,z+s*.065],[x+.181,head,z+s*.065],.007)
  }
  skin(insert,seq(14,t=>{
    const h=t*.853,u=x+.082+h*.074-.018*Math.cos(t*Math.PI*2)
    return [[u,y+h*height,z-w*.271],[u-.013,y+h*height,z],[u,y+h*height,z+w*.271]]
  }))
  box(black,x+.179,y+.427*height,z,.119,height*.851,w*.64,.045)
  for(let k=1;k<=5;k++){
    const t=k/6,u=x+.082+t*.853*.074-.018*Math.cos(t*Math.PI*2)
    bead(black,[-1,0,1].map(s=>[u-.015+.013*Math.abs(s),y+t*.853*height,z+w*.255*s]),.002)
  }
  box(black,x+.193,head,z,.139,.151,w*.555,.051)
  box(insert,x+.133,head,z,.038,.119,w*.476,.018)
  if(!j||i!==1){
    const s=Math.sign(z)
    skin(v8?leather:black,seq(12,t=>{
      const X=x+.097+.132*t,Y=y+.064+t*(height-.087)
      return [[X,Y,z+s*(w*.477-.021)],[X,Y,z+s*(w*.477+.021)]]
    }))
    box(black,x+.063,y+.082,z-s*.49*w,.037,.049,.031,.008)
    box(leather,x+.063,y+.109,z-s*.49*w,.025,.007,.021,.002)
  }
}

export function ultimateControls({begin,box,rod,bead,skin,black,seal,trim,floor,dash,h,leather,fabric,lcd,ink,W}){
  begin('Circuit Red dashboard and etched analogue clock',[-.44,1.03,0],'cab')
  const pos=(x,y,z)=>[dash+x,h+y,z]
  const dial=(mat,x,y,z,r,n=24)=>rod(mat,pos(x,y,z),pos(x+.006,y,z),r,n)
  box(black,...pos(-.068,-.143,0),.346,.287,W*1.637,.046)
  for(const s of [-1,1]){
    box(leather,...pos(.079,-.217,s*.461),.079,.136,.49,.029)
    box(black,...pos(.111,-.113,s*.116),.026,.072,.147,.01)
    for(let j=0;j<4;j++)box(trim,...pos(.128,-.133+j*.014,s*.116),.006,.003,.137)
    dial(trim,.101,-.106,.661*s,.059)
    dial(black,.107,-.106,.661*s,.052)
    for(let j=-2;j<=2;j++)box(seal,...pos(.115,-.106+j*.017,.661*s),.007,.005,.095-.009*Math.abs(j))
  }
  // Multi-layer centre timepiece, with etched indices and two hands.
  dial(trim,.119,-.11,0,.042,40)
  dial(black,.125,-.11,0,.037,40)
  dial(leather,.131,-.11,0,.031,36)
  dial(black,.137,-.11,0,.028,36)
  const clock=(a,r)=>pos(.146,-.11+r*Math.sin(a),r*Math.cos(a))
  for(let k=0;k<12;k++)rod(ink,clock(k*Math.PI/6,.024),clock(k*Math.PI/6,.028),.0012,5)
  for(const [a,r] of [[.64,.016],[2.55,.023]])rod(trim,clock(0,0),clock(a,r),.0016)
  box(black,...pos(.068,.006,0),.056,.141,.277,.011)
  box(lcd,...pos(.098,.007,0),.007,.118,.251,.002)
  for(let i=0;i<5;i++)box(ink,...pos(.103,.041-.014*i,-.058),.003,.003,.098-i*.009)
  box(seal,...pos(.078,-.034,.387),.123,.19,.332,.047)
  dial(trim,.138,-.029,.388,.083,38)
  dial(lcd,.144,-.029,.388,.077,38)
  for(const a of seq(24,t=>mix(-.71,3.86,t))){
    const tick=r=>pos(.154,-.029+r*Math.sin(a),.388+r*Math.cos(a))
    rod(ink,tick(.061),tick(.069),.0014,5)
  }
  rod(leather,pos(.157,-.029,.388),pos(.157,-.004,.334),.003)
  for(const s of [-1,1]){
    box(leather,...pos(.149,-.254,.17*s),.087,.234,.043,.018)
    dial(trim,.139,-.235,.112*s,.027)
    dial(black,.145,-.235,.112*s,.023)
  }
  for(let j=0;j<3;j++)for(let i=-3;i<=3;i++)
    box(trim,...pos(.121,-.187-j*.028,.023*i),.014,.012,.018,.003)
  begin('Ultimate Edition steering wheel and paddles',[-.28,1.14,.62],'cab')
  const center=pos(.321,-.086,.39)
  const point=(a,r,offset=0)=>[center[0]-.29*r*Math.sin(a)+offset,center[1]+r*Math.sin(a),center[2]+r*Math.cos(a)]
  rod(seal,pos(.081,-.154,.39),center,.036)
  bead(black,seq(52,t=>point(Math.PI*2*t,.169)),.019,10)
  for(const s of [-1,1]){
    const mid=s===1?0:Math.PI
    bead(leather,seq(19,t=>point(mid+mix(-.708,.708,t),.169)),.02,10)
    box(trim,...pos(.258,-.072,.39+s*.121),.011,.115,.036,.004)
    box(black,...pos(.318,-.097,.39+s*.102),.047,.055,.104,.011)
    for(let i=-1;i<=1;i++)box(seal,...pos(.344,-.096,.39+s*.106+i*.018),.006,.032,.014,.002)
    rod(trim,point(-Math.PI/2,.164),pos(.32,-.118,.39+s*.049),.009)
  }
  box(black,...center,.068,.12,.152,.026)
  bead(trim,seq(22,t=>pos(.357,-.086+.016*Math.sin(2*t*Math.PI),.39+.024*Math.cos(2*t*Math.PI))),.002)
  bead(trim,[pos(.357,-.071,.386),pos(.357,-.093,.401),pos(.357,-.093,.369)],.002)
  begin('Eight-speed selector and numbered plaque',[0,.69,.066],'cab')
  const top=floor+.316
  box(black,dash+.502,top-.15,0,.735,.298,.281,.041)
  for(const s of [-1,1])box(leather,dash+.501,top-.059,s*.136,.674,.117,.045,.02)
  box(fabric,dash+.733,top+.032,0,.247,.093,.246,.033)
  box(trim,dash+.358,top,.058,.19,.009,.102,.004)
  box(seal,dash+.358,top+.004,.058,.168,.009,.088,.004)
  rod(black,[dash+.336,top,.058],[dash+.36,top+.104,.058],.019)
  box(black,dash+.361,top+.115,.058,.076,.062,.062,.024)
  for(const x of [.47,.566]){
    rod(trim,[dash+x,top-.009,-.049],[dash+x,top+.01,-.049],.047)
    rod(seal,[dash+x,top+.01,-.049],[dash+x,top+.012,-.049],.042)
  }
  box(trim,dash+.531,top+.006,.061,.08,.012,.068,.003)
  box(black,dash+.531,top+.013,.061,.073,.003,.061)
  box(leather,dash+.531,top+.015,.061,.006,.002,.045)
}

export function isBacklight({cabinTop,end,deck,skin,bead,black}){
  const p=(t,u,d=0)=>{const [x,y,z]=cabinTop(mix(end,deck,t),u);return [x,y+d,z]}
  const wire=material('Rear demister traces',0x493e38,.35,.44)
  for(let k=0;k<12;k++)bead(wire,seq(18,t=>p(.17+k*.061,mix(-.794,.794,t),-.002)),.00075,4)
  for(const s of [-1,1])bead(wire,seq(18,t=>p(mix(.156,.854,t),s*.794,-.002)),.0016)
  skin(black,seq(18,t=>[p(.823,.242*(2*t-1),-.019),p(.974,.264*(2*t-1),-.05)]))
  skin(material('Rear shelf stop light',0xc1161f,.2,.2,0x5b0101),seq(15,t=>[p(.842,.193*(2*t-1),-.013),p(.868,.193*(2*t-1),-.013)]))
}
