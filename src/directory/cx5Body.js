import {seq,mix,curve,spline,clamp} from '../cars/bodyKit.js'
import {studio,range,line,bell,sections} from './stationTools.js'
import {interior} from './interior.js'

// KF facelift. X, shoulder height, haunch half beam, window footing,
// roof crown Y, eave half-span, transverse roof drop. Axle-centered m.
const kf=sections([
  [-2.102,.898,.803,.779,.912,.779,.014],
  [-1.889,.959,.875,.84,.971,.84,.012],
  [-1.612,1.006,.906,.868,1.024,.868,.018],
  [-1.328,1.047,.915,.862,1.046,.862,-.001],
  [-.995,1.065,.90,.846,1.069,.846,.004],
  [-.803,1.076,.896,.83,1.082,.83,.006],
  [-.539,1.081,.889,.824,1.271,.778,.021],
  [-.268,1.087,.886,.818,1.465,.713,.047],
  [-.056,1.092,.884,.817,1.566,.649,.056],
  [.219,1.097,.885,.817,1.613,.631,.051],
  [.576,1.109,.889,.819,1.634,.636,.048],
  [.968,1.121,.899,.828,1.636,.635,.048],
  [1.285,1.132,.912,.839,1.619,.617,.048],
  [1.525,1.149,.909,.83,1.594,.603,.049],
  [1.680,1.156,.892,.815,1.568,.608,.055],
  [1.796,1.156,.876,.799,1.474,.624,.049],
  [1.99,1.142,.846,.773,1.272,.674,.041],
  [2.083,1.127,.781,.741,1.16,.704,.033],
])
const belt=x=>kf(x)[0],rail=x=>kf(x)[3]
const face=(s,x,y,d=0)=>{
  const [b,w,z]=kf(x)
  const f=.014*bell(y-.481+.019*x,.029)-.032*bell(y-.576,.128)*bell(x-.04,1.31)
    +.01*bell(y-b+.079,.023)-.012*bell(y-b+.189,.054)
  return [x,y,s*(mix(w,z,curve(b-.111,b,y))-.059*curve(.495,.226,y)+f*curve(b,b-.053,y)+d)]
}
const roof=(x,z)=>{
  const [,,,h,w,sag]=kf(x)
  return [x,h-sag*z*z,z*w]
}
const cab=(s,x,y,d=0)=>{
  const [b,,z,h,w,sag]=kf(x)
  const t=clamp((y-b)/Math.max(.001,h-b-sag))
  return [x,y,s*(mix(z,w,t)+.019*Math.sin(Math.PI*t)+d)]
}
const sideName=s=>s>0?'Left':'Right'
const sides=[-1,1]
function shell(c,s){
  const {begin,mesh,skin,bead,box,rod,config,seal,trim,clad,paint,black,glass,privacy}=c
  const name=sideName(s),r=config.tire+.071
  const low=x=>.251+.065*curve(1.735,2.083,x)+.016*curve(-1.56,-2.102,x)
  const sill=x=>Math.abs(Math.abs(x)-config.axis)>r?low(x):config.tire+Math.sqrt(Math.max(0,r*r-(Math.abs(x)-config.axis)**2))
  const splits=[()=>-2.102,t=>-.835-.026*Math.sin(t*3.51),t=>.218+.064*t*t,
    t=>.924+.343*t-.053*Math.sin(t*3.142),()=>2.083]
  for(let i=0;i<4;i++){
    const base=['front fender','front door','rear door','rear quarter panel'][i]
    begin(name+' '+base,[(i-1.5)*.458,.23,s*(i===1||i===2?1.43:1.07)])
    const sample=(u,t)=>{
      const x=mix(splits[i](t),splits[i+1](t),u)
      return face(s,x,mix(sill(x),belt(x),t))
    }
    mesh(paint,90,34,sample)
    if(i){
      const seam=seq(34,t=>sample(0,t))
      bead(seal,seam,.0026)
      skin(clad,[seam,seam.map(([x,y,z])=>[x,y,z-s*.031])])
    }
    if(i===1||i===2){
      const x=i===1?.124:1.022,y=belt(x)-.123,z=face(s,x,y,.027)[2]
      box(black,x,y,z-.017*s,.166,.027,.019,.009)
      box(paint,x,y,z,.171,.032,.041,.015)
      box(trim,x+.049,y+.004,z+.022*s,.017,.009,.004)
    }else{
      const axle=i?config.axis:-config.axis
      const rim=(a,h=0)=>face(s,axle+(r+h)*Math.cos(a),config.tire+(r+h)*Math.sin(a),.004)
      const lip=seq(72,t=>rim(Math.PI*t)),back=lip.map(([x,y])=>[x,y,s*.65])
      skin(seal,[lip,back,back.map(([x])=>[x,.295,s*.65])])
      mesh(clad,72,6,(t,u)=>rim(Math.PI*t,.052*u))
      for(const k of sides)mesh(clad,8,6,(t,u)=>face(s,axle+k*(r+.052*u),mix(.259,config.tire,t),.005))
    }
  }
  // The dark molding lies on the two door skins, with a short fixed
  // return over the leading fender. Follow the same cuts as the paint.
  const garnish=[()=>-.918,splits[1],splits[2],()=>.918]
  for(const [i,row] of [null,'front','rear'].entries()){
    const panel=begin(name+(row?' '+row+' lower door garnish':' lower fender garnish'),[.092,-.196,s*1.139])
    if(row)Object.assign(panel.userData,{door:row,doorSide:s})
    const at=(t,y,d)=>{
      const cut=j=>garnish[j](Math.max(0,(y-.251)/(belt(garnish[j](0))-.251)))
      return face(s,mix(cut(i),cut(i+1),t),y,d)
    }
    mesh(clad,i?28:4,6,(t,u)=>at(t,mix(.247,.342,u),.004))
    bead(black,seq(i?14:3,t=>at(t,.287,.009)),.007)
  }
  const day=spline([[-.753,1.078],[-.52,1.222],[-.201,1.417],[.035,1.491],[.398,1.528],
    [.896,1.525],[1.156,1.502],[1.37,1.457],[1.543,1.363]])
  const ledge=x=>belt(x)+.213*curve(1.153,1.543,x)
  const eave=x=>rail(x)-kf(x)[5]
  begin(name+' A pillar and quarter frame',[.221,.851,s*.971])
  for(const [a,b,f,g] of [[-.803,-.753,belt,eave],[-.753,1.543,day,eave],
    [1.153,1.543,belt,ledge],[1.543,2.083,belt,eave]]){
    mesh(paint,58,13,(u,t)=>{const x=mix(a,b,u);return cab(s,x,mix(f(x),g(x),t))})
  }
  for(const [a,b,l,r,m,id] of [[-.753,.269,0,.067,glass,'front door glass'],[.269,.393,.067,.043,black,'B pillar'],
    [.393,1.166,.043,-.139,privacy,'rear door glass'],[1.166,1.201,-.139,-.139,black,'divider'],
    [1.201,1.543,-.139,0,privacy,'fixed quarter glass']]){
    begin(name+' '+id,[a*.447,.644,s*1.392])
    const f=(u,t)=>{const x=mix(a+l*t,b+r*t,u);return cab(s,x,mix(ledge(x),day(x),t))}
    mesh(m,39,16,f)
    for(const u of [0,1]){
      bead(seal,seq(21,t=>f(u,t)),.007)
      bead(u?black:trim,seq(38,t=>f(t,u)),u?.009:.012)
    }
  }
  begin(name+' mirror',[-.518,.434,s*1.397])
  rod(black,face(s,-.67,1.025),[-.612,1.099,s*.956],.037)
  box(black,-.608,1.114,s*.964,.137,.1,.187,.047)
  box(paint,-.622,1.145,s*.964,.123,.071,.185,.034)
  box(trim,-.537,1.125,s*.964,.01,.075,.154,.005)
  if(s===1){
    begin('Fuel filler flap',[.61,.404,1.129])
    const pow=v=>Math.sign(v)*Math.abs(v)**.569
    bead(seal,seq(44,t=>face(s,1.488+.106*pow(Math.cos(6.283*t)),.966+.083*pow(Math.sin(6.283*t)),.006)),.0025)
  }
}

