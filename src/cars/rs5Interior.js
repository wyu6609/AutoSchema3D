import {seq,material} from './bodyKit.js'

const signs=[-1,1]
const halfWave=t=>Math.cos(Math.PI*t/2)
const leatherCurve=t=>Math.sign(t)*Math.pow(Math.abs(t),.59)

// Sew the hexagons on the actual curved panels. Lower tiers retain the
// pattern at a larger pitch, batched under the same upholstery material.
function quilt(c,at,w,h){
  const {strip,accent,detail}=c
  const n=detail===1?3:5,r=w/(2*n),rise=r*1.71
  for(let j=0;rise*(j+1)<h;j++){
    for(let i=0;i<n-(j%2);i++){
      const u=r*(1+2*i+j%2)-w/2,v=(j+1)*rise
      strip(accent,[[0,-1.11],[1,-.57],[1,.57],[0,1.11],[-1,.57],[-1,-.57],[0,-1.11]]
        .map(([x,y])=>at(u+x*r,v+y*r)),.00145,4)
    }
  }
}

function seats(c){
  const {part,leather,insert,trim,gun,satin,accent,rod,strip,skin,box,
    frontX,rearX,track,config:{floor},top}=c
  const coupe=c.design.coupe
  for(const rear of [false,true])for(const s of rear&&!coupe?[-1,0,1]:signs){
    const x=rear?rearX:frontX,z=s*(rear?(coupe?.38:.457):track)
    const seatWidth=rear?(coupe?.485:s?.414:.320):.49
    const h=floor+(rear?.277:.212),b=x+(rear?.153:.18)
    const name=rear?(s===1?'Left rear':s===-1?'Right rear':'Centre rear'):(s===1?'Driver RS':'Passenger RS')
    part(name+' seat',[rear?.42:-.162,.427,s*(rear?.719:.891)])
    for(const k of signs){
      box(gun,x,floor+.042,z+k*seatWidth*.327,.428,.035,.032,.008)
      rod(trim,[x-.112,floor+.045,z+k*.116],[x+.083,h-.06,z+k*.116],.032)
    }
    box(leather,x,h-.057,z,.472,.132,seatWidth,.053)
    const cushion=(u,v)=>[x-.219+v,h+.017+.16*u*u+.021*halfWave(v/.406),z+u]
    const frontWidth=seatWidth*.552
    skin(insert,seq(10,t=>seq(12,k=>cushion((k-.5)*frontWidth,.402*t))))
    if(s)quilt(c,cushion,frontWidth-.008,.365)
    const tilt=rear?.20:.237
    const limit=rear?Math.min(.51,top(b+.16)-h-.21):.61
    const panel=(u,v)=>[b+tilt*v-.019*Math.sin(Math.PI*v/limit)-.55*u*u,h+v,z+u]
    const width=seatWidth*.513
    const contour=(y,depth,w,shift=0)=>seq(20,t=>{
      const a=2*Math.PI*t
      return [b+y*tilt+shift+depth*leatherCurve(Math.cos(a)),h+y,z+w*leatherCurve(Math.sin(a))]
    })
    skin(leather,[[0,.048,.37],[.14,.078,.44],[.64,.065,.47],[.83,.071,.494],
      [.924,.063,.42],[1,.053,.234]].map(([t,depth,w])=>contour(limit*t,depth,w*seatWidth,.071)))
    skin(insert,seq(18,t=>seq(12,k=>panel((k-.5)*width,t*limit))))
    if(s)quilt(c,panel,width-.008,limit*.695)
    if(!rear){
      // Embroidered RS plaque and integrated sport head restraint.
      if(c.design.seatLogos)c.design.seatLogos(c,panel,contour,limit)
      else{
        const at=(u,v)=>panel(u,v+limit*.794)
        strip(accent,[at(-.052,-.015),at(-.038,.014),at(-.027,.014),at(-.042,-.015)],.005)
        for(const path of [[[-.027,-.016],[-.014,.016],[.008,.016],[0,0],[-.014,0],[0,-.016]],
          [[.047,.016],[.021,.016],[.014,0],[.036,0],[.03,-.016],[.006,-.016]]]){
          strip(satin,path.map(([u,v])=>at(u,v)),.0032)
        }
      }
      skin(leather,[[-.055,.073,.137],[.097,.079,.125],[.168,.074,.119],
        [.204,.053,.092],[.21,0,0]].map(([dy,depth,w])=>contour(limit+dy,depth,w,.064)))
    }else{
      for(const k of signs)rod(satin,[b+.165,h+limit-.064,z+k*.055],[b+.165,h+limit+.091,z+k*.055],.008)
      box(leather,b+.169,h+limit+.091,z,.126,.159,.197,.042)
    }
    for(const k of signs){
      const half=seatWidth*.371
      box(leather,x-.002,h+.018,z+k*half,.412,.112,seatWidth*.197,.048)
      strip(accent,seq(14,t=>[x-.19+t*.355,h+.069+.005*Math.sin(t*Math.PI),z+k*(half-.021)]),.002)
      const edge=(t,v=0)=>{
        const r=half*(.89+.189*Math.sin(t*Math.PI)-.191*t**8)
        return [b+t*limit*tilt-.024-.046*Math.sin(t*Math.PI)+v,h+t*limit,z+k*r]
      }
      strip(leather,seq(13,t=>edge(t,.027)),s?.064:.042,10)
      strip(accent,seq(13,t=>edge(t,s?-.038:-.016)),.0024)
    }
    if(s){
      box(trim,x+.096,h+.018,z-s*(seatWidth/2+.014),.084,.076,.037,.011)
      box(accent,x+.096,h+.059,z-s*(seatWidth/2+.014),.054,.009,.027,.003)
    }
  }
  if(coupe){
    part('Rear centre console and armrest',[.42,.46,0])
    box(leather,rearX,floor+.191,0,.467,.298,.245,.039)
    box(insert,rearX+.059,floor+.352,0,.335,.055,.226,.022)
    box(leather,rearX+.242,floor+.473,0,.119,.482,.254,.033)
    for(const sign of signs)strip(accent,[[rearX-.084,floor+.381,.085*sign],[rearX+.175,floor+.381,.085*sign]],.002)
  }
}

