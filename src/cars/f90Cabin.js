import {rearConsole} from './f90RearConsole.js'
import {FrontSide} from 'three'
import {material,mix,seq} from './bodyKit.js'

const sides=[-1,1],tau=Math.PI*2
const ring=n=>seq(n,t=>tau*t)
const square=v=>Math.sign(v)*Math.sqrt(Math.abs(v))

// The two 12.3-inch displays are separate components on the F90 LCI.
// Draw the graphics as geometry so they survive X-ray and offline rendering.
const diagonal=12.3*.0254
const halfW=.144, halfH=Math.sqrt(diagonal**2/4-halfW**2)
function digits(c,at,string,size,ink){
  const glyphs={0:'abcdef',1:'bc',2:'abged',3:'abgcd',4:'fgbc',5:'afgcd',6:'afgecd',7:'abc',8:'abcdefg',9:'abcdfg'}
  const lines={a:[0,2,1,2],b:[1,2,1,1],c:[1,1,1,0],d:[1,0,0,0],e:[0,0,0,1],f:[0,1,0,2],g:[0,1,1,1]}
  for(const [n,char] of [...string].entries()){
    const point=(u,v)=>at(-(u-.5+(n-(string.length-1)/2)*1.48)*size,(v-1)*size)
    for(const k of glyphs[char]){
      const [x,y,u,v]=lines[k]
      c.strip(ink,[point(x,y),point(u,v)],size*.088,4)
    }
  }
}

function seats(c){
  const {part,frontX,rearX,track,w,top,skin,strip,box,leather,insert,black,gun,trim,led,
    satin,blue,indigo,red,config:{floor}}=c
  for(const s of sides){
    const x=frontX,z=s*track,y=floor+.217
    const head=top(x+.295)-.092
    part((s>0?'Driver':'Passenger')+' M multifunction seat',[-.076,.36,s*.84])
    for(const side of sides)box(gun,x-.055,floor+.04,z+side*.164,.511,.038,.03,.006)
    box(trim,x-.038,y-.116,z,.474,.133,.494,.035)
    for(const [dx,length] of [[-.136,.082],[-.038,.052]])box(satin,x+dx,y-.098,z+s*.247,length,.019,.014,.006)
    box(black,x+.056,y+.021,z-.254*s,.066,.083,.035,.01)
    box(led,x+.056,y+.063,z-.254*s,.055,.01,.025,.002)
    // Loft the reclined back around the central insert and raised shoulders.
    const back=(u,v,h=0)=>{
      const a=.222+.035*Math.sin(Math.PI*u)-.06*u**8
      const b=.081+.054*Math.sin(2*Math.PI*u)
      return [x+.112+.154*u-.028*Math.sin(Math.PI*u)-b*Math.abs(v)**3-h,
        mix(y-.036,head-.176,u),z+v*a]
    }
    const cushion=(u,v,h=0)=>[x+.139-.481*u,y+.072*v**4+.027*u+h,z+.25*v]
    const v=[-1,-.955,-.863,-.67,-.549,-.34,0,.34,.549,.67,.863,.955,1]
    for(const surface of [back,cushion]){
      const points=seq(15,t=>v.map(q=>surface(t,q)))
      const shell=points.map(row=>row.map(([a,b,d],i)=>surface===back?
        [a+.081+.089*Math.abs(v[i])**3,b,d*.96+.04*z]:[a,y-.071,d]))
      skin(leather,points)
      skin(surface===back?trim:leather,shell)
      for(const k of [0,v.length-1])skin(leather,[points.map(r=>r[k]),shell.map(r=>r[k])])
      for(const k of [0,points.length-1])skin(leather,[points[k],shell[k]])
      for(const side of sides)strip(insert,seq(15,t=>surface(t,.82*side,.002)),.0025,4)
    }
    // Ribbed centre panel, side bolsters and a separate thigh support.
    for(let row=0;row<7;row++){
      const start=[.038,.333,.438,.54,.642,.744,.844,.945]
      const a=start[row],b=start[row+1]
      skin(insert,seq(4,t=>[-1,-.73,0,.73,1].map(v=>{
        const u=mix(a,b,t),width=.59-.23*u**5
        return back(u,v*width,.003+.009*Math.sin(t*Math.PI))
      })))
    }
    skin(insert,seq(8,t=>[-.61,-.39,0,.39,.61].map(v=>cushion(t*.77,v,.004))))
    box(leather,x-.314,y-.008,z,.149,.102,.354,.034)
    for(const side of sides){
      const wing=(t,v)=>back(t,.755*side+.232*v,.1*(1-v*v)*Math.sin(Math.PI*t)**.7)
      skin(leather,seq(13,t=>[-1,-.61,0,.61,1].map(v=>wing(t,v))))
      strip(insert,seq(13,t=>wing(t,0)),.0025,5)
    }
    // Integrated restraint with a recessed illuminated M5 badge.
    const face=(u,v)=>[x+.181-.022*v,v+head-.133,z+u]
    const pad=(r,h,t)=>[x+.258+.072*r*square(Math.sin(t)),head+h,z+.138*r*square(Math.cos(t))]
    skin(leather,[[0,-.207],[.8,-.207],[.968,-.199],[1,-.171],[.984,-.051],[.891,-.019],[.703,-.003],[0,0]]
      .map(([r,h])=>ring(22).map(t=>pad(r,h,t))))
    const bezel=[[-.076,-.043],[.076,-.043],[.06,.034],[.041,.045],[-.041,.045],[-.06,.034]]
    c.panel(black,bezel,face)
    strip(gun,[...bezel,bezel[0]].map(q=>face(...q)),.003)
    c.badge((u,v)=>face(u,v-.017).map((n,i)=>i===0?n-.003:n),.59,true)
    for(const [i,m] of [blue,indigo,red].entries()){
      const h=.167+i*.0045
      strip(m,seq(6,t=>cushion(.69+t*.1,h,.006)),.0018,4)
    }
  }
  // Three independently selectable backrests split 40/20/40.
  for(const s of [-1,0,1]){
    const name=s>0?'Left rear':s<0?'Right rear':'Rear middle'
    part(name+' seat',[.411,.302,s*.741])
    const z=s*.43,width=s?.566:.278,x=rearX,y=floor+.236
    const head=Math.min(top(x+.235),top(x+.36))-.09
    box(leather,x-.084,y-.041,z,.491,.128,width,.045)
    const at=(t,v,d=0)=>[x+.102+.178*t-.066*v**4-d,mix(y-.042,head-.102,t),z+v*(width*.49)]
    const section=[-1,-.91,-.719,-.58,0,.58,.719,.91,1]
    const front=seq(7,t=>section.map(v=>at(t,v)))
    const back=seq(7,t=>section.map(v=>at(t,v,-.073)))
    skin(leather,front)
    skin(trim,back)
    skin(leather,[front.at(-1),back.at(-1)])
    for(const i of [0,section.length-1])skin(leather,[front.map(r=>r[i]),back.map(r=>r[i])])
    skin(insert,seq(6,t=>[-.65,0,.65].map(v=>at(.072+t*.832,v,.003))))
    box(leather,x+.262,head-.051,z,.131,.147,s?.268:.23,.04)
    if(s){
      for(let i=1;i<=4;i++)strip(leather,[-.61,0,.61].map(v=>at(.19*i,v,.006)),.004)
      strip(black,[at(.94,.75*s,.029),at(.039,.65*s,.028)],.016)
    }
  }
}

