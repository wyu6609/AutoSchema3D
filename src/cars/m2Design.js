import {performanceManual} from './performanceManual.js'
import {CircleGeometry} from 'three'
import {material,mix,seq} from './bodyKit.js'
import {g87} from './m2Sections.js'
import {registerTrim} from './panelTools.js'
import {interior as mCabin} from './m3Interior.js'
import {auxiliaries} from './m3Chassis.js'

// 930M staggered wheels. The fork of each pair is set back into the hub.
function wheel({wheel,B,lip,color,edge,radial,Z,low}){
  const bead=lip*.53
  for(let i=0;i<10;i++){
    const angle=i*Math.PI/5
    const root=radial(.056,angle,bead+.011)
    const knee=radial(B*.391,angle,bead+.023)
    wheel.bar(color,root,knee,.026,.022)
    for(const s of [-1,1]){
      const at=(r,t,d)=>radial(B*r,angle+s*t,d)
      const fork=at(.55,.075,bead+.033),tip=at(.991,.119,lip-.009)
      wheel.bar(color,knee,fork,.015,.023)
      wheel.bar(color,fork,tip,.012,.018)
      wheel.bar(edge,at(.55,.075,bead+.043),at(.991,.119,lip+.001),.005,.002)
    }
  }
  wheel.disk(0x121822,[0,0,bead+.033],Z,.032,.004,28)
  for(let i=0;i<4;i++)wheel.put(new CircleGeometry(.021,low?5:10,i*Math.PI/2,Math.PI/2),
    i%2?0x1b78c3:0xebf2fa,[0,0,bead+.0355])
}

function interior(c){
  mCabin(c)
  const {part,box,leather,black,insert,rearX:x,config:{floor:h}}=c
  part('Rear centre divider and storage tray',[.385,.615,0])
  box(leather,x-.012,h+.138,0,.478,.252,.396,.043)
  box(black,x-.039,h+.253,0,.343,.039,.247,.016)
  box(insert,x-.039,h+.273,0,.312,.007,.209,.003)
  box(leather,x+.198,h+.464,0,.147,.568,.396,.043)
  box(insert,x+.127,h+.483,0,.042,.443,.325,.017)
}

function selector({rod,skin,strip,black,leather,satin,daylight,led},x,h,z){
  const at=(u,v,y)=>[x+v,h+y,z-u]
  const gaiter=[[.056,0],[.049,.021],[.031,.044],[.017,.073]]
  skin(leather,gaiter.map(([r,y])=>seq(26,t=>at(r*Math.cos(t*2*Math.PI),r*Math.sin(t*2*Math.PI),y))))
  strip(led,gaiter.map(([r,y])=>at(0,r,y)),.0016)
  rod(satin,at(0,0,.073),at(0,0,.099),.014,16)
  rod(black,at(0,0,.089),at(0,0,.143),.032,24)
  rod(satin,at(0,0,.143),at(0,0,.146),.032,24)
  rod(black,at(0,0,.146),at(0,0,.148),.029,24)
  const mark=(a,b)=>strip(daylight,[at(...a,.149),at(...b,.149)],.0012)
  mark([-.019,0],[.014,0])
  mark([-.019,0],[-.019,-.012])
  for(const u of [-.008,.003,.014])mark([u,-.012],[u,.012])
}