// 7-segment glyphs remain crisp in the driver's view without image textures.
function readout(c,mat,at,value,size){
  const lines=[[[0,2],[1,2]],[[1,2],[1,1]],[[1,1],[1,0]],[[1,0],[0,0]],
    [[0,0],[0,1]],[[0,1],[0,2]],[[0,1],[1,1]]]
  const codes=['012345','12','01643','01623','5612','05623','056432','012','0123456','012356']
  for(let i=0;i<value.length;i++){
    const offset=(value.length-1)*.776-i*1.552
    for(const index of codes[value[i]])c.strip(mat,lines[index].map(([u,v])=>at((offset+.5-u)*size,(v-1)*size)),size*.095,5)
  }
}

export function interior(c){
  const {part,box,rod,strip,oval,skin,dash:x,y,base,track:z,config:{floor},
    satin,black,gun,trim,leather,lens,screen,alloy,rubber,accent,daylight}=c
  seats(c)
  const cyan=material('Navigation route',0x1bb2ff,.06,.37,0x0358b8)
  const green=material('HUD phosphor',0x98ffdc,.08,.38,0x49dbbc)
  part('Dashboard and continuous air vents',[-.407,.486,0])
  box(leather,x,y-.094,0,.349,.187,1.52,.051)
  box(trim,x+.061,y-.249,0,.232,.176,1.377,.043)
  box(gun,x+.167,y-.148,0,.03,.058,1.451,.011)
  box(black,x+.17,y-.068,-.263,.028,.071,.876,.008)
  for(let i=0;i<4;i++)box(gun,x+.188,y-.089+i*.015,-.263,.009,.004,.859)
  for(const u of [-.58,-.325,-.163,0,.118,.637]){
    box(black,x+.188,y-.066,u,.012,.06,.013)
    box(satin,x+.198,y-.064,u,.018,.009,.037)
  }
  box(satin,x+.191,y-.108,-.235,.013,.008,.954,.003)
  box(accent,x+.202,y-.069,0,.019,.024,.032,.004)
  box(rubber,x+.115,y+.001,z,.198,.2,.413,.048)
  part('Virtual cockpit display and instruments',[-.12,.643,.305])
  box(black,x+.218,y+.002,z,.021,.183,.371,.023)
  box(screen,x+.23,y+.002,z,.008,.151,.338,.014)
  const gauge=(u,v)=>[x+.237,y+v,z+u]
  for(const k of signs){
    const u=.105*k
    oval(gun,gauge,u,.004,.055,.055,.0054)
    const dial=(r,t)=>gauge(u+r*Math.cos(t),.004+r*Math.sin(t))
    for(let j=0;j<=24;j++){
      const a=-.69+j*.188
      rod(j<4?accent:alloy,dial(.049,a),dial(j%4===0?.038:.044,a),.0015,5)
    }
    rod(accent,dial(0,0),dial(.044,k>0?1.92:2.518),.0036)
  }
  readout(c,daylight,(u,v)=>gauge(u,v+.015),'52',.016)
  strip(cyan,[gauge(-.04,-.045),gauge(.04,-.045)],.002)
  part('MMI touchscreen and climate controls',[-.03,.773,.079])
  box(black,x+.124,y+.013,0,.07,.071,.144,.009)
  box(black,x+.144,y+.084,0,.035,.161,.255,.012)
  box(screen,x+.163,y+.084,0,.006,.129,.222,.003)
  const map=(u,v)=>[x+.169,y+.084+v,u]
  for(let i=-2;i<=2;i++){
    strip(gun,[map(.035*i+.009,-.054),map(.035*i-.012,.051)],.0015)
    strip(gun,[map(-.093,.019*i-.014),map(.095,.019*i+.014)],.0015)
  }
  for(const v of [-.04,0,.04])oval(satin,map,.094,v,.007,.007,.002)
  strip(cyan,[[.06,-.058],[.025,-.017],[-.034,-.013],[-.062,.052]].map(p=>map(...p)),.004)
  for(const k of signs)strip(daylight,[map(.009*k,-.016),map(0,.004)],.0026)
  box(black,x+.189,y-.193,0,.056,.119,.326,.022)
  for(const s of signs){
    const u=.118*s
    rod(satin,[x+.213,y-.181,u],[x+.248,y-.181,u],.033,21)
    rod(black,[x+.247,y-.181,u],[x+.25,y-.181,u],.028,21)
    readout(c,daylight,(a,b)=>[x+.252,y-.181+b,u+a],'72',.009)
  }
  for(let i=-3;i<=3;i++)box(satin,x+.222,y-.217,i*.024,.018,.009,.019,.002)
  part('Head-up display projector and speed indication',[-.354,.798,.327])
  box(rubber,x-.057,y+.005,z,.132,.016,.222,.008)
  box(lens,x-.054,y+.014,z,.096,.006,.17,.003)
  const hud=(u,v)=>[x-.011+v*1.55,y+.118+v,z+u]
  readout(c,green,hud,'52',.015)
  for(const s of signs)strip(green,[hud(.06*s,-.019),hud(.05*s,.013)],.0018)
  part('RS steering wheel, paddles and column',[-.16,.586,.679])
  const wheel=(u,v,d=0)=>[x+.379-.256*v+d,y-.075+v,z+u]
  strip(gun,[[base-.106,floor+.173,.271],[base+.04,floor+.227,z],[x+.139,y-.16,z],wheel(0,0)],.021)
  rod(trim,wheel(0,0,-.163),wheel(0,0),.056)
  oval(leather,wheel,0,0,.175,.171,.018)
  oval(accent,wheel,0,0,.159,.155,.0024)
  for(const s of signs){
    rod(leather,wheel(.044*s,0),wheel(.179*s,-.014),.026)
    box(trim,...wheel(.106*s,-.004),.043,.071,.062,.015)
    for(const k of signs)box(satin,...wheel(.106*s,k*.016,.023),.011,.009,.032,.003)
    strip(satin,[wheel(.119*s,-.057,-.039),wheel(.133*s,.08,-.041)],.011)
    strip(satin,[wheel(.098*s,-.021,.021),wheel(.04*s,-.131,.006),wheel(.031*s,-.165)],.009)
  }
  rod(leather,wheel(0,-.033),wheel(0,-.159),.029)
  rod(leather,wheel(0,0,-.034),wheel(0,0,.036),.078,28)
  for(const i of [-1.5,-.5,.5,1.5])oval(alloy,(u,v)=>wheel(u,v,.038),i*.017,0,.011,.011,.0018)
  box(accent,...wheel(0,-.117,.027),.009,.013,.038)
  part('Centre console and tiptronic selector',[.123,.326,0])
  box(leather,-.198,floor+.097,0,.761,.208,.278,.045)
  box(trim,-.38,floor+.206,0,.384,.047,.251,.017)
  box(black,-.365,floor+.226,.033,.167,.022,.127,.009)
  box(gun,-.358,floor+.275,.033,.078,.112,.091,.032)
  box(leather,-.373,floor+.343,.033,.103,.057,.123,.024)
  box(alloy,-.377,floor+.372,.033,.063,.009,.097,.004)
  box(leather,.025,floor+.208,0,.314,.104,.237,.034)
  // Narrow switch bank and knurled audio dial on the passenger side.
  rod(satin,[-.425,floor+.228,-.079],[-.425,floor+.248,-.079],.02,24)
  rod(black,[-.425,floor+.248,-.079],[-.425,floor+.251,-.079],.017,24)
  for(let i=0;i<3;i++){
    const a=-.373+i*.041
    box(black,a,floor+.232,-.079,.037,.012,.043,.004)
    box(satin,a,floor+.239,-.079,.004,.002,.017)
  }
  for(const s of signs){
    box(satin,-.363,floor+.225,s*.124,.405,.011,.006)
    rod(black,[-.527,floor+.227,s*.05],[-.527,floor+.233,s*.05],.041,18)
  }
  for(const [name,u,w,h] of [['Accelerator',z-.134,.053,.123],['Brake',z+.012,.117,.073]]){
    part(name+' pedal',[-.285,-.197,u+.175])
    const centre=floor+.136
    strip(gun,[[base+.079,floor+.344,u],[base+.167,centre+.069,u],[base+.226,centre,u]],.014)
    box(satin,base+.236,centre,u,.027,h,w,.007)
    for(let k=-2;k<=2;k++)box(rubber,base+.251,centre+.165*h*k,u,.007,.008,w-.009)
  }
}
