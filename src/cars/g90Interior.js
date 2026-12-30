import {rearConsole} from './f90RearConsole.js'
import {FrontSide} from 'three'
import {material,seq,mix} from './bodyKit.js'

const sides=[-1,1]
const loop=points=>[...points,points[0]]
const tau=Math.PI*2

// The shape of the shoulder wings and contrast inserts follows the two-tone
// multifunction seats. Section dimensions are estimated from the cabin photos.
export function seats(c,rearOnly=false){
  const {part,rod,box,skin,strip,leather,insert,gun,black,satin,led,accent,daylight,
    frontX,rearX,track,detail,config:{floor}}=c
  for(const back of rearOnly?[true]:[false,true])for(const side of back?[-1,0,1]:sides){
    const middle=!side
    if(middle&&c.design?.coupe)continue
    const x=back?rearX:frontX,z=side*(back ? .473:track)
    const name=back?['Right rear','Centre rear','Left rear'][side+1]:side>0?'Driver':'Passenger'
    part(name+' seat',[back ? .388:-.091,middle ? .586:.369,side*(back ? .687:.848)])
    const w=middle ? .194:back ? .275:.269
    for(const s of sides)box(gun,x,floor+.021,z+s*w*.67,.405,.042,.035)
    box(black,x,floor+.08,z,.407,.117,1.59*w,.028)
    // Centre cushion, raised outer thighs and stitched piping.
    const pan=(a,b)=>[x+a,floor+.224-.109*a-.062*Math.max(0,(-a-.191)/.09)**2+
      (middle?0:.048)*Math.abs(b)**3,z+w*b]
    const sections=[-.277,-.245,-.222,-.177,-.096,.097,.21]
    skin(insert,sections.map(a=>seq(14,t=>pan(a,2*t-1))))
    skin(leather,sections.map(a=>[-1,1].map(b=>[x+a,floor+.12,z+w*b])))
    for(const s of sides){
      const edge=sections.map(a=>pan(a,s))
      skin(insert,[edge,edge.map(([px,,pz])=>[px,floor+.12,pz])])
      const face=seq(14,t=>pan(s<0?sections[0]:sections.at(-1),2*t-1))
      skin(insert,[face,face.map(([px,,pz])=>[px,floor+.12,pz])])
      strip(leather,sections.map(a=>pan(a,s*.672)),.0025)
    }
    const height=back ? .542:.587
    const px=t=>x+.144+.118*t
    const profile=back?[[0,.98],[.18,1],[.71,.99],[.96,.923],[1,.89]]:
      [[0,.85],[.07,.97],[.38,1],[.58,.887],[.76,1.01],[.87,.99],[.955,.733],[1,.467]]
    const front=(t,b)=>{
      const breadth=profile.findIndex(([k])=>k>=t)
      const [t0,w0]=profile[Math.max(0,breadth-1)],[t1,w1]=profile[breadth]
      const width=mix(w0,w1,t1===t0?0:(t-t0)/(t1-t0))
      const support=(middle ? .005:back ? .04:.098)*Math.sin(Math.PI*Math.abs(b)*.835)**5
      return [px(t)-.049-support,floor+.207+t*height,z+b*w*width]
    }
    const rear=(t,b)=>[px(t)+.061-.067*b*b,floor+.207+t*height,front(t,b)[2]]
    const edge=t=>back ? .611:.376+.243*t
    const rows=profile.map(([t])=>t)
    const sweep=(f,a,b,n=5)=>rows.map(t=>seq(n,u=>f(t,mix(a(t),b(t),u))))
    skin(leather,sweep(rear,()=>-1,()=>1,10))
    skin(middle?insert:leather,sweep(front,t=>-edge(t),edge,10))
    for(const s of sides){
      skin(insert,sweep(front,t=>s*edge(t),()=>s))
      skin(insert,rows.map(t=>[front(t,s),rear(t,s)]))
      strip(satin,rows.map(t=>front(t,s*edge(t))),.002,4)
      if(detail>1&&!middle)strip(insert,rows.map(t=>front(t,s*(edge(t)-.032))),.0012,4)
    }
    for(const t of [0,1])skin(leather,[front,rear].map(f=>seq(16,i=>f(t,2*i-1))))
    const neck=floor+.207+height
    for(const s of sides)rod(satin,[px(1),neck,z+s*.061],[px(1),neck+.064,z+s*.061],.007)
    box(leather,px(1),neck+.11,z,.153,.192,middle ? .204:.252,.057)
    box(insert,px(1)-.047,neck+.102,z,.083,.179,middle ? .16:.209,.04)
    if(!back){
      box(black,px(1)-.06,neck+.004,z,.052,.068,.151,.02)
      for(const [i,m] of [accent,gun,led].entries()){
        const b=z-.034+i*.008
        rod(m,[px(1)-.087,neck-.006,b],[px(1)-.087,neck+.013,b+.008],.0035,5)
      }
      const glyph=(a,b)=>[px(1)-.087,neck+b*.01,z+a*.01]
      strip(daylight,[[0,-.7],[.65,1],[1.05,.03],[2,1],[1.6,-.7]].map(p=>glyph(...p)),.0016)
      strip(daylight,[[2.1,-.7],[3.2,-.7],[3.4,.08],[2.5,.08],[2.7,1],[3.8,1]].map(p=>glyph(...p)),.0016)
      box(black,x+.049,floor+.235,z-side*.295,.059,.102,.032,.01)
      box(led,x+.049,floor+.286,z-side*.295,.043,.011,.02)
    }
  }
}