function dashboard(c){
  const {part,dash,y,w,skin,strip,box,rod,track,leather,satin,lens,black,screen,
    rubber,gun,trim,blue,led,daylight,amber}=c
  part('Merino dashboard and four vents',[-.355,.519,0])
  const across=(dx,dy)=>seq(28,t=>{
    const v=2*t-1
    return [dash+.095*v*v+dx,y+dy-.013*v*v,v*(w-.156)]
  })
  skin(leather,[[-.169,-.05],[-.158,-.014],[-.094,.017],[.047,.022],[.145,-.005],
    [.179,-.039],[.19,-.084],[.187,-.201],[.124,-.291],[-.154,-.335],[-.169,-.05]].map(p=>across(...p)))
  skin(black,[across(.196,-.131),across(.187,-.056)])
  strip(satin,across(.197,-.135),.004)
  strip(blue,across(.196,-.143),.0019)
  for(const p of [-.84,-.113,.113,.85]){
    const x=dash+.095*p*p+.207,z=(w-.156)*p
    box(rubber,x,y-.092,z,.042,.065,.153,.01)
    for(let i=0;i<4;i++)box(gun,x+.021,y-.112+i*.014,z,.01,.005,.143)
    box(satin,x+.026,y-.094,z,.008,.009,.031)
  }
  box(led,dash+.226,y-.073,0,.018,.014,.022,.004)
  part('Dual-zone controls and audio presets',[-.106,.236,.055])
  box(black,dash+.214,y-.205,0,.061,.135,.352,.022)
  for(const s of sides){
    const z=s*.136
    rod(satin,[dash+.235,y-.223,z],[dash+.256,y-.223,z],.023,18)
    rod(rubber,[dash+.254,y-.223,z],[dash+.259,y-.223,z],.019,18)
    digits(c,(u,v)=>[dash+.247,y-.22+v,s*.069+u],'72',.009,daylight)
  }
  for(let i=-4;i<=4;i++){
    box(gun,dash+.246,y-.163,i*.034,.008,.017,.03)
    box(satin,dash+.251,y-.164,i*.034,.003,.002,.015)
  }
  const display=(x,h,z)=>{
    box(black,x-.025,h,z,.048,2*halfH+.023,2*halfW+.022,.011)
    box(screen,x,h,z,.005,halfH*2,halfW*2,.002)
    return (u,v,d=0)=>[x+.003+d,h+v,z+u]
  }
  part('Live Cockpit instrument cluster',[-.137,.606,.33])
  box(trim,dash+.156,y+.023,track,.1,.126,.324,.037)
  const gauge=display(dash+.232,y+.005,track)
  const hood=(k,scale)=>seq(32,t=>{
    const a=t*Math.PI
    return [dash+.105+.14*k,y-.03+.13*scale*Math.sin(a)**.57,track+.182*scale*square(Math.cos(a))]
  })
  skin(leather,[hood(0,1),hood(1,1),hood(1,.925),hood(0,.925)])
  skin(black,[hood(0,1),hood(0,0)])
  for(const s of sides){
    const arc=(a,r=1)=>gauge(.056*s+.077*s*r*Math.cos(a),.05*r*Math.sin(a))
    strip(satin,seq(19,t=>arc((t-.5)*3.04)),.0018)
    strip(led,seq(7,t=>arc(-1.52+t*.803,.935)),.0023)
    for(let j=0;j<13;j++)strip(daylight,[arc(j*.243-1.43,.96),arc(j*.243-1.43,j%3?.917:.84)],.00076,4)
    digits(c,(u,v)=>gauge(u+s*.083,v,.001),s>0?'0':'1',.012,daylight)
    strip(gun,[gauge(.04*s,-.045),gauge(.01*s,.019)],.002)
  }
  c.badge((u,v)=>gauge(-u,.046+v,.003),.293,true)
  part('iDrive 7 navigation display',[-.065,.757,0])
  const map=display(dash+.203,y+.04,0)
  for(const path of [[[-.113,.047],[.056,-.018],[.111,-.057]],[[-.107,-.046],[-.061,.013],[-.04,.058]],
    [[-.084,.059],[.016,-.015],[.066,-.058]],[[-.134,-.007],[-.047,.001],[.08,.035]],[[-.019,-.058],[.042,.058]]]){
    strip(gun,path.map(q=>map(...q)),.0016,4)
  }
  strip(blue,[map(-.045,-.041,.001),map(-.021,-.009,.001),map(.029,.013,.001),map(.081,.013,.001)],.003)
  c.panel(led,[[-.059,-.045],[-.043,-.025],[-.032,-.049],[-.043,-.043]],(u,v)=>map(u,v,.005))
  for(let i=0;i<5;i++)box(i===1?blue:satin,dash+.208,y+.081-.021*i,.115,.003,.006,.042)
  part('Head-up display projector and M view',[-.387,.902,.146])
  box(black,dash-.039,y+.017,track,.13,.017,.236,.008)
  box(lens,dash-.042,y+.026,track,.084,.006,.184,.003)
  // Sample telemetry above the projector represents the driver's virtual image.
  const hud=material('Driver HUD',0xeaf4ff,.01,.4,0xb3d8ff,.88)
  hud.side=FrontSide
  const displayAt=(u,v)=>[dash-.018+v*1.04,y+.145+v,track+u]
  digits(c,displayAt,'0',.011,hud)
  digits(c,(u,v)=>displayAt(u-.037,v),'1',.007,hud)
  strip(hud,[displayAt(-.063,.021),displayAt(-.048,.03),displayAt(.046,.03),displayAt(.057,.021)],.0016)
  for(let i=0;i<7;i++)strip(i<2?amber:hud,[displayAt((i-3)*.012,.02),displayAt((i-3)*.012,.025)],.0016)
}

