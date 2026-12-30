import {lexusBadge} from './lexusEnds.js'
import {bydMark} from './sealEnds.js'
import {material,seq} from './bodyKit.js'

export function electricControls({begin,box,rod,bead,skin,black,seal,trim,floor,dash,h,leather,fabric,lcd,ink,W},{suv,rhd,lexus,van}){
  const blue=material('Electric drive gauge',0x3198dd,.05,.27,0x1964b2)
  const byd=!suv&&!lexus
  const rotary=suv&&!van&&!lexus
  const driver=rhd?-.391:.391
  const cab=(name,x,y,z)=>begin(name,[x,y,z],'cab')
  cab('Dashboard and climate controls',-.35,.7,0)
  skin(fabric,seq(46,t=>{
    const z=(2*t-1)*W*.838
    const edge=Math.abs(2*t-1)**3
    return [[dash-.145,h-.385,z],[dash-.182,h-.014,z],[dash-.084,h+.012,z],
      [dash+.176,h+.024-.037*edge,z],[dash+.219,h-.016-.037*edge,z],
      [dash+.184,h-.153,z],[dash+.097,h-.277,z],[dash-.145,h-.385,z]]
  }))
  box(black,dash+.221,h-.059,0,.072,.088,W*1.53,.027)
  for(let j=0;j<5;j++)box(trim,dash+.26,h-.04-j*.012,0,.007,.003,W*1.49,.001)
  if(lexus){
    const grain=material('Open pore wood',suv?0x57473f:0x4a3022,.1,.52)
    box(grain,dash+.224,h-.122,0,.05,.044,W*1.49,.009)
    box(trim,dash+.25,h-.103,0,.005,.004,W*1.46,.002)
    if(!suv){
      // LS analog clock between the air vents and screen.
      for(const [r,m,x] of [[.031,trim,.265],[.026,black,.269]])
        rod(m,[dash+x-.01,h-.051,-.244],[dash+x,h-.051,-.244],r,30)
      bead(ink,[[dash+.27,h-.039,-.233],[dash+.27,h-.051,-.244],[dash+.27,h-.04,-.251]],.0016)
    }
  }else if(byd){
    for(const s of [-1,1])bead(blue,seq(24,t=>[dash+.247,h-.12+.104*t*t,s*(.19+.519*t)]),.003)
  }
  // High instrument pod, contrasting horizontal trim and wide touch display.
  const sw=van?.206:byd?.343:lexus&&!suv?.298:.316,sh=van?.118:byd?.197:.169,sx=dash+.316
  const panel=(x,y,z,w,b)=>{
    box(black,x,y,z,.037,b+.026,w+.026,.015)
    box(lcd,x+.019,y,z,.006,b,w,.003)
    if(z!==0)return
    for(let i=0;i<5;i++)box(i===1?blue:ink,x+.024,y+b*(.34-.136*i),z+.288*w,.002,.004,(.18-.02*i)*w)
    for(let j=-2;j<=2;j++)box(j===0?blue:trim,x+.024,y-b*.42,z+w*.177*j,.003,.009,.019,.001)
    const point=(a,c,offset=0)=>[x+.024+offset,y+b*c,z+w*a]
    for(const i of [-.23,-.089,.173,.351])rod(trim,point(.087,i),point(-.46,i-.011),.0009)
    for(const a of [-.19,-.309,-.37,.043])rod(trim,point(a,-.307),point(a-.05,.44),.001)
    bead(blue,[point(-.284,-.197,.002),point(-.255,.172,.002),point(-.037,.172,.002),point(-.02,.419,.002)],.0029)
    bead(ink,[point(-.325,-.221,.003),point(-.278,-.133,.003),point(-.247,-.221,.003)],.0024)
  }
  panel(sx,h-.017,0,sw,sh)
  for(const s of [-1,1])rod(trim,[sx-.087,h-.136,s*.101],[sx,h-.091,s*.101],.015)
  const y=h+(suv?.066:.047),x=dash+(suv?.142:.183)
  box(black,x+.005,y-.011,driver,.102,.113,.287,.022)
  panel(x+.053,y,driver,.245,.088)
  for(const z of [driver-.071,driver+.071]){
    bead(blue,seq(18,t=>[x+.081,y+.028*Math.cos(4.63*t-2.3),z+.028*Math.sin(4.63*t-2.3)]),.002)
    rod(ink,[x+.081,y,z],[x+.082,y+.015,z-.012],.002)
  }
  cab('Steering wheel and tilt column',-.28,1.02,.62)
  const pivot=[dash+.473,h-.112,driver]
  const at=(u,v,d=0)=>[pivot[0]-.293*v+d,pivot[1]+v,pivot[2]+u]
  rod(black,[dash+.126,h-.201,driver],pivot,.04)
  bead(leather,seq(52,t=>at(.169*Math.cos(6.283*t),.16*Math.sin(6.283*t))),.018,10)
  box(leather,...at(0,0),.069,.113,.149,.032)
  rod(black,at(0,-.041),at(0,-.153),.022)
  for(const s of [-1,1]){
    rod(leather,at(.047*s,0),at(.16*s,.01),.024)
    rod(trim,at(.047*s,-.021,.011),at(.141*s,-.014,.016),.004)
    box(black,...at(.09*s,.006,.017),.014,.044,.047,.006)
    for(let i=0;i<3;i++)box(ink,...at(.09*s,.018-.012*i,.026),.003,.003,.021)
  }
  if(lexus)lexusBadge({bead},trim,(u,v)=>at(-u,v,.036),.023)
  else if(suv){
    for(const [a,b,z] of [[.025,.015,0],[.006,.014,0],[.019,.006,.005]])
      bead(trim,seq(24,t=>at(a*Math.cos(t*6.283),b*Math.sin(t*6.283)+z,.036)),.0014)
  }else bydMark({bead},trim,(u,v)=>at(-u,v,.036),.005)
  cab(rotary?'Console and rotary selector':'Console and shift lever',0,.48,0)
  box(black,dash+.705,floor+.144,0,.776,.244,.277,.045)
  box(leather,dash+.909,floor+.311,0,.35,.115,.269,.042)
  box(seal,dash+.525,floor+.282,0,.392,.048,.252,.023)
  const knob=(x,z,r,c,u,v)=>rod(c,[dash+x,floor+u,z],[dash+x,floor+v,z],r,24)
  const side=rhd?-1:1
  if(rotary){
    knob(.52,.045,.048,trim,.301,.336)
    knob(.52,.045,.041,black,.335,.342)
    box(ink,dash+.492,floor+.343,.045,.009,.002,.004)
  }else{
    const z=side*.056
    box(black,dash+.498,floor+.309,z,.164,.018,.082,.008)
    rod(trim,[dash+.482,floor+.316,z],[dash+.513,floor+.381,z],.013)
    if(byd){
      const crystal=material('Faceted selector',0x85b7c4,.30,.12,0x2c4755,.83)
      rod(crystal,[dash+.495,floor+.337,z],[dash+.543,floor+.405,z],.037,8)
      box(trim,dash+.531,floor+.403,z,.041,.008,.045,.004)
    }else{
      box(leather,dash+.52,floor+.392,z,.091,.068,.054,.019)
      box(trim,dash+.525,floor+.421,z,.073,.012,.043,.006)
    }
    for(let i=0;i<4;i++)box(i===0?blue:ink,dash+.441+.021*i,floor+.32,z+.028*side,.01,.003,.006)
  }
  for(const x of [.511,.625]){
    knob(x,-side*.063,.045,trim,.305,.314)
    knob(x,-side*.063,.041,black,.312,.315)
  }
  cab('Rear luggage floor and cargo trim',.34,.36,0)
  const compact=lexus&&suv
  box(fabric,van?2.127:compact?1.596:1.718,van?.493:.715,0,van?.659:compact?.875:1,.058,1.28,.012)
  for(const s of [-1,1])box(black,van?2.012:compact?1.551:1.651,.823,s*(van?.777:compact?.603:.687),van?.791:compact?.75:.997,.29,.114,.011)
}