// Physical 3D strokes stay sharp in close-up and need no external font or map.
export function instruments(c){
  const {part,box,strip,skin,black,leather,gun,satin,trim,screen,accent,led,
    day,nav,dash,y,track,detail,frontX,base,config:{floor}}=c
  const glyph=(mat,p,segments,width=.0016)=>{
    for(const path of segments)strip(mat,path.map(([u,v])=>p(u,v)),width,5)
  }
  const zero=[loop([[-.006,-.011],[.006,-.011],[.006,.011],[-.006,.011]])]
  const park=[[[-.006,-.011],[-.006,.011],[.006,.011],[.006,.001],[-.006,.001]]]
  part('Dashboard and air vents',[-.318,.519,0])
  for(const s of sides)box(trim,base+.034,(floor+y)/2,.654*s,.056,y-floor,.28,.008)
  box(leather,dash-.018,y-.111,0,.31,.187,1.61,.05)
  box(trim,dash+.038,y-.219,0,.214,.115,1.524,.035)
  box(gun,dash+.145,y-.178,-.392,.014,.006,.593)
  for(const z of [-.694,.033,.697]){
    box(black,dash+.136,y-.097,z,.036,.051,.219,.01)
    for(const t of [-.012,0,.012])box(gun,dash+.154,y-.097+t,z,.008,.004,.212)
    box(satin,dash+.158,y-.093,z,.008,.009,.047)
  }
  // A single faceted light guide crosses the instrument panel and both doors.
  const crystal=(path,s)=>{
    if(c.ambient)return c.ambient(path)
    const widths=[-.018,.006,.018]
    skin(s,widths.map(v=>path.map(([a,h,b])=>[a,h+v,b])))
    strip(satin,path.map(([a,h,b])=>[a,h-.022,b]),.003)
    for(let n=1;n<path.length;n++){
      const [x,h,z]=path[n], [x0,h0,z0]=path[n-1]
      if(!(n%2))skin(nav,[[[x,h+.017,z],[x0,h0-.007,z0]],
        [[x+.001,h-.017,z],[x0+.001,h0-.017,z0]]])
    }
  }
  crystal(seq(38,t=>[dash+.159+.09*(t-.5)**2,y-.059+.012*Math.sin(2*t*Math.PI),mix(-.791,.791,t)]),nav)
  for(const s of sides){
    part((s>0?'Driver':'Passenger')+' front door card',[-.22,.31,1.11*s])
    const z=.816*s
    box(leather,frontX,y-.224,z,1.059,.363,.053,.022)
    box(trim,frontX,y-.239,z-.039*s,.577,.072,.091,.022)
    box(satin,dash+.358,y-.133,z-.039*s,.167,.029,.018,.009)
    crystal(seq(18,t=>[dash+.177+.627*t,y-.061-.047*t,s*(.785-.008*Math.sin(t*Math.PI))]),accent)
  }
  const curve=(z,v,d=0)=>[dash+.151+.183*(z-track)**2-.129*v+d,y+.06+v,z]
  part('BMW Curved Display',[-.07,.683,.137])
  const fill=(m,f,x0,x1,y0,y1,d=.006,n=1)=>skin(m,[y0,y1].map(y=>seq(n,t=>f(mix(x0,x1,t),y,d))))
  // Measured diagonals constrain each panel. The screen aspect is inferred.
  fill(black,curve,-.115,.576,-.094,.083,0,24)
  fill(black,curve,-.115,.576,-.094,.083,-.019,24)
  for(const z of [-.115,.576])skin(black,[-.019,0].map(d=>[-.094,.083].map(v=>curve(z,v,d))))
  for(const v of [-.094,.083])skin(black,[-.019,0].map(d=>seq(24,t=>curve(mix(-.115,.576,t),v,d))))
  for(const [z,inches] of [[.406,12.3],[.075,14.9]]){
    const halfWidth=Math.sqrt((inches*.0254)**2-.132**2)/2
    fill(screen,curve,z-halfWidth,z+halfWidth,-.068,.064,.003,18)
  }
  glyph(day,(a,b)=>curve(.491-a,b,.009),zero)
  glyph(day,(a,b)=>curve(.315-a,b,.009),park)
  for(const s of sides){
    const z=.406+s*.114
    strip(s>0?nav:led,[[z,-.049],[z+.013*s,-.028],[z+.013*s,.024],[z,.049],[z-.028*s,.049]]
      .map(([a,b])=>curve(a,b,.009)),.002)
    if(detail>1)for(let i=0;i<10;i++)fill(day,curve,z+s*.004,z+s*.01,-.024+i*.006,-.023+i*.006,.011)
  }
  for(let i=0;i<12;i++)fill(i>=9?led:nav,curve,.357+.008*i,.363+.008*i,.05,.056,.008)
  glyph(day,(a,b)=>curve(a,b,.008),[[[.377,-.039],[.403,.026]],[[.431,-.039],[.408,.026]]],.00095)
  fill(gun,curve,.049,.229,-.044,.054,.006,6)
  glyph(satin,(a,b)=>curve(a,b,.008),[[[.092,-.043],[.129,.009],[.125,.052]],
    [[.219,.048],[.138,.012],[.096,-.007],[.052,.003]],[[.184,-.043],[.18,.053]]],.002)
  glyph(nav,(a,b)=>curve(a,b,.012),[[[.164,-.041],[.129,.009],[.081,.036]]],.0035)
  for(let i=0;i<3;i++)fill(i===2?led:nav,curve,-.077,.024-i*.021,.033-i*.026,.04-i*.026,.008,3)
  for(let i=0;i<10;i++)fill(i%4?day:nav,curve,-.073+i*.032,-.056+i*.032,-.059,-.054,.008)
  part('M head-up display and projector',[-.375,.818,.445])
  box(black,dash-.021,y-.015,track,.156,.012,.229,.004)
  box(gun,dash-.021,y-.007,track,.107,.004,.199)
  // Front-facing ribbons show the virtual image only from inside the cabin.
  const light=(color,glow)=>{
    const m=material('M View projection',color,.01,.1,glow,.8)
    m.side=FrontSide
    return m
  }
  const hud=light(0xecffff,0x91daff),cold=light(0x4592eb,0x4682f0),hot=light(0xfe2228,0xe10306)
  const virtual=(a,b)=>[dash+.126+1.49*b,y+.198+b,track-a]
  const ribbon=(m,path)=>{
    for(let j=1;j<path.length;j++){
      const [u,v]=path[j-1],[a,b]=path[j]
      const d=.0014/Math.hypot(a-u,b-v)
      skin(m,[-d,d].map(k=>[[u,v],[a,b]].map(([x,y])=>virtual(x-k*(b-v),y+k*(a-u)))))
    }
  }
  ribbon(hud,zero[0])
  ribbon(hud,[[.026,-.01],[.044,-.01],[.052,.002],[.052,.01]])
  for(let i=0;i<9;i++)ribbon(i<7?cold:hot,[[-.042+i*.01,.021],[-.035+i*.01,.021]])
}

