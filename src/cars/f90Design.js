import {optics,reverseLens} from './f90Optics.js'
import {auxiliaries} from './f90Chassis.js'
import {cabin} from './f90Cabin.js'
import {forgedWheel} from './f90Wheel.js'
import {material,seq,mix} from './bodyKit.js'

function badges({skin,strip,oval,black,alloy,satin,paint}){
  const blue=material('Bavarian blue',0x197bba,.46,.237)
  const navy=material('Motorsport blue',0x173573,.32,.257)
  const crimson=material('Motorsport red',0xdb1722,.31,.225)
  const badge=(at,scale,light)=>{
    const ink=light?alloy:black
    const pt=(u,v)=>at(u*scale,v*scale)
    for(const [i,m] of [blue,navy,crimson].entries()){
      const x=-.073+i*.014
      skin(m,[[pt(x,-.016),pt(x+.013,-.016)],[pt(x+.015,.016),pt(x+.028,.016)]])
    }
    for(const path of [
      [[-.029,-.015],[-.015,.015],[-.008,.015],[-.009,-.008],[.009,.015],[.017,.015],[.003,-.015]],
      [[.025,-.015],[.057,-.015],[.065,.003],[.032,.003],[.037,.015],[.071,.015]],
    ]) strip(ink,path.map(([u,v])=>pt(u,v)),.004*scale)
  }
  const roundel=(at,r)=>{
    const circle=(t,a,d)=>at(r*a*Math.cos(t),r*a*Math.sin(t),d)
    skin(black,[0,1].map(a=>seq(36,t=>circle(t*2*Math.PI,a,0))))
    oval(satin,(x,y)=>at(x,y,.001),0,0,r,r,.0025)
    for(let k=0;k<4;k++){
      skin(k%2===0?blue:paint,[0,.689].map(a=>seq(10,t=>circle((k+t)*Math.PI/2,a,.002))))
    }
    for(const n of [-1,0,1]){
      const a=Math.PI/2+.496*n
      strip(alloy,[circle(a-.072,.846,.003),circle(a+.072,.846,.003)],.0018)
    }
  }

  return {blue,indigo:navy,badge,roundel}
}

