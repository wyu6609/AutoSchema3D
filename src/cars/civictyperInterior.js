import {material,seq} from './bodyKit.js'

const sides=[-1,1]

function seats({part,box,skin,strip,rod,frontX,rearX,track,top,config:{floor},leather,
  black,trim,gun,accent,alloy,rubber}){
  const suede=material('Red suede',0xc21427,.012,.76)
  const insert=material('Bucket centre panel',0xa30d21,.015,.84)
  for(const rear of [false,true])for(const s of sides){
    const name=rear?(s>0?'Left rear':'Right rear'):(s>0?'Driver':'Passenger')
    part(name+(rear?' seat':' Type R bucket seat'),[rear?.402:-.117,.426,s*.816])
    const x=rear?rearX:frontX,y=floor+(rear?.223:.17),z=(rear?.413:track)*s
    const cloth=rear?leather:suede
    const height=top(x+.276)-y-(rear?.218:.095),w=rear?.279:.262
    const seat=(u,v,d=0)=>[x+.142-.451*u,y+.037*u+(.031+.024*u)*v**4+d,z+w*v]
    const back=(u,v,d=0)=>{
      const taper=rear?.06*u:.47*u**6
      const shoulder=Math.sin(u*Math.PI)**2
      return [x+.153+.144*u-.046*shoulder-(rear?.045:.074+.074*shoulder)*Math.abs(v)**3-d,
        y+height*u,z+w*v*(1-taper)]
    }
    const grid=f=>seq(16,t=>seq(16,v=>f(t,2*v-1)))
    for(const fn of [seat,back]){
      const rows=grid(fn)
      const shell=rows.map(row=>row.map(([x,y,z])=>fn===seat?[x,y-.084,z]:[x+.088,y,z]))
      skin(cloth,rows)
      skin(trim,shell)
      for(const i of [0,16]){
        skin(cloth,[rows[i],shell[i]])
        skin(cloth,[rows.map(r=>r[i]),shell.map(r=>r[i])])
      }
      skin(rear?trim:insert,grid((u,v)=>fn(.06+u*.81,v*.626,.003)))
      for(const k of sides)strip(accent,seq(16,t=>fn(t,k*.66,.004)),.002)
    }
    box(rubber,x-.06,y-.115,z,.408,.084,.431,.022)
    box(trim,x+.065,y+.027,z-s*.272,.059,.093,.042,.007)
    box(accent,x+.065,y+.076,z-s*.272,.036,.01,.026,.004)
    if(rear){
      for(const k of sides)rod(gun,back(1,k*.25),back(1.16,k*.25),.009)
      box(leather,x+.328,y+height+.067,z,.131,.136,.267,.048)
    }else{
      for(const k of sides){
        const slot=(t,r)=>back(.754+r*.032*Math.sin(t),k*.374+r*.219*Math.cos(t),.008)
        skin(black,seq(18,t=>[slot(t*2*Math.PI,0),slot(t*2*Math.PI,1)]))
        strip(gun,seq(18,t=>slot(t*2*Math.PI,1)),.006)
      }
      const rMark=[[0,0],[0,21],[18,21],[21,16],[17,10],[0,10],[11,10],[18,0]]
      strip(alloy,rMark.map(([u,v])=>back(.645+v*.00143,(u+v*.25-11)*.006,.008)),.002)
    }
  }
  part('Rear centre cup holders',[.341,.371,0])
  box(trim,rearX-.049,floor+.178,0,.428,.144,.296,.025)
  for(const s of sides)rod(rubber,[rearX-.063,floor+.25,s*.078],[rearX-.063,floor+.261,s*.078],.049,18)
}

