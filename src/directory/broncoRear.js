import {material,mix,seq,curve} from '../cars/bodyKit.js'

const sides=[-1,1]
const close=p=>[...p,p[0]]

// Raised mouldings on the tailgate. Each letter has its own returns and
// punched counters so the paint remains visible through the moulding.
const outer=[[0,1],[1,0],[9,0],[10,1],[10,9],[9,10],[1,10],[0,9]]
const slot=(low,high)=>[[3,low],[7,low],[7,high],[3,high]]
const stems=[[0,0],[3,0],[3,3],[9,3],[10,4],[10,9],[9,10],[0,10]]
const glyphs={
  B:[[[0,0],[9,0],[10,1],[10,4],[9,5],[10,6],[10,9],[9,10],[0,10]],slot(2,4),slot(6,8)],
  R:[[[0,0],[3,0],[3,3.5],[5.3,3.5],[7.1,0],[10,0],[8,3.7],[10,4.6],
    [10,9],[9,10],[0,10]],slot(5.7,7.8)],
  O:[outer,slot(2.4,7.6)],
  N:[[[0,0],[3,0],[3,5.4],[7.1,0],[10,0],[10,10],[7,10],[7,4.7],[3,10],[0,10]]],
  C:[[[0,1],[1,0],[9,0],[10,1],[10,4],[7,4],[7,2.5],[3,2.5],[3,7.5],
    [7,7.5],[7,6],[10,6],[10,9],[9,10],[1,10],[0,9]]],
  S:[[[0,0],[9,0],[10,1],[10,5],[9,6],[3,6],[3,7.8],[10,7.8],[10,10],
    [1,10],[0,9],[0,5],[1,4],[7,4],[7,2.2],[0,2.2]]],
  P:[stems,slot(5.5,7.8)],
  T:[[[3.5,0],[6.5,0],[6.5,7.4],[10,7.4],[10,10],[0,10],[0,7.4],[3.5,7.4]]]
}
export function broncoLetters(panel,mat,word,at,width,height){
  const gap=word==='SPORT'?.16:.33
  const w=width/(word.length+(word.length-1)*gap)
  for(const [i,letter] of [...word].entries()){
    const [outline,...holes]=glyphs[letter]
    panel(mat,outline,(a,b,d)=>at((i*(1+gap)+a*.1)*w-width/2,(b*.1-.5)*height,d),
      height*.168,holes)
  }
}