function details(c){
  const {begin,patch,mesh,strip,skin,line,oval,nose,tail,flank,roofAt,roofStart,roofFinish,
    hoodAt,deckAt,gun,black,trim,lens,red,led,amber,daylight,alloy,satin,paint}=c
  const blue=material('M blue',0x1677bd,.36,.22)
  const dark=material('M gloss kidney slats',0x252b34,.44,.21)
  const recessed=material('Duct shadow',0x05070b,.07,.84)
  const roundel=at=>{
    const disk=(a,r,d)=>at(r*Math.cos(a),r*Math.sin(a),d)
    skin(black,[0,.041].map(r=>seq(32,t=>disk(t*Math.PI*2,r,.005))))
    oval(satin,(x,y)=>at(x,y,.006),0,0,.041,.041,.002)
    for(let n=0;n<4;n++)skin(n%2?alloy:blue,[0,.028].map(r=>seq(8,t=>disk((n+t)*Math.PI/2,r,.007))))
  }
  const badge=at=>{
    for(const [i,m] of [blue,lens,led].entries())strip(m,[at(-.047+.008*i,-.01),at(-.038+.008*i,.01)],.0038)
    for(const p of [[[-.018,-.01],[-.009,.01],[-.005,-.004],[.007,.01],[.001,-.01]],
      [[.012,.01],[.036,.01],[.032,0],[.013,0],[.009,-.01],[.03,-.01]]])strip(alloy,p.map(v=>at(...v)),.0023)
  }
  begin('Hood roundel',[-.35,.87,0])
  roundel((u,v,d)=>{
    const p=hoodAt(.068+.687*v,u/.788)
    p[1]+=d
    return p
  })
  begin('Trunk roundel and M2 script',[.48,.78,0])
  roundel((u,v,d)=>tail(-u/.843,.865+v*1.11,.009+d))
  badge((u,v)=>tail(-.381-u/.843,.76+v*1.11,.021))

  begin('Central lower intake and splitter',[-1.234,-.21,0])
  const intake=[[-.49,.067],[-.461,.42],[-.421,.448],[.421,.448],[.461,.42],[.49,.067]]
  patch(recessed,nose,intake,.014,.021)
  mesh(trim,nose,[[-.443,.094],[-.418,.413],[.418,.413],[.443,.094]],.052,.019)
  line(black,nose,[...intake,intake[0]],.022,.012)
  line(dark,nose,[[-.93,.058],[-.557,.041],[0,.028],[.557,.041],[.93,.058]],.019,.016)

  begin('Rear diffuser and four exhaust recesses',[1.208,-.243,0])
  patch(black,tail,[[-.78,.012],[-.644,.302],[-.585,.325],[.585,.325],[.644,.302],[.78,.012]],.009,.016)
  for(const x of [-.204,-.122,.122,.204])line(trim,tail,[[x,.044],[x,.228]],.022,.012)
  patch(trim,tail,[[-.174,.134],[.174,.134],[.174,.234],[-.174,.234]],.018)
  line(dark,tail,[[-.65,.327],[0,.327],[.65,.327]],.018,.009)
  begin('Black deck lip spoiler',[.684,.859,0])
  skin(black,[[.068,.003],[.036,.023],[.007,.027],[.002,.001]].map(([t,h])=>seq(40,k=>{
    const a=k*2-1,p=deckAt(t,.823*a)
    p[1]+=h*(1-.901*a**8)
    return p
  })))
  for(const s of [-1,1]){
    const side=s>0?'Driver':'Passenger'
    const front=(u,v,d)=>nose(s*u,v,d)
    const back=(u,v,d)=>tail(s*u,v,d)
    const wing=(x,y,d)=>flank(s,x,y,d)
    begin(side+' horizontal kidney grille',[-1.168,.126,s*.298])
    const kidney=[[.024,.596],[.031,.87],[.068,.903],[.409,.898],[.441,.861],
      [.443,.679],[.399,.574],[.066,.565]]
    patch(recessed,front,kidney,.011,.018)
    for(let i=0;i<5;i++){
      const y=.603+.062*i,x=.394+Math.min(i,2)*.013
      line(dark,front,[[.05,y],[x,y+.005]],.023,.011)
      line(gun,front,[[.05,y+.014],[x,y+.019]],.023,.0023)
    }
    line(black,front,[...kidney,kidney[0]],.023,.01)
    if(s===1)badge((u,v)=>front(.326+u/.874,.773+v/.62,.041))
    begin(side+' box cooling duct',[-1.119,-.218,s*.811])
    const box=[[.565,.143],[.56,.519],[.587,.557],[.867,.56],[.902,.521],[.91,.134],[.884,.107],[.591,.109]]
    patch(recessed,front,box,.01,.017)
    line(dark,front,[...box,box[0]],.019,.009)
    for(let i=0;i<6;i++)line(trim,front,[[.593,.171+.061*i],[.842,.171+.061*i]],.015,.004)
    line(black,front,[[.844,.134],[.847,.533]],.023,.013)
    begin(side+' U-shaped LED headlamp',[-.864,.51,.754*s])
    const lamp=[[.469,.897],[.512,.922],[.767,.957],[.964,.963],[.99,.816],
      [.903,.748],[.782,.704],[.553,.712],[.491,.774]]
    patch(black,front,lamp,.014,.02)
    line(gun,front,[...lamp,lamp[0]],.019,.004)
    line(lens,front,[[.51,.883],[.793,.923],[.943,.934]],.021,.009)
    patch(lens,front,[[.576,.8],[.586,.885],[.702,.891],[.711,.812]],.024,.01)
    oval(satin,(u,v)=>front(u,v,.029),.643,.846,.048,.051,.004)
    line(daylight,front,[[.545,.841],[.568,.771],[.598,.756],[.706,.753],[.739,.774],[.788,.87]],.033,.01)
    line(amber,wing,[[-1.902,.57],[-1.822,.586]],.011,.006)
    begin(side+' L-shaped rear lamp',[.945,.436,.767*s])
    const lampBack=[[.421,.856],[.459,.891],[.835,.881],[.969,.846],[.992,.762],
      [.878,.708],[.546,.699],[.438,.771]]
    patch(black,back,lampBack,.015,.024)
    line(red,back,[[.457,.84],[.837,.831],[.953,.821],[.915,.765],[.802,.736],[.558,.739]],.027,.019)
    line(led,back,[[.455,.847],[.848,.84],[.948,.826],[.904,.767],[.774,.753],[.569,.751]],.044,.006)
    line(satin,back,[[.571,.794],[.789,.798]],.026,.008)
    patch(black,wing,[[1.924,.902],[2.043,.906],[2.043,.824],[1.983,.836]],.012)
    line(red,wing,[[1.931,.891],[2.038,.886]],.02,.009)
    begin(side+' rear corner air guide and reflector',[1.086,-.062,s*.908])
    const vent=[[.711,.182],[.702,.541],[.736,.583],[.896,.588],[.911,.339],[.8,.146]]
    patch(black,back,vent,.015,.016)
    line(red,back,[[.749,.382],[.751,.559]],.028,.011)
    line(trim,back,[[.879,.524],[.865,.331],[.808,.213]],.029,.009)
    begin(side+' gloss rocker blade',[.024,-.099,1.178*s])
    patch(black,wing,[[-.971,.152],[-.952,.209],[.693,.194],[.971,.253],[.936,.152]],.041,.056)
    line(gun,wing,[[-.954,.173],[.657,.169],[.931,.214]],.044,.003)
  }
  begin('Carbon roof channels and antenna',[.04,1.136,0])
  for(const s of [-1,1])strip(paint,seq(34,t=>roofAt(mix(roofStart,roofFinish,t),s*.957)),.011)
  skin(black,[[.978,.003,.001],[1.023,.027,.024],[1.085,.021,.05],[1.122,.005,.01]].map(
    ([x,w,h])=>seq(16,t=>{
      const p=roofAt(x,w*Math.cos(t*Math.PI))
      p[1]+=h*Math.sin(t*Math.PI)-.003
      return p
    })))
}

export const design={
  transmission:performanceManual,
  sections:g87,register:registerTrim,coupe:true,headerMatch:true,archPower:2.11,lip:.036,
  bonnet:{dome:.02,wing:.019},wingMirrors:true,smoke:true,darkRoof:true,lightPillars:true,
  mirrorHalfSpan:1.04,mirrorStation:-.398,mirrorRise:.016,
  handles:{height:.108,inset:.012,offset:.192},pillarRake:.071,glassInset:.123,
  quarterSweep:.144,quarterDivider:false,sideEnd:1.343,
  leather:0x1f2024,insert:0x454a50,accent:0x3087cf,manual:true,
  details,wheel,interior,selector,auxiliaries,
}
