import {material,mix,seq} from '../cars/bodyKit.js'

// US DN8 2024 SEL, LHD and front drive. Center-stack, switch and
// display locations estimated from docs/references/22-sonata.md.
const tau=2*Math.PI,sides=[-1,1],driver=.371
const close=p=>[...p,p[0]]
const face=(x,y,z,t=0)=>(u,v,d=0)=>[x+d*Math.cos(t)-v*Math.sin(t),y+v*Math.cos(t)+d*Math.sin(t),z+u]
const raised=(at,h)=>(x,y,d=0)=>at(x,y,h+d)
const rect=(x,y,w,h,r=.003)=>[[1,1],[-1,1],[-1,-1],[1,-1]].flatMap(([a,b],i)=>
  seq(3,t=>[x+a*(w/2-r)+r*Math.cos((i+t)*tau/4),y+b*(h/2-r)+r*Math.sin((i+t)*tau/4)]))
const oval=(x,y,w,h)=>seq(27,t=>[x+w*Math.cos(t*tau*27/28),y+h*Math.sin(t*tau*27/28)])


function toeBoard({begin,skin,panel,rod,screen,trim,pad,seal,tile}){
  const wall=(z,y,d=0)=>[-.827-.135*(y-.248)/.48+d,y,z]
  const t=(.357-.135*.061/.48)/(.54+.135*.416/.48)
  const aperture=(w,h)=>oval(.377-.006*t,.309+.416*t,w,h)
  begin('Cabin firewall and toe board',[-.543,.336,0],'cab')
  panel(trim,[[-.731,.248],[-.183,.248],[-.181,.265],[.181,.265],[.183,.248],
    [.731,.248],[.772,.728],[-.772,.728]],wall,-.008,[aperture(.032,.038)])
  skin(seal,[[.032,.038,0],[.031,.037,.005],[.025,.032,.008],[.021,.026,.003]]
    .map(([w,h,d])=>close(aperture(w,h)).map(([z,y])=>wall(z,y,d))))
  skin(trim,[seq(36,t=>wall(.772*(2*t-1),.728)),seq(36,t=>[-.976+.089*(2*t-1)**2,.932,.779*(2*t-1)]),
    seq(36,t=>screen(0,2*t-1))])
  begin('Brake and accelerator pedals',[-.394,.095,.575],'cab')
  const brake=face(-.635,.378,.402,.395)
  rod(trim,wall(.428,.649,.006),[-.762,.645,.428],.012)
  rod(pad,[-.762,.645,.428],brake(0,0,-.011),.012)
  panel(seal,rect(0,0,.121,.069,.009),brake,-.019)
  for(let i=-5;i<=5;i++)tile(trim,brake,.001,.009*i,0,.004,.053,.001)
  for(const [x,y,z,w,h,r] of [[-.675,.341,.271,.056,.171,.332],[-.725,.351,.589,.119,.219,.584]]){
    const pedal=face(x,y,z,r)
    panel(seal,rect(0,0,w,h,.009),pedal,-.017)
    for(let i=-3;i<=3;i++)tile(trim,pedal,.002,w*.112*i,0,w*.042,h*.872,.001)
    rod(trim,pedal(-w*.4,-h*.463,-.011),pedal(w*.4,-h*.463,-.011),.009,10)
  }
}

