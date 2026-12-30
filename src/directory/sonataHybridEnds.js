import {material,seq,mix,curve,spline} from '../cars/bodyKit.js'

const span=(a,b,n)=>seq(n,t=>mix(a,b,t))
const graphite=0x343942
const label=s=>s>0?'Left':'Right'

// Sweep the optical stacks, side blades and grille cells on the same
// compound curvature as their bumper. Offsets are normal to the end view.
export function sonataEnds({nose,tail,begin,onDoor,skin,bead,paint,silver,black,seal,short,side,fx,rx}){
  const chrome=material('Bright nickel',0xe4e4ed,.71,.187)
  const smoke=material('Smoked lenses',0x252a36,.464,.137)
  const gun=material('Anthracite',graphite,.502,.273)
  const led=material('Horizon running light',0xecfaff,.21,.148,0x889eae)
  const red=material('Red LED',0xee0c1c,.259,.161,0xb40406)
  const ruby=material('Reflector',0xb40c1a,.342,.19,0x570008)
  const amber=material('Side marker',0xf89716,.21,.217,0xc6670f)
  const lens=material('Projector lens',0x87959f,.612,.111,0x242933)
  const range=short?56:92
  function band(at,mat,u0,u1,y0,y1,d,n=32){
    const spanY=Math.abs(y1-y0)
    const steps=span(y0,y1,Math.max(2,Math.ceil(spanY/.017)))
    const loc=(u,y)=>typeof u==='function'?u(y):u
    skin(mat,steps.map(y=>span(loc(u0,y),loc(u1,y),n).map(u=>at(u,y,d))))
  }
  function shape(at,mat,outline,d,r=0){
    const edge=outline.flatMap(([x,y],i)=>{
      const [x1,y1]=outline[(i+1)%outline.length]
      return seq(Math.max(1,Math.ceil(Math.hypot(x-x1,y-y1)/.019)),t=>[mix(x,x1,t),mix(y,y1,t)]).slice(0,-1)
    })
    edge.push(edge[0])
    const [u,v]=outline.reduce(([x,y],[a,b])=>[x+a/outline.length,y+b/outline.length],[0,0])
    skin(mat,seq(8,t=>edge.map(([x,y])=>at(mix(u,x,t),mix(v,y,t),d))))
    if(r)skin(mat,[d,d-r].map(q=>edge.map(([x,y])=>at(x,y,q))))
  }
  const stroke=(at,m,path,d,r)=>bead(m,path.flatMap(([x,y],i)=>{
    if(!i)return [at(x,y,d)]
    const [x0,y0]=path[i-1]
    return seq(Math.max(1,Math.ceil(Math.hypot(x-x0,y-y0)/.021)),
      t=>at(mix(x0,x,t),mix(y0,y,t),d)).slice(1)
  }),r)
  const emblem=(at,w,h)=>{
    bead(chrome,seq(42,t=>at(w*Math.cos(t*2*Math.PI),h*Math.sin(t*2*Math.PI))),.0052)
    for(const s of [-1,1])bead(chrome,[at(s*w*.314-w*.219,-h*.895),at(s*w*.314+w*.219,h*.895)],.0068)
    bead(chrome,[at(-w*.372,-h*.131),at(w*.368,h*.114)],.0091)
  }
  begin('Front bumper and lower lip',[-1.14,.052,0])
  band(nose,paint,-1,1,.225,.76,0,range)
  band(nose,black,-1,1,.192,.224,.003,range)
  skin(black,span(-1,1,range).map(u=>[nose(u,.216,.004),nose(u,.205,.032),nose(u,.185,.033),nose(u,.186,-.031)]))
  // Close the lower front spoiler back to the undertray, leaving the
  // wheel wells unobstructed. The outboard return rises toward each tire.
  begin('Front air dam and belly shield',[-1.09,-.24,0])
  skin(black,span(-1,1,range).map(u=>{
    const [x,,z]=nose(u,.186,-.031)
    return [[x,.186,z],[x+.019,.164,z*.99],[-1.912,.146,z*.94],
      [-1.822,.151,z*.841],[-1.781,.178,z*.763]]
  }))
  begin('Front hood emblem',[-1.121,.811,0])
  const origin=nose(0,.76)
  emblem((u,v)=>[origin[0]+.087+v,.794+v*.328-.004*u*u,u],.092,.049)
  begin('Black mesh grille with lower radar',[-1.44,.102,0])
  const extent=y=>y<.332?mix(.681,.819,(y-.262)/.07):mix(.819,.686,(y-.332)/.304)
  band(nose,seal,y=>-extent(y),extent,.262,.636,.005,range)
  band(nose,black,-.59,.59,.568,.611,.012,42)
  for(const a of [-.323,0,.323])band(nose,gun,a-.005,a+.005,.566,.623,.018,3)
  band(nose,gun,-.691,.691,.546,.564,.019)
  band(nose,black,y=>-extent(y),extent,.421,.535,.021,range)
  band(nose,gun,-.111,.111,.264,.368,.034,12)
  band(nose,seal,-.099,.099,.274,.36,.039,12)
  begin('Twin active air flap leaves and frames',[-1.44,.102,0])
  for(const s of [-1,1]){
    const flap=(a,y,d)=>nose(s*a,y,d)
    skin(gun,span(.017,.685,28).map(u=>{
      const crown=.006*curve(.48,.685,u)
      return [[.426,.022],[.431,.027],[.525-crown,.027],[.531-crown,.023]]
        .map(([y,d])=>flap(u,y,d))
    }))
    for(const u of [.024,.643])band(flap,black,u,u+.008,.429,.525,.028,4)
  }
  begin('Lower hexagonal grille mesh',[-1.44,.102,0])
  for(let j=0;j<3;j++)for(let i=-5;i<=5;i++){
    const u=(i+j%2*.5)*.192,y=.292+.052*j
    if(Math.abs(u)+.08>extent(y))continue
    const hex=[[-.096,0],[-.038,-.026],[.038,-.026],[.096,0],[.038,.026],[-.038,.026],[-.096,0]]
    skin(gun,[[1,.013],[1,.023],[.769,.026],[.769,.009]].map(([r,d])=>
      hex.map(([a,b])=>nose(u+a*r,y+b*r,d))))
    if(Math.abs(u)>.431)shape(nose,black,hex.slice(0,6).map(([a,b])=>[u+a*.861,y+b*.853]),.014)
  }
  stroke(nose,silver,[[-.716,.279],[-.653,.256],[.653,.256],[.716,.279]],.028,.008)
  for(const s of [-1,1]){
    const face=(u,y,d)=>nose(s*u,y,d)
    begin(label(s)+' vertical air curtain',[-1.194,-.171,s*.781])
    shape(face,black,[[.667,.628],[1,.646],[1,.482],[.925,.342],[.819,.32]],.007,.012)
    skin(silver,[[.687,.558,.703,.562],[.724,.489,.757,.492],[.767,.399,.835,.415],
      [.812,.326,.902,.355],[.83,.31,.914,.349]].map(([a,b,x,y])=>
      seq(8,t=>face(mix(a,x,t),mix(b,y,t),.023+.009*Math.sin(Math.PI*t)))))
    stroke(face,gun,[[.712,.561],[.761,.488],[.839,.413],[.907,.354]],.023,.004)
    stroke(face,silver,[[.657,.254],[.716,.272],[.796,.315],[.832,.322]],.029,.007)
    stroke(face,black,[[.684,.567],[.811,.326],[.697,.268]],.029,.008)
    shape(face,black,[[.779,.269],[.976,.307],[.982,.245],[.874,.23],[.684,.232]],.014,.013)
    band(face,gun,.913,.984,.407,.418,.023,8)
    shape(face,amber,[[.93,.443],[.964,.449],[.951,.429],[.925,.428]],.024)
    begin(label(s)+' headlamp',[-1.371,.579,s*.885])
    shape(face,smoke,[[.669,.63],[1,.657],[1,.53],[.777,.497]],.018,.012)
    for(let i=0;i<3;i++){
      const u=.774+i*.072,y=.583+i*.004
      band(face,black,u-.034,u+.033,y-.033,y+.024,.022,8)
      band(face,lens,u-.027,u+.024,y-.021,y+.017,.025,8)
      band(face,chrome,u-.027,u+.024,y+.011,y+.017,.029,8)
      band(face,led,u-.019,u+.015,y-.006,y+.008,.029,8)
    }
    const bar=u=>.716+.016*curve(.735,1,u)
    // Taper the side return into the leading edge of the painted fender.
    const taper=(mat,y0,y1,y2,b,d)=>{
      skin(mat,seq(20,t=>span(mix(y0,y2,t),mix(y1,y2,t),7)
        .map(y=>side(s,fx+b*t,y,d*(1-t)+.002))))
    }
    taper(black,.481,.646,.61,.079,.008)
    taper(smoke,.53,.657,.61,.076,.019)
    taper(black,.71,.756,.763,.135,.011)
    taper(led,.726,.74,.763,.125,.024)
    skin(black,span(0,1,54).map(u=>[face(u,bar(u)-.022,.009),face(u,bar(u)+.024,.012)]))
    skin(led,span(0,1,54).map(u=>[[.008,.012],[.008,.024],[-.006,.023],[-.006,.012]].map(([y,d])=>face(u,bar(u)+y,d))))
  }

  begin('Rear bumper and lower diffuser',[1.179,.086,0])
  // Split the rear stamping along the trunk shut line. The lower plate
  // recess is built into the bumper, while the script sits on the lid.
  const cut=spline([[.648,.472],[.654,.541],[.678,.624],[.742,.732],[.792,.742],[1.034,.732]])
  const left=y=>-cut(y)
  band(tail,paint,-1,1,.536,.648,0,range)
  band(tail,paint,-1,left,.648,1.034,0,range/4)
  band(tail,paint,cut,1,.648,1.034,0,range/4)
  begin('Trunk return',[1.055,.644,0]).userData.door='hatch'
  band(tail,paint,left,cut,.648,1.034,0,range)
  begin('Lower valance and plate surround',[1.179,.086,0])
  band(tail,seal,-1,1,.251,.536,.002,range)
  skin(black,span(-1,1,range).map(u=>[tail(u,.252,.006),tail(u,.245,.014),tail(u,.245,-.014)]))
  band(tail,black,-.987,.987,.492,.527,.01,range)
  shape(tail,gun,[[-.443,.486],[.443,.486],[.315,.272],[-.315,.272]],.007,.008)
  begin('Recessed rear number plate mount',[1.179,.086,0])
  skin(black,span(-1,1,27).map(u=>[[.262,.215,.013],[.226,.261,.016],
    [.216,.461,.013],[.236,.48,.018],[.258,.491,.022]].map(([a,y,d])=>tail(a*u,y,d))))
  band(tail,gun,-.174,.174,.295,.447,.021)
  for(const s of [-1,1]){
    band(tail,chrome,.134*s-.005,.134*s+.005,.424,.433,.024,4)
    band(tail,lens,.123*s-.029,.123*s+.029,.466,.474,.023,6)
  }
  begin('Rear air diffuser ribs',[1.179,.086,0])
  for(const u of [-.254,-.115,0,.115,.254])band(tail,black,u-.007,u+.007,.237,.298,.019,3)
  begin('Black deck lip spoiler',[.895,.91,0])
  skin(black,span(-.99,.99,85).map(u=>{
    const q=1-Math.abs(u)**5
    return [[.983,.015],[1.028+.027*q,.036],[1.035+.031*q,.008],[1.034,-.044*q],[1.029,-.117*q]]
      .map(([y,d])=>tail(u,y,d))
  }))
  begin('Trunk lid seam',[1.055,.644,0]).userData.door='hatch'
  for(const s of [-1,1]){
    const face=(u,y,d)=>tail(s*u,y,d)
    stroke(face,seal,[[.732,1.029],[.742,.792],[.732,.742],[.624,.678],[.541,.654],[.472,.648],[0,.648]],.002,.003)
  }
  begin('Rear bumper accents',[1.179,.086,0])
  for(const s of [-1,1]){
    const face=(u,y,d)=>tail(s*u,y,d)
    shape(face,black,[[.941,.544],[.994,.424],[.999,.352],[.967,.383]],.012)
    skin(black,seq(22,t=>span(mix(.205,.198,t),.536-.323*t**1.5,17).map(y=>side(s,rx-.153*t,y,.008))))
    skin(black,seq(18,t=>span(.465+.165*t,.535+.095*t,6).map(y=>side(s,rx-.121*t,y,.009))))
    shape(face,black,[[.336,.243],[.363,.317],[.438,.348],[.808,.348],[.877,.317],[.926,.243]],.017)
    stroke(face,silver,[[.336,.243],[.36,.313],[.436,.352],[.795,.352],[.863,.334],[.93,.25]],.023,.011)
    stroke(face,ruby,[[.402,.317],[.437,.327],[.813,.327],[.852,.316]],.023,.011)
  }
  begin('Hybrid lettering on passenger lamp garnish',[1.264,.632,-.697]).userData.door='hatch'
  const marks={H:'0009 0555 5059',Y:'0925 5925 2520',B:'0009 0949 4957 5745 4505 4552 5240 4000',
    R:'0009 0949 4957 5745 4505 2550',I:'2029',D:'0009 0939 3957 5753 5330 3000'}
  ;[...'HYBRID'].forEach((letter,i)=>{
    const p=(a,b)=>tail(-.239-i*.035-a*.0043,.854+b*.0024,.027)
    for(const line of marks[letter].split(' ')){
      const [x,y,a,b]=[...line].map(Number)
      bead(chrome,[p(x,y),p(a,b)],.0017)
    }
  })
  begin('Sonata trunk lettering',[1.055,.644,0])
  const letters={S:[[1,1],[0,1],[0,.5],[1,.5],[1,0],[0,0]],O:[[0,0],[1,0],[1,1],[0,1],[0,0]],
    N:[[0,0],[0,1],[1,0],[1,1]],A:[[0,0],[.5,1],[1,0],[.8,.4],[.2,.4]],T:[[0,1],[1,1],[.5,1],[.5,0]]}
  ;[...'SONATA'].forEach((glyph,i)=>{
    const loc=(x,y)=>tail(.36-.144*i-.061*(x-.5),.725+.032*y,.009)
    bead(silver,letters[glyph].map(([x,y])=>loc(x,y)),.0043)
  })
  for(const s of [-1,1]){
    const face=(u,y,d)=>tail(s*u,y,d)
    begin(label(s)+' tail lamp',[1.264,.632,s*.697])
    const edge=u=>.816+.039*curve(.643,1,u)
    // One selectable lamp with an inboard lid segment and a fixed wing.
    const section=(a,b,cells,n)=>{
      skin(black,span(a,b,n).map(u=>span(edge(u),.987,11).map(y=>face(u,y,.008))))
      skin(smoke,span(a,b,n).map(u=>span(edge(u)+.008,.938,10).map(y=>face(u,y,.013))))
      for(let j=0;j<3;j++){
        for(const u of cells)band(face,lens,u-.038,u+.037,.842+j*.032,.86+j*.032,.017,9)
      }
      band(face,red,a,Math.min(.864,b),.943,.963,.022,n)
    }
    const seam=.739
    onDoor('hatch',()=>{
      section(0,seam,[.589,.684],48)
      for(let i=0;i<8;i++)band(face,gun,0,.709,.828+i*.014,.831+i*.014,.014)
    })
    section(seam,1,[.78],17)
    band(face,red,.831,.886,.846,.978,.021,13)
    band(face,ruby,.9,1,.923,.957,.019,14)
    skin(black,seq(29,t=>span(mix(.855,.966,t),mix(.987,.966,t),8)
      .map(y=>side(s,rx-.193*t,y,.008-.006*t))))
    skin(ruby,seq(19,t=>span(mix(.923,.953,t),mix(.957,.959,t),5)
      .map(y=>side(s,rx-.15*t,y,.019-.016*t))))
    band(face,seal,.734,.744,.828,.991,.026,3)
  }
  begin('Rear Hyundai emblem',[1.443,.648,0]).userData.door='hatch'
  emblem((u,v)=>tail(u,.884+v,.026),.083,.04)
}