// F90 LCI. The short, joined kidney surrounds and twin L light guides are
// modeled in bumper coordinates so their edges wrap continuously into the wings.
function details(c){
  const projector=optics(c)
  const {begin,nose:bumper,tail,flank,roofAt,hoodAt,deckAt,patch,line,oval,strip,mesh,skin,rod,box,
    rubber,black,trim,gun,satin,alloy,lens,paint,daylight,red,led,amber,fx,rx}=c
  // Recess the inserts into the bumper surface to keep the most forward
  // point at the dimensioned front overhang, including the slat bevels.
  const nose=(u,v,d=0)=>bumper(u,v,d*.612)
  const {blue,badge,roundel}=badges(c)
  const clearLens=material('Headlamp cover',0xb7d0df,.08,.045,0,.107)
  daylight.toneMapped=false
  const silver=material('Brushed titanium',0x858e9b,.52,.29)
  const mirror=(at,s)=>(u,v,d=0)=>at(u*s,v,d)
  const close=path=>[...path,path[0]]
  begin('Twin kidney grille and double slats',[-1.29,.269,0])
  const kidney=[[.014,.921],[.046,.957],[.129,.971],[.341,.974],[.408,.959],[.453,.931],
    [.483,.881],[.488,.816],[.465,.714],[.403,.624],[.367,.596],[.314,.585],
    [.084,.587],[.041,.617],[.019,.694],[.009,.808]]
  for(const s of [-1,1]){
    const f=mirror(nose,s)
    patch(rubber,f,kidney,.014,.027)
    line(black,f,close(kidney),.034,.0175)
    line(gun,f,close(kidney.map(([x,y])=>[.25+(x-.25)*.953,.786+(y-.786)*.931])),.041,.004)
    for(let i=0;i<7;i++){
      const x=.069+.058*i
      const lo=[.626,.607,.607,.607,.61,.61,.651][i]
      const hi=i===6?.925:.949
      for(const d of [-.009,.009]){
        const p=x+d
        skin(black,[[p-.006,.022],[p-.003,.039],[p+.003,.041],[p+.006,.028]]
          .map(([z,h])=>seq(9,t=>f(z+.006*Math.sin(Math.PI*t),mix(lo,hi,t),h))))
        line(gun,f,[[p+.003,lo],[p+.004,hi]],.042,.0019)
      }
    }
  }
  patch(black,nose,[[-.034,.912],[.034,.912],[.021,.704],[-.017,.704]],.034)
  patch(black,nose,[[.232,.884],[.408,.884],[.407,.794],[.232,.794]],.046)
  badge((u,v)=>nose(.317+u,.842+v*1.45,.05),.862,true)

  begin('Blue and white roundels',[-.618,.917,0])
  roundel((x,y,d)=>{
    const p=hoodAt(.041+y*.674,x/.818)
    p[1]+=.006+d
    return p
  },.041)
  roundel((x,y,d)=>tail(-x,.883+y*1.06,.022+d),.036)

  begin('M lower intake and corner scoops',[-1.327,-.309,0])
  const center=[[-.367,.388],[.367,.388],[.389,.37],[.447,.197],[.439,.151],[.376,.091],
    [.318,.086],[-.318,.086],[-.376,.091],[-.439,.151],[-.447,.197],[-.389,.37]]
  patch(rubber,nose,center,.017,.033)
  mesh(trim,nose,center,.04,.025)
  line(black,nose,close(center),.029,.009)
  line(black,nose,[[-.472,.126],[-.391,.048],[-.31,.026],[.31,.026],[.391,.048],[.472,.126]],.026,.013)
  for(const s of [-1,1]){
    const f=mirror(nose,s)
    const pocket=[[.421,.412],[.517,.486],[.553,.51],[.752,.544],[.782,.54],[.805,.461],
      [.84,.128],[.818,.108],[.632,.118],[.569,.157],[.514,.324]]
    patch(rubber,f,pocket,.016)
    mesh(trim,f,[[.542,.389],[.769,.411],[.801,.194],[.599,.17]],.049,.021)
    patch(black,f,[[.453,.409],[.502,.49],[.554,.517],[.743,.513],[.781,.473],[.816,.155],
      [.759,.221],[.735,.367],[.542,.391]],.03,.024)
    line(gun,f,[[.575,.208],[.709,.25],[.773,.188]],.039,.009)
    patch(black,f,[[.46,.384],[.553,.425],[.756,.453],[.785,.408],[.657,.39],[.517,.352]],.044)
    patch(trim,f,[[.546,.294],[.723,.328],[.77,.289],[.711,.283],[.572,.257]],.038)
    line(paint,f,[[.408,.089],[.523,.108],[.648,.113],[.803,.105]],.014,.015)
    oval(gun,(x,y)=>f(x,y,.018),.404,.493,.012,.018,.0017)
    line(black,f,[[.477,.025],[.769,.023],[.873,.059]],.019,.011)
  }
  // Central driver assistance sensor and its inset surround.
  patch(black,nose,[[-.094,.35],[.094,.35],[.091,.196],[-.091,.196]],.044)
  patch(gun,nose,[[-.076,.331],[.076,.331],[.075,.214],[-.075,.214]],.047)
  patch(black,nose,[[-.069,.322],[.069,.322],[.068,.224],[-.068,.224]],.05)
  rod(lens,nose(0,.815,.031),nose(0,.815,.049),.012)

  for(const s of [-1,1]){
    const side=s>0?'Driver':'Passenger'
    const f=mirror(nose,s),t=mirror(tail,s)
    const wing=(x,y,d=0)=>flank(s,x,y,d)
    begin(side+' adaptive LED headlamp',[-1.019,.414,s*.777])
    const lamp=[[.458,.918],[.653,.958],[.913,.982],[1,.977],[1,.77],[.887,.721],
      [.755,.707],[.479,.737],[.459,.787]]
    patch(black,f,lamp,.018,.022)
    line(trim,f,close(lamp),.021,.004)
    for(const [u,v] of [[.565,.824],[.768,.808]]){
      patch(gun,f,[[u-.081,v+.081],[u+.099,v+.104],[u+.052,v-.057],[u-.074,v-.046]],.022)
      projector(f,u,v+.009,.026,.026)
      line(silver,f,[[u-.036,v+.048],[u+.038,v+.051]],.034,.005)
      line(daylight,f,[[u-.079,v-.042],[u+.038,v-.047],[u+.058,v-.041],
        [u+.069,v-.025],[u+.104,v+.090]],.042,.008)
      line(daylight,f,[[u-.074,v-.038],[u+.035,v-.043],[u+.059,v-.035],[u+.101,v+.09]],.046,.0035)
      line(blue,f,[[u+.028,v+.105],[u+.099,v+.108]],.033,.0035)
    }
    line(satin,f,[[.479,.917],[.688,.944],[.916,.96],[.995,.949]],.023,.004)
    patch(clearLens,f,lamp,.062,0)
    const h=c.belt(fx)
    patch(black,wing,[[fx-.021,h-.001],[fx+.164,h+.031],[fx+.216,h+.01],[fx+.141,h-.069],[fx-.023,h-.139]],.01)
    line(lens,wing,[[fx-.015,h-.054],[fx+.163,h+.005]],.018,.014)
    line(amber,wing,[[fx+.068,.366],[fx+.101,.495]],.008,.009)

    begin(side+' Competition fender gill',[-.65,.322,s*1.426])
    const gill=[[-1.264,.816],[-1.222,.846],[-.984,.824],[-1.135,.786],[-1.064,.71],[-1.112,.706]]
    patch(black,wing,gill,.013,.031)
    line(gun,wing,[[-1.251,.814],[-1.11,.728]],.019,.006)
    badge((u,v)=>wing(-1.153+u*s,.814+v,.022),.604,true)
    begin(side+' L-shaped rear lamp',[.975,.308,s*.653])
    const back=[[.34,.762],[.598,.795],[.709,.881],[.789,.897],[.946,.86],[1,.828],
      [1,.683],[.867,.59],[.657,.573],[.296,.569]]
    patch(black,t,back,.015)
    patch(red,t,[[.353,.744],[.606,.768],[.742,.856],[.906,.826],[1,.79],[1,.715],[.958,.663],
      [.819,.61],[.335,.602]],.021)
    const light=[[.354,.655],[.701,.674],[.814,.69],[.863,.734],[.854,.774],[.781,.793],[.707,.777]]
    line(led,t,light,.029,.014)
    line(red,t,[[.34,.589],[.702,.603],[.883,.635]],.027,.006)
    reverseLens(c,t,[.383,.721],[.558,.736],.029,.008)
    line(trim,t,[[.581,.783],[.595,.568]],.041,.005)
    const y=c.belt(rx)
    patch(black,wing,[[rx,t(1,.828)[1]],[rx-.289,y-.147],[rx-.32,y-.179],
      [rx-.25,y-.224],[rx,t(1,.683)[1]]],.015)
    patch(red,wing,[[rx,t(1,.79)[1]],[rx-.279,y-.158],[rx-.296,y-.176],
      [rx-.241,y-.201],[rx,t(1,.715)[1]]],.021)
    line(led,wing,[[rx-.269,y-.169],[rx-.153,y-.182],[rx,t(1,.758)[1]]],.026,.006)
  }

  begin('Competition trunk lip and trim',[1.122,.652,0])
  skin(black,[[.003,.004],[.008,.025],[.036,.029],[.091,.004]].map(([u,h])=>seq(46,t=>{
    const v=2*t-1,p=deckAt(u+.045*v*v,v*.844)
    p[1]+=h*(1-.808*v**6)
    return p
  })))
  line(trim,tail,[[-.59,.577],[-.536,.427],[-.49,.406],[.487,.405],[.539,.433],[.593,.585]],.013,.004)
  patch(trim,tail,[[-.227,.741],[.227,.741],[.193,.513],[-.193,.513]],.017)
  patch(black,tail,[[-.182,.718],[.182,.718],[.182,.531],[-.182,.531]],.023)
  line(alloy,tail,[[-.185,.769],[.185,.769]],.021,.005)
  badge((u,v)=>tail(-.416-u,.881+v,.026),1.021,false)
  begin('Gloss black quad exhaust diffuser',[1.237,-.277,0])
  const diffuser=[[-.813,.018],[-.793,.263],[-.768,.311],[-.542,.288],[-.422,.237],
    [.419,.237],[.558,.29],[.755,.31],[.804,.264],[.823,.012]]
  patch(black,tail,diffuser,.017,.041)
  line(gun,tail,[[-.388,.032],[-.304,.182],[-.252,.197],[.245,.197],[.311,.182],[.393,.031]],.028,.011)
  for(const s of [-1,1]){
    const t=mirror(tail,s)
    line(trim,t,[[.074,.038],[.117,.158],[.283,.159],[.345,.038]],.027,.01)
    line(red,t,[[.778,.05],[.768,.245]],.021,.012)
    oval(trim,(u,v)=>t(u,v,.008),.492,.354,.011,.012,.002)
  }
  begin('Roof aerial',[.462,1.413,0])
  skin(black,[[.094,.037,0],[.079,.03,.008],[.038,.016,.029],[.009,.005,.038]].map(([d,b,h])=>
    seq(24,t=>{
      const x=c.roofFinish-.154+d*Math.cos(t*Math.PI*2)+h*1.32
      const p=roofAt(x,b*Math.sin(t*Math.PI*2))
      p[1]+=h+.001
      return p
    })))
  begin('Carbon roof edge channels',[.071,1.447,0])
  for(const s of [-1,1]){
    skin(black,[.395,.424,.448].map((v,i)=>seq(26,t=>{
      const p=roofAt(mix(c.roofStart,c.roofFinish,t),s*(v+.113*(1-t)))
      p[1]+=.002+(i===1?.009:.003)*Math.sin(Math.PI*t)
      return p
    })))
    strip(paint,seq(26,t=>roofAt(mix(c.roofStart,c.roofFinish,t),s*.954)),.014)
  }
}

export const design={
  roofProfile:{frontDrop:.036,peak:.437,rearDrop:.043,glassDrop:.412},
  haunch:{front:.56,rear:.65,power:2.2,flute:[.155,.233]},
  bonnet:{dome:.042,wing:.018},
  wingMirrors:true,hoodCreases:true,smoke:true,darkRoof:true,lightPillars:true,fuelSide:-1,manual:false,
  sill:.161,gap:.039,lip:.032,flare:.023,crease:.029,
  firstDoor:-.843,division:.214,deck:1.982,roofStart:-.159,roofFinish:1.011,
  sideEnd:1.459,rake:.337,noseHeight:.536,hoodHeight:.607,cowlHeight:.656,
  waistHeight:.667,quarterHeight:.692,tailHeight:.67,
  leather:0x221f25,insert:0x433237,accent:0x4981b5,
  details,auxiliaries,mirrorHalfSpan:1.063,wheel:forgedWheel,
  interior:c=>cabin({...c,...badges(c)}),
}