function displays(c){
  const {skin,tile,rod,mark,black,trim,blue,lcd,ink,bronze}=c
  // The sloping outer glass joins the two instruments visually. Only
  // the small rectangle between fixed arc gauges is the cluster LCD.
  const at=(z,v,d=0)=>[-.633-.216*v+.144*(z-driver)**2+d,.959+v+.216*d,z]
  const cross=[[-.082,-.05],[-.062,-.052],[.065,-.052],[.079,-.044],
    [.079,-.004],[.077,0],[-.078,0],[-.082,-.006]]
  skin(trim,seq(36,t=>close(cross).map(([v,d])=>at(mix(-.169,.591,t),v,d))))
  for(const z of [-.169,.591])c.panel(trim,cross,(v,d)=>at(z,v,d))
  skin(black,[-.079,.077].map(v=>seq(36,t=>at(mix(-.166,.589,t),v,.001))))
  tile(lcd,at,.004,driver,0,.071,.079)
  for(const s of sides){
    const z=driver+s*.11
    const dial=(a,r,d)=>at(z+Math.cos(a)*r,Math.sin(a)*r,d)
    const arc=(a,b,r)=>seq(36,t=>dial(mix(a,b,t),r,.004))
    skin(s>0?blue:bronze,[arc(-.794,3.936,.044),arc(-.794,3.936,.057)])
    for(let i=0;i<=36;i++){
      const a=mix(-.791,3.933,i/36)
      rod(i%4?trim:ink,dial(a,.056,.005),dial(a,i%4?.051:.047,.005),.00055,5)
    }
    skin(ink,[arc(4.131,5.293,.056),arc(4.131,5.293,.059)])
    const z0=z-.004
    for(const k of sides){
      mark(at,z0,k*.009,.006,.009)
      tile(ink,at,.006,z0+k*.005,0,.002,.017,.0008)
    }
  }
  for(let j=-2;j<=2;j++)mark(at,driver,j*.012,.005,j===0?.042:.032)
  // 12.3 inch 2.4:1 ccNC Lite display with radio cards and a clock.
  skin(lcd,[-.058,.061].map(y=>seq(18,t=>at(mix(-.145,.145,t),y,.004))))
  for(let j=0;j<5;j++){
    const z=.117-.057*j
    tile(j===0?blue:trim,at,.006,z,.009,.047,.042,.006)
    mark(at,z,-.026,.007,.032)
    if(j<4){
      tile(j===0?ink:blue,at,.007,z,.009,.022,.017,.004)
      mark(at,z,.009,.008,.017,j===0?blue:ink)
    }else{
      const rail=[.015,.017].map(r=>seq(24,t=>at(z+r*Math.cos(tau*t),.009+r*Math.sin(tau*t),.007)))
      skin(ink,rail)
      for(const [u,v] of [[.004,.02],[-.008,.004]])rod(ink,at(z,.009,.007),at(z+u,v,.007),.001,6)
    }
  }
  for(let j=-1;j<=1;j++)mark(at,.014*j,-.046,.007,j===0?.011:.003)
}

function dashboard(c){
  const {begin,skin,panel,tile,black,trim,pad,dark,metal,disk,ink,mark}=c
  begin('Dashboard and climate controls',[-.423,.849,0],'cab')
  // The dash pad sweeps forward under the A pillars and steps down
  // into a thin textured ledge immediately below the display.
  const at=(x,y,z)=>[x-.056*(z/.778)**4,y-.019*(z/.778)**6,z]
  const padEdge=[[-.913,.818],[-.919,.937],[-.877,.962],[-.814,.968],[-.758,.964],
    [-.695,.935],[-.656,.89],[-.62,.865],[-.602,.843],[-.602,.797],[-.625,.777],
    [-.669,.764],[-.814,.758]]
  skin(pad,seq(43,t=>close(padEdge).map(([x,y])=>at(x,y,(2*t-1)*.778))))
  for(const s of sides){
    panel(pad,padEdge,(x,y)=>at(x,y,.778*s))
    const vent=(x,z,d=0)=>at(x-.828,.969+d,z+s*.592)
    panel(dark,rect(0,0,.039,.199,.013),vent)
    for(let i=-6;i<=6;i++)tile(trim,vent,.001,0,.012*i,.033,.004,.001)
  }
  const fascia=(z,y,d=0)=>at(-.596+d,y,z)
  const long=(m,a,b,y0,y1,d)=>skin(m,[y0,y1].map(y=>seq(35,t=>fascia(mix(a,b,t),y,d))))
  const woven=material('DN8 woven silver ledge',0x87898b,.247,.46)
  skin(woven,[[.876,-.036],[.858,-.004],[.849,.005],[.838,.006]]
    .map(([y,d])=>seq(48,t=>fascia(1.546*t-.773,y,d))))
  // Long black air outlet, interrupted only by the starter button
  // and steering column. The passenger outlet extends to the door.
  for(const [lo,hi] of [[-.767,.158],[.567,.767]]){
    long(dark,lo,hi,.78,.839,.003)
    long(metal,lo,hi,.778,.783,.009)
    long(trim,lo,hi,.803,.809,.012)
    long(black,lo,hi,.826,.835,.007)
  }
  for(const z of [-.687,-.084,.08,.665]){
    for(let i=-4;i<=4;i++)tile(trim,fascia,.004,z+.014*i,.807,.0038,.046,.001)
    tile(metal,fascia,.013,z,.807,.044,.009)
    tile(trim,fascia,.015,z,.811,.031,.003,.001)
  }
  disk(metal,fascia,.195,.809,.002,.014,.024)
  disk(pad,fascia,.195,.809,.016,.002,.02)
  mark(fascia,.195,.809,.019,.021)
  const bin=face(-.609,.684,-.463,.132)
  panel(trim,rect(0,0,.575,.184,.026),bin,-.176)
  tile(pad,bin,.003,0,0,.551,.169,.023)
  tile(dark,bin,.005,.166,.021,.128,.034,.008)
  tile(trim,bin,.008,.18,.021,.102,.027,.006)
  const switches=face(-.623,.722,.674,.101)
  panel(trim,rect(0,0,.168,.109,.016),switches,-.117)
  for(let i=-2;i<=2;i++){
    tile(black,switches,.002,i*.028,.006,.026,.043)
    mark(switches,i*.028,.006,.004,.012,ink)
  }
  displays(c)
  climate(c)
}