function canopy(c){
  const {begin,mesh,skin,box,bead,rod,paint,seal,glass,privacy,black,red}=c
  for(const [a,b,name,mat,delta] of [[-2.102,-.803,'Hood',paint,[-.545,1.076,0]],[-.803,-.056,'Windshield',glass,[-.413,1.156,0]],
    [-.056,1.68,'Roof',paint,[.031,1.434,0]],[1.68,2.083,'Rear window',privacy,[.823,1.096,0]]]){
    begin(name,delta)
    const point=(u,t)=>{
      const x=mix(a,b,u),z=t*2-1,p=roof(x,z)
      if(a===-2.102)p[1]+=.021*bell(Math.abs(z)-.747,.074)*Math.sin(Math.PI*u)
      return p
    }
    mesh(mat,56,56,point)
    for(const s of [0,1]){
      bead(seal,seq(35,t=>point(t,s)),mat===paint?.003:.009)
      bead(seal,seq(35,t=>point(s,t)),mat===paint?.002:.008)
    }
  }
  begin('Front cowl and wiper arms',[-.35,.683,0])
  for(const s of sides){
    const path=seq(27,t=>roof(-.74+.04*t,s*(.798*t-.04))).map(([x,y,z])=>[x-.011,y+.01,z])
    bead(black,path,.009)
    rod(black,[-.808,1.094,.115*s],path[14],.012)
  }
  begin('High mount stop lamp and spoiler',[.824,.881,0])
  const blade=(u,t)=>[1.564+t*.279-.025*u*u,1.601-.046*t-.045*u*u,u*.644]
  mesh(paint,38,10,(u,t)=>blade(2*u-1,t))
  const lip=seq(38,u=>blade(2*u-1,1))
  skin(black,[lip,lip.map(([x,y,z])=>[x-.021,y-.036,z])])
  box(red,1.845,1.536,0,.012,.022,.426,.004)
  begin('Shark fin aerial',[.641,1.512,0])
  mesh(black,26,7,(u,t)=>[1.319+.088*Math.cos(6.283*u)*(1-t)+.04*t,1.595+.08*t,.036*Math.sin(6.283*u)*(1-t)])
  begin('Backlight wiper',[1.034,.728,.23])
  const path=seq(26,t=>roof(2.036-.019*t,.732*t-.382)).map(([x,y,z])=>[x+.021,y+.008,z])
  bead(black,path,.009)
  rod(black,[2.109,1.155,.182],path[11],.014)
}

