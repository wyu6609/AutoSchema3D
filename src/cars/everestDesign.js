import {fordAutomatic} from './performanceAutomatics.js'
import {seq,mix,curve,material} from './bodyKit.js'
import {registerTrim} from './panelTools.js'
import {fuelTank} from './4runnerChassis.js'
import {suvTransfer as transfer} from './suvTransfer.js'
import {X,Y,Z,rot,circle} from './castings.js'

// Australian MY23.5 Sport 3.0 V6. 4,940 mm includes the receiver, while
// 1,841 mm is measured at the antenna base. The steering column sits on -Z.
// https://resource.digitaldealer.com.au/pdf/1159477458641274a5246e7248528841.pdf
const sides=[-1,1]
const both=p=>[...p.slice(1).reverse().map(([x,y])=>[-x,y]),...p]
const label=s=>s===1?'Left':'Right'
const edge=.592,cut=.363

export const design={
  transmission:fordAutomatic,
  details,centerScreen,auxiliaries,rearLocator,rearFascia,transfer,fuelTank,register:registerTrim,
  smoke:true,lightPillars:true,darkHandles:true,rhd:true,quarterPillar:[1.156,.093,-.07],
  roofProfile:{frontDrop:.043,peak:.45,rearDrop:.017,glassDrop:.33},
  haunch:{front:.582,rear:.604,power:3.9,flute:[.179,.216]},
  archPower:2.39,bonnet:{dome:.03,wing:.022},quarterSweep:.169,
  firstDoor:-.872,division:.259,roofStart:-.297,roofFinish:1.998,deck:2.274,
  mirrorHalfSpan:1.077,sideEnd:2.028,pillarRake:.021,quarterTip:.37,rake:.215,
  noseRake:.027,noseHeight:.644,hoodHeight:.682,cowlHeight:.694,
  waistHeight:.687,quarterHeight:.708,tailHeight:.719,
  sill:.427,gap:.068,lip:.048,crease:.014,flare:.022,leather:0x242733,insert:0x31353a,accent:0x315a91,
}

function badge(c,at,x,y,size){
  const {patch,oval,alloy,line,blue}=c
  const face=(u,v,h=0)=>at(x+u*size,y+v*size,.056+h)
  patch(blue,face,seq(30,t=>[.133*Math.cos(t*2*Math.PI),.061*Math.sin(t*2*Math.PI)]).slice(0,-1),.002,.003)
  oval(alloy,(u,v)=>face(u,v,.006),0,0,.132,.061,.004)
  line(alloy,face,[[-.092,.012],[-.079,.03],[-.022,.026],[.009,.029]],.01,.0026)
  line(alloy,face,[[-.034,.025],[-.064,-.025],[-.082,-.027],[-.086,-.016]],.01,.0026)
  line(alloy,face,[[-.066,.001],[-.031,.006]],.01,.0024)
  for(const u of [-.015,.052])oval(alloy,(u,v)=>face(u,v,.009),u,-.009,.015,.017,.0021)
  line(alloy,face,[[.002,-.005],[.012,.007],[.015,-.018],[.026,.004],[.039,.007]],.01,.0024)
  line(alloy,face,[[.088,.027],[.064,-.02],[.082,-.014]],.01,.0025)
}