function wheel(c){
  const {begin,rod,panel,skin,tile,mark,trim,pad,black,metal,ink,blue}=c
  const rim=material('Sonata SEL urethane',0x232326,.082,.513)
  const at=face(-.369,.836,driver,.296)
  begin('Steering wheel and tilt column',[-.133,.812,.506],'cab')
  const pivot=[-.644,.725,driver],bearing=[-.584,.754,driver]
  rod(trim,pivot,bearing,.017,16)
  rod(pad,bearing,at(0,0,-.037),.046,22)
  rod(black,at(0,0,-.156),at(0,0,-.067),.056,22)
  skin(rim,seq(80,t=>seq(14,k=>{
    const a=t*tau,b=k*tau,r=.17+(.017+.005*Math.cos(a)**8)*Math.cos(b)
    return at(r*Math.cos(a),r*Math.sin(a),.019*Math.sin(b))
  })))
  // Round airbag hub, inset metal ring, and four-point Morse mark.
  const loop=(r,d)=>seq(39,t=>at(r*Math.cos(t*tau),-.027+.941*r*Math.sin(t*tau),d))
  skin(rim,[[.068,-.064],[.08,-.049],[.084,.013],[.081,.024],[.072,.032],[.058,.036]]
    .map(([r,d])=>loop(r,d)))
  panel(rim,oval(0,-.027,.058,.055),raised(at,.036))
  skin(metal,[loop(.06,.035),loop(.059,.038),loop(.055,.038),loop(.054,.036)])
  tile(metal,at,.038,0,-.024,.056,.005,.002)
  for(let i=-1.5;i<=1.5;i++)tile(ink,at,.039,i*.01,-.024,.0025,.0025,.001)
  const spoke=[[-.036,-.075],[-.024,-.164],[.024,-.164],[.036,-.075]]
  panel(black,spoke,raised(at,-.024),.036)
  panel(metal,[[-.014,-.096],[-.01,-.159],[.01,-.159],[.014,-.096]],raised(at,.012),.004)
  for(const s of sides){
    const arm=[[.05,-.032],[.161,-.028],[.165,.033],[.056,.033]]
    panel(rim,arm.map(([u,v])=>[s*u,v]),raised(at,-.022),.041)
    tile(black,at,.019,.113*s,.001,.076,.054,.008)
    tile(metal,at,.02,.113*s,.002,.079,.018)
    for(const j of sides){
      const u=s*.113+j*.016
      for(const v of [.02,-.017])mark(at,u,v,.021,.011)
      tile(trim,at,.021,u,.002,.023,.011)
      tile(metal,at,.022,u,.003,.019,.007)
      if(j<0)for(let i=-3;i<=3;i++)tile(black,at,.023,u+.002*i,.003,.001,.006,.0004)
    }
    // Left indicator stalk, right wiper stalk and two paddle levers.
    rod(trim,at(.034*s,.016,-.143),at(.171*s,.052,-.127),.009,12)
    rod(black,at(.139*s,.044,-.13),at(.188*s,.056,-.124),.014,16)
    rod(trim,at(.044*s,-.004,-.078),at(.112*s,.012,-.053),.01)
    panel(metal,rect(.118*s,.032,.026,.065,.007),raised(at,-.058),.008)
    mark(at,.118*s,.051,-.049,.011,trim)
    if(s<0)tile(trim,at,-.049,.118*s,.051,.002,.011,.0008)
  }
  const shifter=face(-.486,.759,.25,.232)
  panel(black,rect(.016,0,.156,.041,.008),shifter,-.048)
  for(let i=-1;i<=1;i++)mark(shifter,.011,i*.011,.003,.008)
  tile(blue,shifter,.003,-.003,.003,.011,.006)
  rod(metal,shifter(-.069,0,-.022),shifter(-.045,0,-.022),.022,22)
  rod(black,shifter(-.071,0,-.022),shifter(-.069,0,-.022),.017,20)
  for(let i=0;i<18;i++){
    const a=i*tau/18,y=.022*Math.sin(a),d=-.022+.022*Math.cos(a)
    rod(trim,shifter(-.067,y,d),shifter(-.047,y,d),.0007,5)
  }
}

