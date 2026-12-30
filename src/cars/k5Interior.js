import {seq,material} from './bodyKit.js'

const sides=[-1,1]
function buckets(c){
  const {part,track,box,rod,skin,strip,gun,leather,insert,accent,black,
    frontX,rearX,config:{floor}}=c
  for(const rear of [false,true])for(const s of rear?[-1,0,1]:sides){
    const label=rear?['Right rear','Center rear','Left rear'][s+1]:s>0?'Driver':'Passenger'
    part(label+(rear?' bench seat':' GT sport seat'),[rear?.507:.04,.426,s*(rear?.65:.86)])
    const x=rear?rearX:frontX,y=floor+.182,z=rear?s*.45:s*track
    const w=rear?(s?.255:.196):.269,h=rear?.492:.61
    const seat=(u,v,d=0)=>[x+u,y-.091*u+d+Math.abs(v)**2*(rear?.021:.062),z+v*w]
    const back=(u,v,d=0)=>{
      const taper=1-.24*Math.max(0,(u-.727)/.273)**1.71
      const flared=(rear?.027:.08)*Math.sin(Math.PI*u)**.65*v*v
      return [x+.147+.142*u-flared+d,y+h*u,z+v*w*taper]
    }
    const levels=[0,.117,.244,.498,.608,.714,.811,.92,.977,1]
    const pan=[-.251,-.187,-.104,.005,.089,.154]
    const cuts=[-1,-.897,-.742,-.604,-.42,-.21,0,.21,.42,.604,.742,.897,1]
    box(black,x,floor+.078,z,.427,.136,w*2-.023,.026)
    skin(insert,pan.map(u=>cuts.map(v=>seat(u,v))))
    skin(insert,levels.map(u=>cuts.map(v=>back(u,v))))
    skin(leather,levels.map(u=>cuts.map(v=>back(u,v,.117))))
    skin(leather,[-.097,0].map(d=>cuts.map(v=>seat(pan[0],v,d))))
    skin(leather,[0,.117].map(d=>cuts.map(v=>back(1,v,d))))
    for(const j of sides){
      const a=[.58,.692,.811,.957,1]
      skin(leather,levels.map(u=>a.map(v=>back(u,j*v,-.003))))
      skin(leather,pan.map(u=>a.map(v=>seat(u,j*v,.003))))
      skin(leather,levels.map(u=>[-.003,.117].map(d=>back(u,j,d))))
      skin(leather,pan.map(u=>[-.104,.003].map(d=>seat(u,j,d))))
      strip(accent,levels.map(u=>back(u,j*.985,-.008)),.002)
      strip(accent,pan.map(u=>seat(u,j*.928,.008)),.002)
      rod(gun,back(1,.253*j,.051),back(1,.253*j,.051).map((n,i)=>i===1?n+.11:n),.008)
      if(!rear){
        // Contoured thigh and shoulder bolsters with a seam around each pad.
        skin(leather,seq(13,t=>seq(9,l=>{
          const u=.055+t*.81,v=j*(.591+.407*l)
          return back(u,v,-.004-.067*Math.sin(l*Math.PI)**.55*Math.sin(t*Math.PI)**.62)
        })))
        skin(leather,seq(12,t=>seq(8,l=>{
          const u=-.248+t*.37,v=j*(.58+.41*l)
          return seat(u,v,.004+.046*Math.sin(l*Math.PI)**.6*Math.sin(t*Math.PI)**.52)
        })))
        box(gun,x,floor+.026,z+.187*j,.451,.04,.025,.005)
        strip(black,levels.slice(0,7).map(u=>back(u,j*.58,-.005)),.004)
      }
      if(s){
        strip(accent,levels.slice(0,7).map(u=>back(u,j*.031,-.004)),.0026)
        strip(accent,pan.map(u=>seat(u,j*.031,.004)),.0026)
      }
    }
    const cap=back(1,0,.038)
    box(leather,cap[0],cap[1]+.108,z,.131,.166,.254,.057)
    strip(black,cuts.map(v=>back(.811-.078*v*v,v,-.006)),.004)
    if(!rear){
      for(const mark of [[[-.002,.018],[-.054,.018],[-.064,-.012],[-.019,-.012],[-.013,.001],[-.041,.001]],
        [[.003,.018],[.054,.018]],[[.031,.018],[.021,-.012]]]){
        strip(accent,mark.map(([v,u])=>back(.895+u,v/w,-.006)),.0025)
      }
      box(gun,x-.036,floor+.105,z+s*.264,.1,.023,.025,.006)
      rod(gun,[x+.073,floor+.128,z+s*.24],[x+.073,floor+.128,z+s*.271],.022)
    }
  }
}