function grille(c){
  const {begin,nose,patch,line,trim,gun,black,daylight,satin,lens,amber,alloy,flank}=c
  begin('Gloss black honeycomb grille and oval',[-1.27,.281,0])
  const grille=both([[0,.926],[.501,.936],[.565,.871],[.557,.584],[.397,.376],[0,.371]])
  patch(black,nose,grille,.022)
  line(trim,nose,[...grille,grille[0]],.029,.012)
  for(let j=0;j<6;j++)for(let i=-6;i<=6;i++){
    const u=.079*(i+j%2*.5),v=.424+j*.084
    if(Math.abs(u)>.364+.132*curve(.417,.648,v))continue
    const cell=[[0,-.048],[-.039,-.022],[-.039,.024],[0,.048],[.039,.024],[.039,-.022],[0,-.048]]
    line(trim,nose,cell.map(([x,y])=>[u+x,v+y]),.035,.0046)
  }
  patch(black,nose,both([[0,.748],[.674,.745],[.663,.605],[0,.602]]),.042)
  line(gun,nose,[[-.623,.72],[0,.722],[.623,.72]],.045,.006)
  badge(c,nose,0,.678,1)
  begin('Front bumper and lower valance',[-1.166,-.21,0])
  patch(black,nose,both([[0,.326],[.463,.317],[.604,.123],[.879,.038],[.967,.081],[.988,.009],[0,-.113]]),.026)
  patch(trim,nose,both([[0,.133],[.553,.127],[.471,-.083],[0,-.086]]),.034)
  patch(black,nose,both([[0,.342],[.193,.345],[.192,.186],[0,.184]]),.039)
  for(const h of [.167,.217,.267])line(gun,nose,[[-.469,h],[.469,h]],.034,.005)
  for(const s of sides){
    begin(label(s)+' C-clamp headlamp',[-.892,.413,.71*s])
    const at=(u,v,d)=>nose(s*u,v,d)
    const outline=[[.52,.929],[.822,.935],[.908,.902],[.942,.676],[.902,.513],[.831,.472],
      [.529,.469],[.58,.617],[.677,.631],[.672,.754],[.559,.761]]
    patch(black,at,outline,.024)
    line(satin,at,[...outline,outline[0]],.029,.005)
    for(const v of [.588,.789]){
      c.oval(gun,(u,v)=>at(u,v,.031),.735,v,.071,.072,.016,.68)
      c.oval(lens,(u,v)=>at(u,v,.038),.737,v,.044,.041,.014)
      line(alloy,at,[[.714,v],[.768,v]],.049,.005)
    }
    line(daylight,at,[[.563,.895],[.836,.896],[.867,.852],[.879,.563],[.839,.516],[.571,.512]],.047,.012)
    line(amber,at,[[.901,.626],[.903,.837]],.038,.005)
    patch(black,at,[[.67,.374],[.846,.387],[.841,.279],[.787,.179],[.682,.161]],.017)
    line(daylight,at,[[.701,.305],[.794,.311]],.025,.011)
    begin(label(s)+' fender vent and step board',[.028,-.281,1.061*s])
    const wall=(x,y,d)=>flank(s,x,y,d)
    patch(black,wall,[[-1.093,1.14],[-.967,1.137],[-.972,.927],[-1.059,.87]],.011)
    line(gun,wall,[[-1.067,1.112],[-1.03,1.062],[-.991,1.112]],.019,.006)
    c.box(black,.026,.367,.878*s,1.861,.069,.165,.022)
    for(let i=-8;i<=8;i++)c.box(trim,i*.101,.403,.914*s,.072,.012,.08)
    for(const x of [-.671,.027,.742])c.rod(gun,[x,.468,.465*s],[x,.362,.834*s],.023)
  }
}

function rearFascia({skin,tail,paint,rubber}){
  skin(paint,seq(13,t=>seq(54,u=>tail(u*2-1,mix(.083,cut,t)))))
  for(const s of sides){
    skin(paint,seq(18,t=>seq(19,u=>tail(s*mix(edge,1,u),mix(cut,1,t)))))
    const seam=seq(14,t=>tail(edge*s,mix(cut,1,t)))
    skin(rubber,[seam,seam.map(([x,y,z])=>[x-.274,y,z-.019*s])])
  }
}