function climate(c){
  const {panel,tile,mark,rod,metal,trim,blue,red,ink,black,knob}=c
  const at=face(-.557,.713,0,.359)
  const shape=[[-.158,.064],[.156,.064],[.141,.002],[.12,-.042],[.102,-.053],
    [-.117,-.053],[-.134,-.042]]
  panel(trim,shape,at,-.107)
  panel(black,shape.map(([z,y])=>[z*.972,y*.942]),raised(at,.003))
  panel(red,[[-.013,.032],[0,.053],[.013,.032]],raised(at,.006))
  for(const s of sides){
    knob(at,.131*s,.041,.01,.003)
    for(let i=0;i<4;i++){
      const u=s*(.035+.022*i)
      tile(metal,at,.005,u,.035,.021,.006)
      mark(at,u,.046,.006,.012)
    }
    knob(at,.093*s,-.011,.017,.004)
    for(let i=-3;i<=3;i++){
      const a=1.571+i*.448
      const p=r=>at(.093*s+Math.cos(a)*r,-.011+Math.sin(a)*r,.006)
      rod(i<0?red:blue,p(.023),p(.026),.0011,5)
    }
    for(let j=0;j<3;j++)tile(ink,at,.005,s*.063,-.023+j*.009,.006,.003,.001)
  }
  for(let i=-2;i<=2;i++)for(const v of [-.027,-.008])mark(at,.022*i,v,.006,.012)
}

