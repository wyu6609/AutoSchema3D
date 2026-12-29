import {FrontSide} from 'three'
import {material,seq,mix} from './bodyKit.js'

const sides=[-1,1]
function seats(c){
  const {part,skin,box,strip,rod,gun,leather,insert,black,accent,detail,
    frontX,rearX,track,config:{floor}}=c
  for(const rear of [true,false])for(const s of rear?[1,0,-1]:sides){
    const label=rear?['Right rear','Center rear','Left rear'][s+1]:s>0?'Driver':'Passenger'
    const z=rear?s*.454:s*track,x=rear?rearX:frontX,w=rear?(s?.269:.19):.251
    const h=rear?.497:.674,base=floor+.181
    part(label+' RS sport seat',[rear?.47:.052,.437,s*(rear?.603:.87)])
    box(black,x,floor+.077,z,.421,.121,2*w-.05,.027)
    for(const j of sides)box(gun,x,floor+.031,z+w*j*.67,.437,.052,.03)
    const cushion=(a,b)=>[x+a,base-.121*a+(rear?.024:.079)*Math.abs(b)**3,z+w*b]
    const back=(t,b,d=0)=>{
      const side=1-.324*Math.max(0,(t-.66)/.34)**1.6
      const bolster=(rear?.034:.082)*(1-t*.38)*Math.abs(b)**2.53
      return [x+.143+t*.135-bolster+d,base+t*h,z+b*w*side]
    }
    const sideCuts=[-1,-.938,-.834,-.682,-.562,-.4,-.21,0,.21,.4,.562,.682,.834,.938,1]
    const pan=[-.254,-.24,-.204,-.136,.03,.107,.181]
    skin(insert,pan.map(a=>sideCuts.map(b=>cushion(a,b))))
    skin(leather,[sideCuts.map(b=>cushion(-.254,b)),sideCuts.map(b=>[x-.256,base-.083,z+w*b])])
    const levels=[-.051,0,.224,.45,.711,.836,.957,1]
    skin(insert,levels.map(t=>sideCuts.map(b=>back(t,b))))
    skin(black,levels.map(t=>sideCuts.map(b=>back(t,b,.106))))
    for(const j of sides){
      const q=[.582,.727,.845,.936,1]
      const edge=pan.map(a=>cushion(a,j))
      skin(leather,[edge,edge.map(([u,,v])=>[u,floor+.096,v])])
      skin(leather,pan.map(a=>q.map(b=>cushion(a,b*j).map((p,i)=>p+(i===1?.003:0)))))
      skin(leather,levels.map(t=>q.map(b=>back(t,b*j,-.003))))
      skin(leather,levels.map(t=>[-.003,.041,.106].map(d=>back(t,j,d))))
      strip(accent,pan.map(a=>cushion(a,j*.603).map((v,i)=>v+(i===1?.005:0))),.0018)
      strip(accent,levels.map(t=>back(t,j*.597,-.006)),.002)
      rod(gun,back(.957,.24*j,.051),back(1.124,.24*j,.051),.008)
    }
    skin(leather,[-.003,.106].map(d=>sideCuts.map(b=>back(1,b,d))))
    box(leather,...back(1.123,0,.038),.13,rear?.122:.165,Math.min(w*1.36,.25),.058)
    if(rear)continue
    // Quilting follows the concave seat surface and tapers at the shoulders.
    // Split the cushion stitching along the centre seam. Contour each
    // shoulder bolster around the hexagonal insert.
    for(const j of sides){
      skin(leather,seq(15,t=>seq(9,v=>{
        const b=.535+.455*v
        return back(t,j*b,-.005-.075*Math.sin(v*Math.PI)**.6*Math.sin(t*Math.PI)**.64)
      })))
      skin(leather,seq(13,t=>seq(8,v=>{
        const [a,b,d]=cushion(mix(-.245,.112,t),j*(.573+.427*v))
        return [a,b+.005+.042*Math.sin(v*Math.PI)**.6*Math.sin(t*Math.PI)**.48,d]
      })))
      box(gun,x-.041,floor+.125,z+j*.248,.109,.022,.016,.007)
      rod(gun,[x+.101,floor+.118,z+j*.236],[x+.101,floor+.118,z+j*.26],.031,16)
    }
    const pitch=detail>1?.047:.071
    for(let j=0;j<Math.floor(h*.84/pitch);j++){
      for(let i=-2;i<=2;i++){
        const u=(i+.5*(j%2))*pitch
        if(Math.abs(u)>w*.44)continue
        strip(black,seq(6,t=>{
          const a=t*2*Math.PI+Math.PI/6
          return back(.079+(.865*j+.577*Math.sin(a))*pitch/h,(u+.577*pitch*Math.cos(a))/w,-.003)
        }),.0019,4)
      }
    }
    if(detail>1)for(let j=0;j<7;j++)for(let i=-2;i<=2;i++){
      const u=(i+.5*(j%2))*pitch
      if(Math.abs(u)>w*.45)continue
      strip(black,seq(6,t=>{
        const a=t*2*Math.PI+Math.PI/6
        const p=cushion(-.193+(.865*j+.577*Math.sin(a))*pitch,(u+.577*pitch*Math.cos(a))/w)
        p[1]+=.003
        return p
      }),.00165,4)
    }
    const logo=(u,v)=>back(.854+v,u,-.007)
    strip(accent,[logo(-.21,-.028),logo(-.15,.027),logo(-.094,.027),logo(-.143,-.028)],.004)
    for(const path of [[[-.11,-.025],[-.07,.023],[.024,.023],[.002,0],[-.08,0],[0,-.024]],
      [[.195,.022],[.087,.022],[.067,0],[.155,0],[.137,-.024],[.032,-.024]]])
      strip(c.satin,path.map(p=>logo(...p)),.0027)
  }
}