export function broncoRear(c){
  const {begin,skin,panel,box,bead,rod,paint,black,seal,liner,trim,tail,backlight}=c
  const red=material('Rear reflector',0xa20917,.22,.2,0x300105)
  const light=material('Rear light guide',0xe61a29,.24,.18,0x930508)
  const ruby=material('Deep red lamp border',0x560914,.26,.16)
  const mirror=material('Lamp reflector cup',0x81929c,.65,.16)
  const lens=material('Clear ribbed lens',0xc7d1d6,.37,.16,0,.34)
  const white=material('White raised lettering',0xf3f4f1,.15,.24)
  const nickel=material('Satin metal',0xb2bec3,.61,.21)
  const blue=material('Blue oval',0x0f3363,.26,.18)
  // Follow the sweep through both bumper corners without planar caps.
  function inset(mat,at,path,d,depth,steps=6){
    const center=path.reduce(([a,b],[u,v])=>[a+u/path.length,b+v/path.length],[0,0])
    const ring=path.flatMap(([x,y],i)=>{
      const [a,b]=path[(i+1)%path.length]
      const n=Math.max(1,Math.ceil(Math.hypot(x-a,y-b)/.018))
      return seq(n,t=>[mix(x,a,t),mix(y,b,t)]).slice(0,-1)
    })
    ring.push(ring[0])
    const rows=seq(steps,t=>ring.map(([x,y])=>at(mix(center[0],x,t),mix(center[1],y,t),d)))
    if(depth)rows.push(ring.map(([x,y])=>at(x,y,d-depth)))
    skin(mat,rows)
  }
  const across=(at,y,w,d=0)=>seq(84,t=>at((2*t-1)*w,y,d))
  begin('Liftgate lower panel',[1.02,.748,0])
  // Full-width pressing. A recessed lettering panel sits between a
  // short break under the window and a deeper fold above the handle.
  const folds=[[.624,0,.621],[.641,.006,.598],[.659,.004,.565],
    [.694,-.008,.536],[.727,-.009,.514],[.754,0,.499],[.847,0,.538],
    [.88,.009,.553],[.895,.01,.565],[.92,0,.584],[1.008,0,.592],
    [1.027,.016,.594],[1.041,.006,.596],[1.077,0,.611],[1.202,0,.663]]
  const grid=[-.92,-.915,-.908,-.898,-.888,-.875,-.858,-.839,-.818,
    ...seq(58,t=>mix(-.79,.79,t)),.818,.839,.858,.875,.888,.898,.908,.915,.92]
  const row=(y,d,w)=>grid.map(z=>tail(z,y,d*curve(w,w-.046,Math.abs(z))))
  skin(paint,folds.map(([y,d,w])=>row(y,d,w)))
  for(const s of sides){
    bead(seal,[[.607,.624],[.63,.65],[.644,.718],[.644,1.051],
      [.659,1.141],[.674,1.202]].map(([z,y])=>tail(s*z,y,.003)),.0026)
    skin(paint,[[.88,.486],[.901,.539],[.926,.559],[1.024,.587]]
      .map(([y,w])=>[tail(w*s,y,.002),tail((w+.009)*s,y,.009),tail((w+.039)*s,y,-.001)]))
  }
  broncoLetters(panel,white,'BRONCO',(x,y,d)=>tail(-x,.971+y,.003+d),.627,.034)
  broncoLetters(panel,white,'SPORT',(x,y,d)=>tail(-x,.929+y,.003+d),.223,.015)
  // Camera and horizontal pull are tucked into a body-coloured hood.
  const handle=[[-.198,.81],[-.185,.822],[.185,.822],[.198,.81],
    [.198,.745],[.157,.7],[-.157,.7],[-.198,.745]]
  inset(seal,tail,handle,.006,.016)
  inset(paint,tail,[[-.191,.812],[.191,.812],[.191,.756],[-.191,.756]],.02,.024)
  inset(black,tail,[[-.169,.751],[.169,.751],[.135,.718],[-.135,.718]],.011,.01)
  rod(black,tail(0,.742,.01),tail(0,.742,.031),.017,16)
  rod(mirror,tail(0,.742,.031),tail(0,.742,.033),.008,16)
  const oval=r=>seq(38,t=>[.513+.063*r*Math.cos(t*Math.PI*2),.812+.026*r*Math.sin(t*Math.PI*2)])
  skin(nickel,[0,1].map(q=>oval(q).map(([z,y])=>tail(z,y,.006))))
  skin(blue,[0,.89].map(q=>oval(q).map(([z,y])=>tail(z,y,.008))))
  for(const p of [[[0,6],[6,8],[18,8],[12,7],[6,0],[3,-6],[0,-6]],
    [[3,0],[10,1]],[[14,-4],[16,0],[13,0],[10,-3],[11,-5],[14,-4],
      [18,0],[17,-4],[21,0],[22,-2],[27,1],[25,1],[22,-3],[23,-5],[28,0],
      [32,6],[27,-4],[31,-2]]]){
    bead(white,p.map(([x,y])=>tail(.554-x*.0026,.811+y*.002,.01)),.0012,5)
  }

  for(const s of sides){
    begin((s>0?'Left':'Right')+' tail lamp',[.871,.452,s*.839])
    const face=(z,y,d)=>tail(s*z,y,d*(1-.69*curve(.825,.902,z)))
    const rim=[[.65,.718],[.65,1.028],[.656,1.049],[.671,1.057],[.824,1.057],
      [.85,1.048],[.864,1.029],[.866,.85],[.854,.816],[.817,.775],
      [.765,.737],[.728,.717]]
    inset(ruby,face,rim,.016,.022,12)
    bead(black,close(rim).map(([z,y])=>face(z,y,.017)),.0031)
    const perimeter=[[.667,.734],[.667,1.021],[.671,1.035],[.687,1.04],
      [.816,1.04],[.833,1.034],[.843,1.021],[.843,.86],[.833,.835],
      [.798,.794],[.75,.753],[.721,.737],[.667,.734]]
    skin(light,[0,.4,1].map(k=>perimeter.map(([z,y])=>
      face(mix(z,.752,.115*k),mix(y,.9,.071*k),.022+.003*Math.sin(k*Math.PI)))))
    const top=[[.691,1.009],[.81,1.009],[.815,.953],[.69,.953]]
    const lower=[[.693,.857],[.815,.857],[.807,.823],[.753,.781],[.693,.775]]
    for(const path of [top,lower]){
      inset(mirror,face,path,.019,.009)
      inset(lens,face,path,.028,0)
      const h=path[0][1]
      for(let n=0;n<9;n++){
        const z=.702+.012*n
        bead(nickel,[face(z,h-.008,.024),face(z,h-.03,.024)],.0016,5)
      }
    }
    inset(red,face,[[.685,.939],[.819,.939],[.815,.885],[.689,.89]],.025,.013)
    bead(light,[face(.7,.913,.027),face(.807,.914,.027)],.004)
  }

  begin('Rear bumper and diffuser',[1.166,-.301,0])
  // Standard Big Bend cover, with a continuous lower apron below
  // the plate instead of the optional receiver and sensor cutouts.
  const profile=[[.624,0],[.616,.012],[.599,.018],[.569,.02],[.54,.02],
    [.468,.018],[.436,.012],[.42,.004],[.397,.005],[.372,.01],
    [.329,.003],[.301,0],[.28,-.007]]
  const bumper=profile.map(([y,d])=>grid.map(z=>tail(z,y,d*curve(.92,.806,Math.abs(z)))))
  skin(trim,bumper.slice(0,8))
  skin(liner,bumper.slice(7))
  skin(black,[bumper.at(-1),grid.map(z=>tail(z,.28,-.08))])
  skin(seal,[across(tail,.622,.633,.005),across(tail,.616,.633,.012)])
  const plateX=tail(0,.51)[0]+.025
  box(seal,plateX-.012,.518,0,.032,.174,.337,.009)
  box(black,plateX+.005,.519,0,.006,.152,.305,.002)
  for(const s of sides){
    const face=(z,y,d)=>tail(s*z,y,d)
    skin(liner,[[.614,.272],[.598,.28],[.474,.279],[.431,.247]]
      .map(([y,w])=>[face(.159,y,.006),face(.188,y,.019),face(w,y,.016)]))
    const base=[[.359,.391],[.35,.409],[.359,.439],[.491,.439],[.504,.41],[.496,.391]]
    inset(black,face,base,.012,.012)
    inset(red,face,[[.366,.398],[.366,.428],[.486,.428],[.486,.398]],.02,.01)
    const marker=[[.896,.503],[.914,.503],[.914,.554],[.896,.554]]
    inset(red,face,marker,.014,.014)
    bead(liner,[[.315,.462],[.388,.464],[.55,.464],[.623,.455],
      [.763,.452]].map(([z,y])=>face(z,y,.019)),.0026)
    skin(trim,[[.289,.658],[.326,.646],[.385,.622]].map(([y,w])=>
      [face(w-.022,y,.004),face(w,y,.016),face(w+.026,y,.002)]))
  }

  begin('Liftgate roof extension and stop light',[.662,1.156,0])
  // Painted upper header above the separate flip glass and its two
  // hinge caps. Keep the wiper arm low against the heated backlight.
  skin(paint,[[.779,.003],[.79,.012],[.832,.019],[.928,.015],[1,.001]]
    .map(([u,d])=>seq(44,t=>backlight(u,2*t-1,d))))
  const bar=(u,a,d)=>seq(24,t=>backlight(u,(2*t-1)*a,d))
  skin(black,[bar(.852,.337,.021),bar(.937,.337,.021)])
  skin(red,[bar(.861,.309,.023),bar(.927,.309,.023)])
  skin(light,[bar(.877,.303,.025),bar(.909,.303,.025)])
  for(const s of sides){
    const hinge=(u,w,d)=>[-1,1].map(i=>backlight(u,.589*s+i*w,d))
    skin(seal,[hinge(.617,.024,.004),hinge(.63,.033,.025),
      hinge(.773,.046,.033),hinge(.854,.046,.037),hinge(.875,.033,.012)])
    rod(trim,...hinge(.79,.046,.033),.015,12)
  }
  for(let i=1;i<=8;i++){
    bead(trim,bar(.084*i,.845,.0014),.00072,4)
  }
  rod(black,backlight(.087,-.084,.002),backlight(.087,-.084,.032),.022,14)
  bead(trim,[backlight(.087,-.084,.031),backlight(.145,-.044,.031),
    backlight(.152,.136,.029)],.013)
  bead(seal,seq(14,t=>backlight(.12+.012*t,mix(-.114,.379,t),.012)),.009)
  rod(black,backlight(.152,.136,.03),backlight(.127,.136,.011),.011)
}