function consoleBridge(c){
  const {begin,skin,box,rod,panel,tile,trim,pad,metal,black,dark,seal,blue}=c
  begin('Console and selector',[.136,.682,.056],'cab')
  // Rising passenger-side rail and open storage below the climate
  // panel. The SEL bin is unpowered, with the ports on the bulkhead.
  const flank=[[-.62,.389],[-.619,.708],[-.579,.746],[-.537,.689],[-.457,.556],
    [-.275,.563],[-.207,.578],[.127,.594],[.222,.597],[.225,.346],[-.515,.334]]
  for(const s of sides){
    panel(trim,flank,(x,y,d)=>[x,y,s*(.116+d)],.013)
    const top=flank.slice(1,9)
    skin(s<0?metal:pad,[.115,.12,.13].map(z=>top.map(([x,y])=>[x,y+(z===.12?.004:.001),s*z])))
  }
  box(trim,-.218,.393,0,.794,.121,.241,.026)
  box(trim,-.59,.561,0,.125,.258,.228,.014)
  const ports=face(-.51,.604,0,.318)
  panel(trim,rect(0,0,.232,.102,.012),ports,-.043)
  tile(dark,ports,.002,0,0,.159,.047,.007)
  for(const z of [.055,-.008]){
    tile(metal,ports,.004,z,.006,.016,.008)
    tile(black,ports,.005,z,.006,.013,.005)
    tile(blue,ports,.006,z,.006,.008,.002,.0007)
  }
  tile(trim,ports,.004,.025,0,.018,.024)
  tile(metal,ports,.005,.025,.001,.01,.006)
  rod(black,ports(-.05,0,.003),ports(-.05,0,.009),.017,18)
  const top=(x,z,d=0)=>[x,.554+d,z]
  box(trim,-.395,.496,0,.242,.08,.231,.012)
  tile(dark,top,-.017,-.4,0,.216,.216,.013)
  for(let i=-6;i<=6;i++)tile(seal,top,-.016,-.4,i*.014,.193,.004,.001)
  // Offset tandem cup wells share a central gap and spring fingers.
  const cup=-.052
  const cut=[[-.139,.044],[-.164,.038],[-.179,.02],[-.182,-.012],[-.171,-.034],[-.145,-.045],
    [-.117,-.044],[-.099,-.03],[-.08,-.03],[-.061,-.044],[-.036,-.044],[-.013,-.031],
    [-.003,-.012],[-.005,.018],[-.02,.038],[-.04,.044],[-.068,.04],[-.081,.029],
    [-.102,.029],[-.119,.041]].map(([x,z])=>[x,z+cup])
  panel(trim,rect(-.119,0,.323,.235,.01),top,0,[cut])
  const floor=(x,z)=>top(mix(-.092,x,.91),mix(cup,z,.89),-.086)
  skin(black,[close(cut).map(v=>top(...v)),close(cut).map(v=>floor(...v))])
  panel(dark,cut,floor)
  for(const x of [-.136,-.047])for(const s of sides){
    rod(trim,floor(x,cup+s*.04),top(x,cup+s*.032,-.012),.005,8)
  }
  const slots=(x,z,w,h)=>{
    tile(metal,top,.001,x,z,w,h,.007)
    tile(black,top,.002,x,z,w-.006,h-.006,.005)
  }
  slots(-.219,cup,.056,.102)
  slots(-.24,.058,.042,.089)
  for(const s of sides)tile(trim,top,.004,-.239,.058+.018*s,.022,.031)
  box(trim,.126,.491,0,.191,.183,.24,.014)
  box(pad,.123,.604,0,.198,.088,.248,.028)
  box(pad,-.084,.597,.067,.245,.086,.102,.028)
  const rear=face(.225,.432,0,.037)
  panel(trim,rect(0,0,.216,.152,.012),rear,-.022)
  for(const s of sides){
    tile(dark,rear,.001,s*.044,-.023,.053,.043)
    tile(metal,rear,.003,s*.044,-.019,.016,.009)
    tile(black,rear,.004,s*.044,-.019,.013,.006)
  }
}

export function sonataControls(c){
  const {panel,rod,ink,black,silver,trim}=c
  const pad=material('DN8 instrument pad',0x27282b,.096,.561)
  const dark=material('DN8 console pockets',0x07090b,.058,.715)
  const metal=material('Sonata satin controls',0xc3c2bf,.575,.272)
  const blue=material('Sonata blue display',0x367ad2,.129,.213,0x173858)
  const bronze=material('Sonata bronze display',0xb56548,.161,.24,0x46251b)
  const red=material('Sonata hazard',0xe33731,.154,.251,0x871414)
  const tile=(m,at,d,u,v,w,h,r=.002)=>panel(m,rect(u,v,w,h,r),raised(at,d))
  const mark=(at,u,v,d,w,m=ink)=>tile(m,at,d,u,v,w,.002,.0007)
  const disk=(m,at,u,v,d,h,r)=>rod(m,at(u,v,d),at(u,v,d+h),r,22)
  const knob=(at,u,v,r,d)=>{
    disk(black,at,u,v,d,.008,r+.003)
    disk(silver,at,u,v,d+.008,.009,r)
    disk(trim,at,u,v,d+.017,.003,r-.003)
    tile(ink,at,d+.021,u,v+r*.61,.0018,.004,.0008)
  }
  const cabin={...c,pad,dark,metal,blue,bronze,red,tile,mark,disk,knob}
  toeBoard(cabin)
  dashboard(cabin)
  wheel(cabin)
  consoleBridge(cabin)
}