function details(c){
  const {begin,tail,skin,patch,line,strip,black,red,led,gun,trim,paint,lens,alloy,box,roofAt}=c
  paint.color.setHex(0xededec)
  paint.userData.bodyPaint=true
  c.blue=material('Ford blue',0x092452,.264,.14)
  grille(c)
  begin('Liftgate panel and Everest trim',[.422,1.092,0])
  skin(paint,seq(21,t=>seq(52,v=>tail((edge-.006)*(v*2-1),mix(cut+.004,1,t)))))
  patch(black,tail,both([[0,.888],[.591,.886],[.59,.801],[0,.802]]),.021)
  const letters={E:['99090090','0474'],V:['094099'],R:['00097997957404','4490'],S:['990905959000'],T:['0999','4940']}
  ;[...'EVEREST'].forEach((ch,i)=>{
    for(const run of letters[ch]){
      const stroke=[]
      for(let k=0;k<run.length;k+=2)stroke.push(tail(.081*(3-i)-.005*(Number(run[k])-4.5),.822+.0048*Number(run[k+1]),.027))
      strip(gun,stroke,.0036)
    }
  })
  badge(c,(u,v,d)=>tail(-u,v,d-.037),0,.956,.61)
  patch(trim,tail,both([[0,.735],[.203,.74],[.203,.555],[0,.556]]),.017)
  line(black,tail,[[-.561,.381],[.561,.381]],.009,.003)
  begin('Rear valance and tow receiver',[1.089,-.262,0])
  patch(trim,tail,both([[0,.125],[.51,.123],[.747,.212],[.977,.166],[.992,.016],[0,-.097]]),.032)
  box(trim,2.469,.353,0,.311,.083,.089,.007)
  box(black,2.628,.353,0,.018,.058,.061,.004)
  for(const s of sides){
    begin(label(s)+' rear lamp',[.929,.386,.715*s])
    const at=(u,v,d)=>tail(s*u,v,d)
    patch(black,at,[[.433,.892],[.946,.891],[.954,.716],[.908,.616],[.693,.617],[.482,.732]],.024)
    line(red,at,[[.451,.866],[.821,.867],[.884,.823],[.884,.688],[.815,.651],[.663,.667]],.036,.024)
    line(led,at,[[.456,.863],[.827,.864],[.874,.816],[.874,.695],[.807,.668]],.047,.007)
    patch(lens,at,[[.514,.8],[.783,.799],[.75,.71],[.585,.727]],.035)
    line(alloy,at,[[.574,.768],[.738,.762]],.041,.006)
    patch(black,at,[[.597,.312],[.875,.33],[.836,.184],[.704,.143]],.019)
    line(red,at,[[.663,.287],[.833,.303],[.804,.217]],.035,.019)
    begin(label(s)+' roof rail',[.186,1.417,.276*s])
    skin(black,seq(32,t=>{
      const [x,y,z]=roofAt(mix(-.165,1.923,t),s*.864)
      const h=.017+.061*curve(0,.1,t)*curve(1,.9,t)
      return [[-.016,0],[-.019,h-.008],[-.012,h],[.016,h],[.021,h-.011],[.021,.003]].map(([d,v])=>[x,y+v,z+d])
    }))
  }
  begin('Liftgate spoiler',[.643,1.313,0])
  skin(paint,[[1.939,1.792],[1.989,1.828],[2.254,1.793],[2.286,1.752],[2.24,1.738],[1.973,1.751],[1.939,1.792]]
    .map(([x,y])=>seq(22,t=>[x-.051*(t*2-1)**6,y-.036*(t*2-1)**2,.738*(t*2-1)])))
  box(led,2.274,1.771,0,.013,.014,.357,.006)
}

function centerScreen(c){
  const {part,box,rod,dash,y,black,screen,satin,lens,accent,leather,trim,insert}=c
  part('Portrait central display and climate panel',[-.133,.667,0])
  box(black,dash+.188,y-.082,0,.093,.342,.236,.026)
  box(screen,dash+.238,y-.057,0,.014,.257,.193,.007)
  for(let j=0;j<4;j++)for(let k=-1;k<=1;k++)
    box(j===2?accent:lens,dash+.247,y+.031-.052*j,.051*k,.006,.039,.041,.002)
  for(const s of sides){
    rod(satin,[dash+.227,y-.22,s*.068],[dash+.257,y-.22,s*.068],.02)
    part(label(s)+' third row seat',[.695,.368,s*.388])
    const z=s*.307
    box(trim,1.562,.956,z,.451,.084,.503,.038)
    box(leather,1.512,1.012,z,.434,.095,.517,.039)
    box(leather,1.772,1.245,z,.121,.477,.516,.055)
    box(insert,1.707,1.245,z,.031,.351,.336,.015)
    box(leather,1.798,1.544,z,.116,.172,.236,.034)
    for(const q of sides)rod(satin,[1.799,1.432,z+.072*q],[1.799,1.497,z+.072*q],.007)
  }
}

function rearLocator({item},{x,radius},mount){
  const link=item('Watt linkage and centre pivot','suspension',[.315,-.106,0])
  const p=[x+.162,radius,0]
  link.disk(0x535862,p,X,.044,.076,16)
  link.bar(0x424952,[p[0],p[1]-.088,0],[p[0],p[1]+.088,0],.029,.046)
  for(const s of sides){
    const y=p[1]+.074*s,end=[p[0],y,.467*s]
    link.rod(0x989da4,[p[0],y,0],end,.016)
    link.disk(0x282928,end,X,.028,.047)
    mount.bar(0x444b51,end,[x+.156,.571,.467*s],.039,.05)
  }
}

function auxiliaries({item,axis,tire}){
  const dog=item('Rear differential lock and activation collar','drive',[.273,.185,.169])
  dog.disk(0x485058,[axis,tire,.135],Z,.063,.034,24)
  circle(12,a=>dog.box(0x90979e,[axis+.062*Math.cos(a),tire+.062*Math.sin(a),.135],[.015,.012,.031],0,rot(Z,a)))
  const spare=item('Underfloor spare tire and carrier','wheels',[.661,-.511,0])
  spare.lathe(0x1a1b1e,[2.09,.371,0],Y,[[.244,-.098],[.335,-.127],[tire,-.103],[tire,.103],[.335,.127],[.244,.098],[.244,-.098]],44)
  spare.disk(0x393c44,[2.09,.395,0],Y,.249,.091,32)
}