function instruments(c){
  const {part,dash,y,track,box,strip,oval,patch,skin,black,trim,leather,gun,
    satin,screen,accent,lens,daylight,detail,frontX,config:{floor}}=c
  const pixel=material('RS display blue',0x68c7fa,0,.26,0x1265b9)
  const display=(u,v,d=0)=>[dash+.17-.21*v+d,y+v,-u]
  const rect=(m,x,v,w,h,d)=>patch(m,display,[[x-w/2,v-h/2],[x+w/2,v-h/2],[x+w/2,v+h/2],[x-w/2,v+h/2]],d,.002)
  part('Dashboard, vents and climate controls',[-.316,.512,0])
  box(leather,dash-.009,y-.119,0,.308,.204,1.537,.043)
  box(trim,dash+.05,y-.236,0,.211,.112,1.47,.034)
  box(gun,dash+.151,y-.11,-.377,.025,.13,.708,.017)
  for(const s of sides){
    box(trim,dash+.49,y-.2,s*.736,.857,.331,.071,.027)
    box(gun,dash+.41,y-.238,s*.678,.312,.061,.092,.019)
    box(satin,dash+.316,y-.118,s*.69,.141,.012,.016,.005)
    strip(accent,[[dash+.086,y-.076,s*.697],[dash+.454,y-.086,s*.697],[dash+.887,y-.097,s*.697]],.003)
  }
  const vents=[[-track-.248,.02,.121,.093],[-track+.247,.02,.118,.093],[.274,-.054,.147,.06],[.551,-.054,.373,.06]]
  for(const [u,v,w,h] of vents){
    const side=u<0?-1:1
    box(black,dash+.074,y+v,-u,.185,h+.012,w+.012,.012)
    const edge=[[u-.5*w,v-.5*h],[u+.5*w,v-.5*h],[u+.5*w,v+.155*h],[u+.5*w-.023,v+.5*h],[u-.5*w,v+.5*h]]
    patch(satin,display,edge,.014,.025)
    patch(black,display,edge.map(([a,b])=>[mix(u,a,.926),mix(v,b,.871)]),.017)
    for(let k=-1;k<=1;k++)rect(gun,u,v+.18*h*k,.852*w,.004,.021)
    rect(satin,u,v,w*.153,.008,.026)
    if(side<0)rect(accent,u,v-.415*h,w*.88,.003,.023)
  }
  for(let j=0;j<9;j++)rect(j===4?accent:satin,(j-4)*.028,-.216,.022,.016,.018)
  rect(black,0,-.241,.259,.022,.02)
  part('Virtual cockpit instruments and MMI display',[-.356,.617,.114])
  box(black,dash+.099,y+.016,track,.177,.158,.335,.027)
  const u=-track
  rect(screen,u,.019,Math.sqrt((12.3*.0254)**2-.128**2),.128,.041)
  // Tapered rows echo the RS Runway tachometer and shift indicator.
  for(const s of sides){
    for(let k=0;k<9;k++){
      const b=k/8
      rect(k>6?accent:pixel,u+s*(.098-.055*b),-.024+.086*b,.048-.028*b,.004,.045)
    }
    strip(daylight,[display(u+s*.069,-.021,.048),display(u+s*.024,.064,.048)],.0016)
  }
  oval(daylight,(x,v)=>display(x,v,.046),u,.009,.011,.022,.0028,.52)
  rect(black,0,-.115,.292,.166,.015)
  rect(screen,0,-.111,Math.sqrt((10.1*.0254)**2-.128**2),.128,.018)
  for(let j=0;j<3;j++){
    const x=(j-1)*.074
    oval(pixel,(u,v)=>display(u,v,.026),x,-.099,.027,.027,.0023)
    strip(accent,[display(x,-.099,.029),display(x-.019+j*.014,-.082,.029)],.0024)
    rect(daylight,x,-.151,.034,.004,.027)
    if(detail>1)for(let k=0;k<10;k++)rect(k<4+j?accent:gun,x+(k-4.5)*.006,-.138,.004,.004,.026)
  }
  part('Head-up display projector and lens',[-.369,.736,.467])
  box(black,dash-.061,y-.015,track,.138,.023,.218,.011)
  box(gun,dash-.06,y-.001,track,.111,.009,.186,.004)
  box(lens,dash-.06,y+.005,track,.078,.006,.148)
  // Winding faces the driver. The projected image disappears outside the glass.
  const projection=material('RS HUD projection',0xf0fbff,0,.5,0x9aefff,.88)
  projection.side=FrontSide
  const hud=(u,v)=>[dash+.148+1.31*v,y+.191+v,track-u]
  const segments=[[[-.009,-.013],[-.009,.013]],[[-.009,.013],[.009,.013]],
    [[.009,-.013],[.009,.013]],[[-.009,-.013],[.009,-.013]],[[.021,-.011],[.042,-.011]]]
  for(let j=0;j<7;j++)segments.push([[-.039+j*.012,.023],[-.03+j*.012,.023]])
  for(const [[u,v],[a,b]] of segments){
    const d=.00145/Math.hypot(a-u,b-v)
    skin(projection,[-d,d].map(r=>[hud(u-r*(b-v),v+r*(a-u)),hud(a-r*(b-v),b+r*(a-u))]))
  }
  part('S tronic selector and center console',[.033,.39,0])
  const cy=floor+.291
  box(leather,frontX-.039,cy-.13,0,.804,.218,.228,.031)
  box(black,frontX-.198,cy-.018,0,.462,.059,.206,.021)
  box(gun,frontX-.204,cy+.015,0,.182,.014,.112,.009)
  box(satin,frontX-.214,cy+.039,0,.088,.051,.046,.012)
  box(black,frontX-.207,cy+.057,0,.07,.024,.044,.009)
  for(let k=0;k<4;k++)box(k===0?accent:daylight,frontX-.255+.028*k,cy+.024,.042,.01,.004,.008)
  // Offset the audio touch wheel and red start button to either side of the toggle.
  for(const [z,r,m] of [[.071,.018,accent],[-.069,.026,black]]){
    const x=frontX-.332
    c.rod(m,[x,cy+.011,z],[x,cy+.021,z],r,22)
    oval(satin,(a,b)=>[a,cy+.021,b],x,z,r,r,.002)
    oval(daylight,(a,b)=>[a,cy+.022,b],x,z,.007,.007,.001)
  }
  box(trim,frontX+.029,cy-.007,0,.208,.023,.148,.011)
  for(const x of [frontX-.019,frontX+.077]){
    c.rod(black,[x,cy+.003,0],[x,cy+.006,0],.04,26)
    oval(gun,(a,b)=>[a,cy+.006,b],x,0,.041,.041,.003)
  }
  box(leather,frontX+.232,cy+.006,0,.199,.097,.177,.037)
}