function dashboard(c){
  const {part,dash,y,track,strip,box,patch,rod,black,gun,satin,leather,trim,screen,daylight,accent,red}=c
  const text=material('Amber instrument dials',0xffb34f,.04,.29,0xc4620e)
  const blue=material('Map route',0x47a5e3,.08,.3,0x0458aa)
  part('Dashboard and dual climate controls',[-.317,.53,0])
  box(leather,dash-.017,y-.133,0,.314,.24,1.519,.045)
  box(trim,dash+.052,y-.238,0,.21,.101,1.46,.026)
  box(gun,dash+.139,y-.111,-.429,.041,.094,.619,.019)
  box(satin,dash+.149,y-.042,0,.009,.01,1.463,.003)
  for(const z of [-.651,-.096,.096,.651]){
    const w=Math.abs(z)>.41?.132:.149
    box(black,dash+.15,y-.069,z,.057,.049,w,.01)
    for(const d of [-.012,0,.012])box(gun,dash+.18,y-.069+d,z,.008,.004,w-.009)
    box(satin,dash+.186,y-.07,z,.011,.008,.034,.003)
  }
  box(black,dash+.167,y-.123,0,.024,.049,.329,.011)
  for(const s of sides){
    const z=s*.141
    rod(satin,[dash+.18,y-.122,z],[dash+.193,y-.122,z],.018,16)
    rod(black,[dash+.19,y-.122,z],[dash+.196,y-.122,z],.014,16)
    box(trim,dash+.556,y-.179,s*.734,1.028,.31,.06,.021)
    box(leather,dash+.491,y-.206,s*.695,.431,.077,.108,.028)
    box(satin,dash+.352,y-.106,s*.692,.124,.014,.016,.006)
    strip(gun,[[dash+.134,y-.033,s*.704],[dash+.331,y-.057,s*.693],[dash+.948,y-.072,s*.709]],.009)
  }
  for(let i=-5;i<=5;i++)box(i===0?red:daylight,dash+.181,y-.121,i*.021,.004,.006,.011)
  strip(red,[[.012,-.076],[0,-.057],[-.012,-.076],[.012,-.076]].map(([z,v])=>[dash+.18,y+v,z]),.002)
  part('Curved cockpit instruments and navigation display',[-.357,.632,.16])
  const face=(u,v,d=0)=>[dash+.145-.181*v+.26*(u+.313)**2+d,y+.053+v,-u]
  const rectangle=(m,u,v,w,h,d)=>patch(m,face,[[u-w/2,v-h/2],[u+w/2,v-h/2],[u+w/2,v+h/2],[u-w/2,v+h/2]],d,.003)
  rectangle(black,-track/2,0,track+.318,.162,.006)
  box(trim,dash+.092,y+.027,track/2,.078,.124,track+.316,.017)
  const height=.126,width=Math.sqrt((12.3*.0254)**2-height**2)
  for(const u of [-track,0])rectangle(screen,u,0,width,height,.016)
  for(const s of sides){
    const u=-track+s*.082
    const dial=(a,r,d)=>face(u+r*Math.cos(a),r*Math.sin(a),d)
    strip(text,seq(22,t=>dial(-.77+4.677*t,.046,.021)),.0051)
    for(let i=0;i<=12;i++){
      const a=-.77+4.677*i/12
      strip(daylight,[dial(a,.036,.024),dial(a,.041,.024)],.001)
    }
    strip(satin,[dial(0,0,.025),dial(3.92,.034,.025)],.0016)
    rectangle(daylight,u,-.021,.017,.003,.026)
  }
  rectangle(gun,-track,0,.028,.054,.021)
  rectangle(daylight,-track,.021,.024,.008,.024)
  for(const d of [-1,1])strip(satin,[face(-track+.034*d,-.041,.021),face(-track+.014*d,.044,.021)],.0015)
  for(let i=-2;i<3;i++){
    const u=i*.033
    strip(gun,[face(u-.028,-.059,.021),face(u+.042,.059,.021)],.0015)
    strip(gun,[face(-.129,.022*i,.021),face(.128,.022*i-.013,.021)],.0015)
  }
  strip(blue,[[-.084,-.046],[-.061,-.011],[.017,-.013],[.036,.022],[.105,.027]].map(p=>face(...p,.025)),.0035)
  rectangle(accent,.105,.027,.011,.011,.028)
}