function fascia(c,s){
  const {begin,mesh,skin,bead,box,rod,paint,black,clad,trim,silver,seal,led,red}=c
  const nose=s<0,x=nose?-2.102:2.083
  const at=(z,y,d=0)=>{
    const edge=face(1,x,y)[2],q=Math.min(Math.abs(z)/edge,1)
    const reach=nose?.199-.032*bell(y-.562,.138)-.041*curve(.803,.929,y):
      .161-.058*bell(y-.753,.154)-.072*curve(.963,1.162,y)
    return [x+s*(reach*(1-q**3.74)+d),y,z]
  }
  const strip=(mat,a,b,f,g,d,n=48)=>mesh(mat,n,12,(u,t)=>{
    const z=mix(a,b,u)
    return at(z,mix(f(z),g(z),t),d)
  })
  const lower=nose?()=>.267:()=>.316,top=z=>nose?.352+.071*curve(.53,.78,Math.abs(z)):.454+.032*curve(.384,.765,Math.abs(z))
  begin(nose?'Front bumper cover':'Rear bumper cover',[s*1.169,.141,0])
  for(const [m,a,b] of [[clad,lower,top],[paint,top,()=>belt(x)]]){
    mesh(m,68,30,(u,t)=>{
      const y=mix(a(u*1.6-.8),b(u*1.6-.8),t)
      return at(face(1,x,y)[2]*(u*2-1),y)
    })
  }
  mesh(paint,58,5,(u,t)=>line(roof(x,2*u-1),at((2*u-1)*kf(x)[2],belt(x)),t))
  for(const k of sides)mesh(clad,21,6,(u,t)=>{
    const xx=mix(x,s*1.78,u)
    return face(k,xx,mix(lower(),top(.78),t),.006)
  })
  if(nose){
    begin('KF grille and satin wing',[-1.359,.228,0])
    const hi=z=>.896-.052*(z/.546)**8,lo=z=>.529+.039*(z/.546)**2+.247*(z/.546)**8
    strip(black,-.546,.546,lo,hi,.006,73)
    for(let j=0;j<10;j++)for(let i=-11;i<=11;i++){
      const z=(i+.5*(j%2))*.047,y=.548+j*.036
      if(y<lo(z)+.012||y>hi(z)-.011)continue
      skin(clad,[-1,1].map(q=>[-1,0,1].map(k=>at(z+k*(.018+.003*q),y+.008*q,.016-.004*k*k))))
      bead(trim,[at(z-.012,y,.018),at(z+.012,y,.018)],.0018,4)
    }
    bead(silver,range(-.546,.546,68).map(z=>at(z,lo(z),.02)),.013)
    bead(clad,range(-.546,.546,44).map(z=>at(z,hi(z),.015)),.008)
    strip(black,-.639,.639,z=>.342+.051*(z/.64)**6,z=>.467-.062*(z/.64)**8,.009)
    for(let i=-6;i<=6;i++)rod(clad,at(i*.068,.35,.012),at(i*.068,.461,.012),.006)
    for(const y of [.378,.413,.441])bead(clad,range(-.412,.412,24).map(z=>at(z,y,.014)),.006)
    bead(trim,range(-.566,.566,32).map(z=>at(z,.305+.028*(z/.57)**4,.013)),.012)
    begin('Lower air deflector',[-.866,-.31,0])
    mesh(clad,36,4,(u,t)=>line(at(1.36*u-.68,.267),[-1.872,.197,1.36*u-.68],t))
  }else{
    begin('Liftgate panel',[.974,.631,0])
    const lip=z=>.58+.081*(z/.676)**10
    strip(paint,-.676,.676,lip,()=>1.127,.005)
    bead(seal,range(-.676,.676,44).map(z=>at(z,lip(z),.009)),.003)
    for(const k of sides)bead(seal,range(.661,1.128,24).map(y=>at(.676*k,y,.011)),.003)
    const high=z=>.938-.132*curve(.276,.566,Math.abs(z))
    strip(black,-.566,.566,z=>.663+.136*(z/.566)**5*Math.sign(z),high,.012)
    box(trim,2.215,.814,0,.018,.154,.311,.004)
    begin('Twin outlet bumper insert',[1.276,-.132,0])
    strip(clad,-.658,.658,z=>.282+.051*(z/.658)**6,z=>.391+.019*(z/.658)**2,.016)
  }
  const badge=begin(nose?'Front emblem':'Rear emblem',[s*1.468,.451,0])
  if(!nose)badge.userData.door='hatch'
  const cy=nose?.776:1.034,R=nose?.082:.069
  const logo=(u,t)=>at(R*u,cy+R*t,.034)
  rod(black,at(0,cy,.016),at(0,cy,.032),R*.858,36)
  bead(silver,seq(36,t=>logo(Math.cos(6.283*t),.781*Math.sin(t*6.283))),.006)
  bead(silver,[logo(-.881,.367),logo(-.471,.182),logo(0,-.226),logo(.471,.182),logo(.881,.367)],.005)
  for(const k of sides){
    begin(sideName(k)+(nose?' headlamp':' tail lamp'),[s*1.245,.557,k*.793])
    const a=nose?.518:.396,b=nose?.757:.711,y=nose?.832:1.009
    const bounds=nose?sections([[.518,.78,.839],[.612,.769,.868],[.717,.774,.89],[.757,.787,.884]]):
      sections([[.396,1.028,1.057],[.473,.982,1.057],[.602,.952,1.077],[.711,.949,1.084]])
    mesh(black,32,12,(u,t)=>{const z=mix(a,b,u);return at(k*z,mix(...bounds(z),t),.017)})
    const start=[0,1].map(t=>at(k*b,bounds(b)[t],.017))
    const tip=u=>x-s*u*(nose?.277:.341)
    const sweep=(u,t)=>face(k,tip(u),mix(bounds(b)[t],nose?.94:1.097,u),.011+.011*bell(u-.19,.27))
    skin(nose?black:red,[start,...seq(35,u=>[0,1].map(t=>sweep(u,t)))])
    bead(nose?seal:red,seq(21,t=>sweep(t,1)),.006)
    const center=nose?.696:.654
    const lamp=(u,t)=>at(k*(center+u),y+t,.029)
    const arc=seq(28,t=>lamp(.046*Math.cos(6.283*t),.04*Math.sin(6.283*t)))
    skin(nose?trim:clad,[arc,arc.map(()=>lamp(0,0))])
    bead(nose?led:red,[[.046,.043],[.047,-.019],[.026,-.042],[-.021,-.042],[-.05,-.022],[-.05,.022]].map(([u,t])=>lamp(u,t)),.008)
    bead(nose?led:red,[lamp(-.065,.009),lamp(-.069,-.026),lamp(-.105,-.032),lamp(a-center+.019,.005)],.005)
    if(nose)mesh(silver,24,5,(u,t)=>at(k*mix(.46+.067*u,.481+.153*u,t),mix(.594,.765,u),.022))
    else{
      begin(sideName(k)+' rear reflector',[1.27,.24,k*.72])
      bead(red,range(.592,.758,17).map(z=>at(k*z,.452+.11*(z-.592),.018)),.013)
    }
  }
}
export function cx5Body(args){
  const c=studio(args,'cx5'),{config,vehicle}=args
  for(const s of sides){shell(c,s);fascia(c,s)}
  canopy(c)
  interior({...c,v:vehicle,ground:config.clearance,base:-.825,axis:config.axis,deck:1.512,
    belt,rail,suv:true,coupe:false,W:config.width/2,H:config.height,
    benches:[{span:1.371,split:[.5,.5]},{span:1.334,split:[.356,.288,.356]}]})
  c.begin('Cargo deck and side pockets',[.708,.395,0],'cab')
  c.box(c.clad,1.673,.656,0,.92,.059,1.231,.021)
  for(const s of sides)c.box(c.clad,1.675,.817,.641*s,.811,.341,.139,.044)
  c.finish(-1.872,1.866)
}