function controls(c){
  const {dash,frontX,base,track,y,part,strip,rod,box,leather,trim,rubber,black,gun,
    satin,led,blue,indigo,config:{floor}}=c
  part('M steering wheel and intermediate shaft',[-.155,.626,.564])
  const at=(u,v,h=0)=>[dash+.414-.295*v+h,y-.079+v,track+u]
  const joint=[dash+.035,floor+.37,track]
  rod(gun,[base-.106,floor+.173,.271],joint,.018)
  rod(trim,joint,at(0,0,-.052),.041)
  rod(black,at(0,0,-.069),at(0,0,.013),.067,28)
  const rim=(a,r=.164)=>at(r*Math.cos(a),r*Math.sin(a))
  strip(leather,ring(c.detail===1?34:56).map(t=>rim(t)),.019,10)
  for(const [i,m] of [blue,indigo,led].entries()){
    strip(m,ring(32).map(a=>at(.151*Math.cos(a),.151*Math.sin(a),.011+i*.002)),.0012,4)
  }
  for(const s of sides){
    strip(gun,[at(.044*s,.008),at(.159*s,.014)],.025)
    box(black,...at(.107*s,.013,.014),.026,.045,.068,.009)
    for(let i=-1;i<=1;i++)box(satin,...at((.107+i*.014)*s,.014,.028),.003,.004,.008)
    strip(satin,[at(.109*s,-.059,-.045),at(.12*s,.009,-.045),at(.109*s,.096,-.044)],.013)
    box(led,...at(.077*s,.049,.002),.028,.03,.03,.008)
    strip(satin,[at(.042*s,-.035),at(.019*s,-.146),at(.014*s,-.152)],.007)
    strip(trim,[at(.07*s,0,-.092),at(.2*s,.033,-.09)],.012)
  }
  strip(black,[at(0,-.051),at(0,-.151)],.016)
  rod(leather,at(0,0,.011),at(0,0,.031),.069,32)
  c.roundel((u,v,d)=>at(-u,v,.033+d),.026)
  c.badge((u,v)=>at(-u,v-.117,.017),.143,true)
  part('M selector and iDrive controller',[.077,.411,-.031])
  const top=floor+.307
  box(trim,dash+.202,y-.316,0,.131,.11,.287,.021)
  box(trim,frontX-.114,(floor+top)/2,0,.837,top-floor,.255,.034)
  box(black,frontX-.21,top,0,.481,.039,.235,.014)
  for(const s of sides){
    strip(satin,[[frontX-.421,top+.021,.11*s],[frontX-.206,top+.021,.111*s],[frontX-.012,top+.021,.097*s]],.005)
    box(leather,frontX+.157,top+.055,s*.066,.302,.133,.127,.026)
    rod(satin,[frontX-.397,top+.015,s*.05],[frontX-.397,top+.024,s*.05],.046,20)
    rod(rubber,[frontX-.397,top+.024,s*.05],[frontX-.397,top+.027,s*.05],.04,20)
  }
  const x=frontX-.212
  box(leather,x,top+.064,.041,.104,.105,.071,.033)
  box(satin,x-.015,top+.117,.042,.104,.077,.061,.028)
  box(black,x-.013,top+.122,.044,.089,.072,.064,.022)
  strip(led,[[x+.029,top+.119,.073],[x+.029,top+.14,.07],[x-.025,top+.156,.069]],.002)
  rod(satin,[x+.038,top+.022,-.05],[x+.038,top+.049,-.05],.044,24)
  rod(black,[x+.038,top+.049,-.05],[x+.038,top+.053,-.05],.039,24)
  for(let i=0;i<4;i++)box(gun,x+.074+i*.029,top+.022,.051,.024,.008,.061,.003)

  for(const accel of [false,true]){
    const z=track-(accel?.135:.013),x=base+.225,w=accel?.057:.105
    part(accel?'Accelerator pedal':'Brake pedal',[-.178,-.138,z+.223])
    if(accel)box(rubber,x+.016,floor+.022,z,.08,.042,.066,.01)
    else strip(gun,[[base+.067,floor+.364,z],[x-.079,floor+.234,z],[x,floor+.14,z]],.014)
    const height=accel?.16:.087
    const pad=(u,v,d)=>[x-.41*v+d,floor+(accel?.106:.138)+v,z+u]
    c.panel(satin,[[-w/2,-height/2],[w/2,-height/2],[w/2,height/2],[-w/2,height/2]],pad,.012)
    for(let i=-2;i<=2;i++)strip(rubber,[pad(-w*.4,i*height*.173,.014),pad(w*.4,i*height*.173,.014)],.004)
  }
}

export function cabin(c){
  rearConsole(c,'f90')
  seats(c)
  dashboard(c)
  controls(c)
}