function controls(c){
  const {part,dash,base,track,frontX,y,strip,box,rod,oval,black,rubber,trim,satin,gun,
    accent,leather,daylight,config:{floor}}=c
  part('D-shaped steering wheel, paddles and column',[-.135,.509,.515])
  const hub=(u,v,d=0)=>[dash+.38-.282*v+d,y-.117+v+.282*d,track-u]
  const bend=[dash+.047,floor+.345,track]
  rod(gun,[base-.106,floor+.173,.271],bend,.019)
  rod(trim,bend,hub(0,0),.036,16)
  const rim=(r,d)=>seq(64,t=>hub(Math.cos(2*Math.PI*t)*r,Math.max(-.143,Math.sin(2*Math.PI*t)*r),d))
  strip(leather,rim(.173,0),.019,10)
  strip(accent,rim(.165,.0165),.0013)
  for(const s of sides){
    strip(trim,[hub(0,0),hub(.162*s,.017)],.027)
    strip(satin,[hub(.141*s,-.014),hub(.075*s,-.026),hub(.043*s,-.069),hub(.023*s,-.142)],.008)
    strip(gun,[hub(.038*s,-.042),hub(.013*s,-.136)],.016)
    box(black,...hub(.107*s,.004,.02),.019,.04,.069,.008)
    for(const t of [-1,0,1])box(satin,...hub(.11*s+t*.017,.009,.034),.004,.01,.011)
    strip(satin,[hub(.114*s,-.022,-.048),hub(.124*s,.072,-.048)],.012)
    rod(trim,hub(.024*s,0,-.079),hub(.193*s,.036,-.094),.012)
  }
  rod(leather,hub(0,0,-.01),hub(0,0,.045),.068,32)
  for(const p of [[[-.032,-.008],[-.032,.009]],[[-.032,-.008],[0,.009],[0,-.008],[.032,.009]],[[.032,.009],[.032,-.008]]])
    strip(satin,p.map(([u,v])=>hub(u,v,.048)),.0021)
  for(const [label,z,w,h] of [['Accelerator',track-.125,.054,.139],['Brake',track+.012,.103,.078]]){
    part(label+' pedal',[-.152,-.183,z+.17])
    const x=base+.189,py=floor+.13
    strip(gun,[[base+.084,floor+.368,z],[x-.061,py+.107,z],[x,py,z]],.013)
    box(satin,x,py,z,.028,h,w,.009)
    for(let i=-2;i<=2;i++)box(rubber,x+.015,py+.18*h*i,z,.008,.008,w-.014)
  }
  part('Wet DCT selector and center console',[.029,.35,0])
  const cy=floor+.267
  box(leather,frontX-.036,cy-.118,0,.856,.223,.231,.031)
  box(black,frontX-.194,cy-.011,0,.496,.034,.206,.017)
  const lever=frontX-.258
  box(gun,lever,cy+.011,.031,.171,.018,.101,.008)
  box(leather,lever,cy+.044,.031,.117,.072,.082,.022)
  box(satin,lever,cy+.097,.031,.055,.072,.049,.014)
  box(leather,lever,cy+.128,.031,.089,.067,.068,.024)
  for(let i=0;i<4;i++)box(i?daylight:accent,lever-.054+i*.032,cy+.011,-.041,.012,.004,.009)
  for(const x of [frontX-.081,frontX+.017]){
    rod(rubber,[x,cy+.006,-.031],[x,cy+.009,-.031],.038,22)
    oval(satin,(a,b)=>[a,cy+.009,b],x,-.031,.039,.039,.003)
  }
  // Driver-side parking and mode switches, with the GT accent on the boot.
  for(let i=0;i<3;i++){
    const x=frontX-.131+.047*i
    box(gun,x,cy+.011,.061,.041,.011,.048,.004)
    box(satin,x,cy+.017,.061,.004,.002,.016)
  }
  for(const s of sides)strip(accent,[[lever-.05,cy+.022,.031+s*.037],
    [lever-.039,cy+.071,.031+s*.031],[lever-.021,cy+.083,.031+s*.023]],.0018)
  box(leather,frontX+.215,cy+.02,0,.249,.106,.198,.036)
}