export function interior(c){
  const {part,box,skin,strip,rod,oval,leather,trim,accent,gun,black,screen,rubber,
    satin,alloy,daylight,lens,base,dash,y,frontX,track,config:{floor}}=c
  seats(c)
  part('Dashboard and honeycomb air vents',[-.325,.439,0])
  const row=(x,h)=>seq(34,t=>[dash+x+.081*(2*t-1)**2,y+h-.022*(2*t-1)**2,.758*(2*t-1)])
  skin(leather,[[-.18,-.31],[-.201,-.045],[-.127,.016],[.134,.002],[.174,-.043],
    [.182,-.121],[.124,-.245],[-.18,-.31]].map(a=>row(...a)))
  skin(black,[row(.182,-.048),row(.192,-.119)])
  strip(satin,row(.186,-.045),.004)
  strip(accent,row(.193,-.126),.003)
  for(let i=0;i<5;i++)strip(gun,row(.186+.002*i,-.057-.013*i),.002)
  for(const z of [-.669,-.119,.119,.669])box(black,dash+.201+.133*z*z,y-.085,z,.026,.056,.022,.004)
  box(trim,dash+.173,y-.194,0,.068,.095,.357,.021)
  for(const z of [-.127,0,.127]){
    rod(satin,[dash+.201,y-.196,z],[dash+.228,y-.196,z],.028,24)
    rod(black,[dash+.227,y-.196,z],[dash+.233,y-.196,z],.024,24)
  }
  part('Digital instruments and central display',[-.196,.611,.153])
  box(black,dash+.145,y+.032,track,.103,.154,.317,.029)
  box(screen,dash+.201,y+.034,track,.011,.118,.232,.005)
  for(let i=0;i<22;i++)box(i>16?accent:daylight,dash+.21,y+.061,track+.091-i*.0087,.004,.014,.005)
  box(black,dash+.126,y+.061,0,.063,.149,.264,.019)
  box(screen,dash+.16,y+.064,0,.009,.112,.208,.004)
  for(let i=0;i<4;i++)box(i?lens:accent,dash+.168,y+.084-i*.019,.028,.003,.008,.091)
  part('Steering wheel and intermediate shaft',[-.165,.56,.475])
  const wheel=(u,v,d=0)=>[dash+.398-.294*v+d,y-.091+v,track+u]
  rod(trim,[dash+.018,y-.146,track],wheel(0,0),.041)
  oval(leather,wheel,0,0,.172,.174,.022)
  for(const s of sides)strip(gun,[wheel(0,0),wheel(s*.148,.016)],.024)
  strip(gun,[wheel(0,0),wheel(0,-.161)],.019)
  box(black,...wheel(0,0),.077,.119,.144,.03)
  box(accent,...wheel(0,0,.041),.011,.043,.048,.005)
  for(const s of sides)rod(alloy,wheel(.014*s,.016,.051),wheel(.011*s,-.016,.044),.002)
  rod(alloy,wheel(-.013,0,.048),wheel(.013,0,.048),.002)
  part('Centre console and six-speed manual shifter',[0,.452,0])
  const h=floor+.268
  box(trim,frontX-.103,h-.136,0,.813,.272,.233,.044)
  box(black,frontX-.243,h,0,.463,.018,.199,.009)
  box(leather,frontX+.147,h+.044,0,.308,.109,.229,.044)
  const x=frontX-.33
  rod(leather,[x,h,0],[x,h+.088,0],.046,12)
  rod(gun,[x,h+.08,0],[x,h+.135,0],.014)
  box(alloy,x,h+.14,0,.065,.071,.062,.028)
  for(const [name,z,w] of [['Accelerator',-.137,.054],['Brake',-.018,.083],['Clutch',.117,.078]]){
    part(name+' pedal',[-.148,-.139,track+z])
    const p=[base+.206,floor+.124,track+z]
    rod(gun,[base+.078,floor+.347,track+z],p,.013)
    box(alloy,...p,.023,.105,w,.011)
    for(let i=-2;i<=2;i++)box(rubber,p[0]+.013,p[1]+i*.019,p[2],.007,.009,w-.012)
  }
}