export function controls(c){
  const {part,box,rod,strip,panel,skin,daylight,black,rubber,gun,leather,
    accent,led,satin,dash,y,track,base,frontX,config:{floor}}=c
  part('Centre console and shifter',[.039,.46,-.03])
  box(leather,frontX,y-.515,0,1.021,.317,.256,.049)
  box(black,frontX-.18,y-.352,0,.452,.024,.24,.01)
  box(leather,frontX+.215,y-.319,0,.352,.127,.268,.047)
  for(const s of sides)strip(satin,[[frontX-.432,y-.337,s*.119],[frontX+.027,y-.337,s*.119]],.004)
  const x=frontX-.089,h=y-.337
  rod(satin,[x,h,-.043],[x,h+.021,-.043],.042,24)
  rod(black,[x,h+.021,-.043],[x,h+.024,-.043],.039,24)
  rod(led,[x-.188,h,.063],[x-.188,h+.008,.063],.016,16)
  rod(satin,[x-.112,h+.013,-.064],[x-.112,h+.013,-.032],.012)
  if(c.selector)c.selector(x-.085,h,.053)
  else{
    box(black,x-.085,h+.028,.053,.063,.064,.046,.012)
    box(satin,x-.077,h+.061,.053,.046,.005,.044)
  }
  for(let i=0;i<4;i++)box(gun,x-.009+i*.021,h+.004,.043,.018,.007,.059)
  part('Steering wheel and intermediate shaft',[-.193,.634,.53])
  // The lower intermediate shaft ends at the existing rack's universal joint.
  const rim=(u,v,d=0)=>[dash+.333-.292*v+d,y-.129+v+.292*d,track-u]
  const joint=[dash+.047,floor+.365,track]
  rod(black,joint,rim(0,0,-.02),.042)
  rod(gun,[base-.106,floor+.173,.271],joint,.018,12)
  strip(leather,seq(56,t=>rim(.174*Math.cos(tau*t),Math.max(c.roundRim?-.167:-.148,.167*Math.sin(tau*t)))),.0215,10)
  if(!c.roundRim)rod(led,rim(-.007,.167),rim(.007,.167),.0225,12)
  for(const s of sides){
    const side=(u,v,d=0)=>rim(s*u,v,d)
    const spoke=[[.04,.021],[.165,.027],[.157,-.025],[.06,-.031]]
    const cut=[[.088,-.017],[.146,-.013],[.146,-.022],[.087,-.025]]
    panel(satin,spoke,side,.014,[cut])
    panel(black,[[.064,.021],[.145,.023],[.137,-.01],[.068,-.011]],(u,v,d)=>side(u,v,d+.014),.006)
    for(let j=0;j<3;j++)rod(daylight,side(.075+.021*j,.006,.021),side(.084+.021*j,.006,.021),.0017,5)
    strip(satin,[side(.049,-.028),side(.026,-.082),side(.019,c.roundRim?-.166:-.148)],.01)
    panel(led,[[.077,.023],[.079,.05],[.104,.053],[.114,.028]],side,.015)
    if(!c.design?.manual){
      const paddle=(u,v,d)=>side(u,v,d-.041)
      panel(black,[[.074,-.027],[.107,-.024],[.129,.061],[.093,.101],[.087,.081]],paddle,.008)
      rod(led,paddle(.095,.071,.009),paddle(.109,.071,.009),.0016)
      if(s>0)rod(led,paddle(.102,.064,.009),paddle(.102,.078,.009),.0016)
    }
    rod(gun,rim(.042*s,0,-.087),rim(.188*s,.026,-.089),.014)
  }
  rod(leather,rim(0,0,-.031),rim(0,0,.035),.068,26)
  rod(satin,rim(0,0,.034),rim(0,0,.038),.023,24)
  rod(black,rim(0,0,.038),rim(0,0,.04),.021,24)
  for(let n=0;n<4;n++)skin(n%2?daylight:accent,[0,.016].map(r=>seq(5,t=>{
    const a=(n+t)*Math.PI/2
    return rim(r*Math.cos(a),r*Math.sin(a),.041)
  })))
  const pedals=[['Accelerator',track-.128,.057,.166],['Brake',track+.013,.105,.073]]
  if(c.design?.manual)pedals.push(['Clutch',track+.142,.075,.073])
  for(const [name,z,width,length] of pedals){
    const brake=name!=='Accelerator'
    part(name+' pedal',[-.179,-.146,z+.211])
    const px=base+.23,py=floor+(brake ? .15:.09)
    if(brake)strip(gun,[[base+.075,floor+.36,z],[px-.066,py+.113,z],[px,py,z]],.012)
    else rod(gun,[px+.027,floor+.009,z-width*.5],[px+.027,floor+.009,z+width*.5],.009)
    const foot=(u,v,d=0)=>[px-.35*v+d,py+v,z+u]
    panel(satin,[[-width/2,-length/2],[width/2,-length/2],[width/2,length/2],[-width/2,length/2]],foot,.013)
    for(let j=0;j<(brake?4:8);j++){
      const h=-length/2+.011+.019*j
      rod(rubber,foot(-width*.41,h,.013),foot(width*.41,h,.013),.0045,6)
    }
  }
}

export function interior(c){
  rearConsole(c,'g90')
  seats(c)
  instruments({...c,day:material('Display pixels',0xc5eaff,0,.1,0xbce7ff),
    nav:material('M blue lighting',0x3274dd,.22,.2,0x144db3)})
  controls(c)
}