// The trunk floor sits between the rear towers, below their upper mounts.
// Each sample pairs a point on the curved sill with the carpet at that width.
export function cargoLiner({skin,box,strip,trim,rubber,gun},last){
  const carpet=material('Trunk carpet',0x26282a,.035,.88)
  // Lateral distance, rear edge, seal height, liner height, rise over the axle.
  const half=[
    [0,2.436,.646,.536,0],[.15,2.429,.646,.536,0],[.30,2.41,.646,.536,0],
    [.40,2.394,.646,.536,.019],[.46,2.384,.649,.536,.135],
    [.48,2.38,.656,.536,.151],[.50,2.372,.672,.536,.159],
    [.52,2.361,.7,.537,.164],[.54,2.348,.735,.541,.169],
    [.56,2.33,.774,.557,.158],[.58,2.30,.825,.602,.121],
    [.60,2.273,.866,.702,.054],[.62,2.237,.89,.839,0],[.64,2.205,.912,.919,0],
  ]
  const cross=[...half.slice(1).reverse().map(([z,...rest])=>[-z,...rest]),...half]
  const stations=[[last,0],[1.15,.1],[1.285,.91],[1.34,1],[1.595,1],[1.72,.22],[1.83,0],[2.13,0]]
  skin(carpet,[
    cross.map(([z])=>[2.151-.30*z*z,1.044-.112*z*z,z]),
    cross.map(([z])=>[2.067-.30*z*z,.984-.027*z*z,z]),
    cross.map(([z])=>[1.82,.986-.027*z*z,z]),
    cross.map(([z])=>[1.208,.979-.027*z*z,z]),
    cross.map(([z])=>[1.178,.871,z]),
    ...stations.map(([x,rise])=>cross.map(([z,,,h,arch])=>[x,h+rise*arch,z])),
    cross.map(([z,x,,h])=>[x-.066,h,z]),
    cross.map(([z,x,,h])=>[x-.055,h+.009,z]),
    cross.map(([z,x,y])=>[x-.043,y-.011,z]),
  ])
  // Fixed threshold, weatherstrip and recessed latch behind the painted lip.
  skin(trim,[[.043,-.011],[.035,-.003],[.009,0],[.003,-.002],[0,-.029]]
    .map(([d,h])=>cross.map(([z,x,y])=>[x-d,y+h,z])))
  for(const side of sides){
    skin(carpet,[[1.179,.87],[1.208,.968],[1.82,.975],[1.944,.973],[2.028,.998],[2.205,.912]].map(([x,y])=>
      [[x,y,.64*side],[x,.910,.64*side]]))
  }
  strip(rubber,cross.map(([z,x,y])=>[x-.014,y+.002,z]),.006,8)
  box(rubber,2.404,.648,0,.033,.009,.094,.004)
  box(gun,2.401,.654,0,.012,.006,.053,.003)
}

export function interior(c){
  buckets(c)
  dashboard(c)
  controls(c)
}