function controls(c){
  const {part,strip,box,rod,oval,gun,satin,accent,leather,rubber,trim,black,
    dash,y,track,base,config:{floor}}=c
  part('Flat-bottom steering wheel, paddles and column',[-.156,.518,.53])
  const at=(u,v,d=0)=>[dash+.356-.292*v+d,y-.104+v+.292*d,track-u]
  const joint=[dash+.047,floor+.365,track]
  rod(gun,[base-.106,floor+.173,.271],joint,.019)
  rod(trim,joint,at(0,0),.038,15)
  const ring=(angle,d=0)=>at(Math.cos(angle)*.175,Math.max(-.139,Math.sin(angle)*.17),d)
  strip(leather,seq(56,t=>ring(t*2*Math.PI)),.0198,10)
  strip(accent,seq(56,t=>ring(t*2*Math.PI,.019)),.0018)
  for(const s of sides){
    strip(trim,[at(s*.036,0),at(s*.164,.019)],.026)
    strip(satin,[at(s*.023,-.14),at(s*.047,-.054),at(s*.127,-.016),at(s*.147,.019)],.007)
    strip(gun,[at(s*.022,-.14),at(s*.026,-.061),at(0,0)],.017)
    box(black,...at(s*.105,.003,.023),.017,.038,.059,.008)
    for(let j=-1;j<=1;j++)box(satin,...at(s*.105+j*.014,.008,.035),.005,.012,.008)
    strip(satin,[at(s*.129,-.017,-.047),at(s*.126,.07,-.047)],.012)
    rod(gun,at(s*.02,0,-.092),at(s*.186,.037,-.082),.012)
  }
  box(leather,...at(0,0,.011),.074,.128,.151,.035)
  for(let j=-1.5;j<2;j++)oval(satin,(u,v)=>at(u,v,.055),j*.0138,.002,.009,.009,.0019)
  box(accent,...at(0,-.123,.023),.008,.014,.039)
  for(const [label,z,w,h] of [['Accelerator',track-.125,.055,.138],['Brake',track+.012,.102,.076]]){
    part(label+' pedal',[-.145,-.186,z+.17])
    const x=base+.189,py=floor+.129
    strip(gun,[[base+.078,floor+.369,z],[x-.062,py+.112,z],[x,py,z]],.012)
    box(satin,x,py,z,.026,h,w,.008)
    for(let i=-2;i<=2;i++)box(rubber,x+.014,py+.188*h*i,z,.008,.007,w-.01)
  }
}

export function interior(c){
  seats(c)
  instruments(c)
  controls(c)
}
