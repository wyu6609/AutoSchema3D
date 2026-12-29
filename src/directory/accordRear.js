import {material,mix,seq,curve} from '../cars/bodyKit.js'

const sides=[-1,1]
const range=(a,b,n)=>seq(n,t=>mix(a,b,t))
const mirror=a=>[...a.slice(1).reverse().map(u=>-u),...a]
const hill=(x,w)=>Math.exp(-((x/w)**2))

// Wide, shallow letters on the LH side of the recessed trunk pressing.
const oval=[[3,0],[14,0],[17,2],[17,6],[14,8],[3,8],[0,6],[0,2]]
const eye=[[4,1.8],[13,1.8],[14,2.8],[14,5.2],[13,6.2],[4,6.2],[3,5.2],[3,2.8]]
const letters={
  A:[[[0,0],[6.4,8],[10.6,8],[17,0],[13.5,0],[12.1,1.9],[4.9,1.9],[3.5,0]],
    [[6.3,3.6],[10.7,3.6],[8.5,6.6]]],
  C:[[[3,0],[16,0],[16,1.8],[4,1.8],[3,2.8],[3,5.2],[4,6.2],[16,6.2],[16,8],[3,8],[0,6],[0,2]]],
  O:[oval,eye],
  R:[[[0,0],[3,0],[3,2.7],[8.5,2.7],[13,0],[17,0],[12.5,2.7],
    [15,2.7],[17,4.2],[17,6.5],[15,8],[0,8]],[[3,4.5],[13.6,4.5],[14,5.6],[13.6,6.2],[3,6.2]]],
  D:[[[0,0],[13,0],[17,2.4],[17,5.6],[13,8],[0,8]],eye]
}

export function accordRear(c){
  const {begin,skin,bead,rod,panel,paint,seal,trim,liner,black,silver,
    backlight,tail:section,short}=c
  const chrome=material('Polished Honda lettering',0xe5ebee,.78,.15)
  const red=material('Ruby reflex lens',0x9b0412,.27,.18,0x4b0108)
  const led=material('Red LED running light',0xf8101e,.21,.16,0xad0210)
  const garnet=material('Smoked upper optic',0x410710,.3,.14)
  const cup=material('Smoke gray reflector',0x424958,.52,.16)
  const flute=material('Lens fluting',0x828990,.47,.19)
  const half=[0,...range(.044,.38,short?7:12),.397,.415,.435,.45,.47,.49,.51,
    .53,.544,.56,.568,.58,.592,.605,.62,.638,.655,.67,.68,.699,.716,.73,.74,
    .75,.76,...range(.77,1,short?17:23)]
  const span=mirror(half)
  const row=fn=>span.map(u=>fn(u,Math.abs(u)))
  // Blend the accelerating corner radius into the straighter center
  // section. All moldings share this roll, with the outer joint fixed.
  function tail(u,y,d=0){
    const a=Math.abs(u),p=section(u,y,d)
    const blend=curve(.532,.694,a)*curve(.901,.782,a)
    if(!blend)return p
    const h=.047
    const q=[-2,-1,1,2].map(k=>section(u+k*h,y,d))
    for(const i of [0,2]){
      const mid=(q[0][i]+4*q[1][i]+6*p[i]+4*q[2][i]+q[3][i])/16
      p[i]=mix(p[i],mid,blend)
    }
    return p
  }
  function strip(mat,at,levels,n){
    const rows=levels.map(([y,l,r,d])=>seq(n,t=>at(mix(l,r,t),y,d)))
    skin(mat,rows)
    return rows
  }

  begin('Trunk lid',[.784,.989,0])
  // The stamped edge of the LX lid curls upward, then rolls back under
  // the outer skin. No separate wing. Converge to the two sail panels.
  const deck=(v,t,h=0)=>{
    const [x,y,z]=backlight(0,v),[a,b,w]=tail(v,.989)
    const lip=1-curve(.57,1,Math.abs(v))
    const crown=-.013*hill(t-.77,.199)*curve(0,.35,t)*(1-curve(.86,1,t))
    const arc=.02*curve(.75,.981,t)*(1-curve(.981,1,t))
    return [mix(x,a,t)+arc*lip/3,mix(y,b,t)+(crown+arc)*lip+h,mix(z,w,t)]
  }
  const stations=[...range(0,.81,short?6:10),.868,.916,.945,.965,.981,.991,.997,1]
  const top=stations.map(t=>span.slice(1,-1).map(u=>deck(u,t)))
  skin(paint,top)
  for(const s of sides){
    const tip=deck(s,1),edge=top.map(r=>r.at(s===1?-1:0))
    if(s===1)edge.reverse()
    for(let i=1;i<edge.length;i++){
      panel(paint,[[0,0],[1,0],[0,1]],(u,v)=>u?edge[i-1]:v?edge[i]:tip)
    }
    const cut=stations.map(t=>deck(s*(.76-.049*t+.037*Math.sin(Math.PI*Math.sqrt(t))),t,.0015))
    for(const h of [.982,.96,.93,.908])cut.push(tail(s*.711,h,.002))
    bead(seal,cut,.002,5)
  }

  // Curved hem under the plate. At the outside of the lamp it becomes
  // the short diagonal bumper joint terminating at the wheel quarter.
  const hem=a=>.611+.006*curve(.22,.501,a)+.012*curve(.49,.563,a)
    +.135*Math.max(0,Math.min(1,(a-.548)/.101))-.075*curve(.952,1,a)
  const lid=(u,y,d=0)=>{
    const a=Math.abs(u)
    const pocket=.026*curve(.648,.738,y)*(1-curve(.802,.833,y))*curve(.58,.396,a)
    const roll=.008*hill(y-.638,.012)*curve(.61,.51,a)
    return tail(u,y,d-pocket+roll)
  }
  const bottom=row((u,a)=>lid(u,hem(a)))
  const levels=[.052,.105,.15,.213,.30,.417,.55,.703,.843,1]
  skin(paint,[bottom,...levels.map(t=>row((u,a)=>lid(u,mix(hem(a),.777,t)))),
    ...[.789,.803,.815,.824,.834,.85,.879,.907,.919,.93,.95,.971,.982,.989].map(y=>row(u=>lid(u,y)))])
  const seam=span.filter(u=>Math.abs(u)<=.655)
  skin(seal,[0,.004].map(d=>seam.map(u=>lid(u,hem(Math.abs(u))+d,.0025))))
  for(const s of sides){
    const sideCut=half.filter(u=>u>=.94)
    skin(seal,[0,.003].map(d=>sideCut.map(u=>lid(s*u,hem(u)+d,.002))))
  }

  const plate=(u,v,d)=>[tail(0,.771)[0]+.006-.333*v+d,.722+.949*v,u]
  panel(seal,[[-.16,-.082],[.16,-.082],[.16,.082],[-.16,.082]],plate,.009)
  panel(silver,[[-.1524,-.0762],[.1524,-.0762],[.1524,.0762],[-.1524,.0762]],
    (u,v,d)=>plate(u,v,.009+d),.002)
  for(const s of sides)for(const h of [-.057,.057]){
    rod(trim,plate(.089*s,h,.011),plate(.089*s,h,.014),.004,8)
  }
  for(const [i,ch] of [...'ACCORD'].entries()){
    const [outline,...holes]=letters[ch]
    const script=(u,v,d)=>lid(.524-(i*18.5+u)*.00199,.686+v*.00225,.002+d)
    panel(chrome,outline,script,.004,holes)
  }

  // Dark bridge between the two narrow running lights, small Honda H
  // over the reversing camera. The inner red runs end before the emblem.
  const bridge=[[.816,-.432,.432,.012],[.824,-.451,.451,.019],
    [.838,-.46,.46,.017],[.87,-.46,.46,.012],[.9,-.46,.46,.01],
    [.912,-.46,.46,.007]]
  const band=strip(black,tail,bridge,short?16:30)
  for(const k of [0,-1]){
    const [h,l,r]=bridge.at(k)
    skin(seal,[band.at(k),seq(band.at(k).length-1,t=>tail(mix(l,r,t),h,-.018))])
  }
  strip(seal,tail,[[.807,-.047,.047,.007],[.816,-.06,.06,.017],
    [.823,-.06,.06,.02]],8)
  rod(seal,tail(0,.814,.01),tail(0,.811,.026),.009,12)
  rod(cup,tail(0,.811,.026),tail(0,.81,.029),.005,10)
  const badge=(u,v,d)=>[tail(0,.867)[0]+.017+.205*v+d,.865+v,u]
  const bezel=(r,d)=>seq(40,t=>{
    const bend=a=>Math.sign(a)*Math.abs(a)**.55
    const w=bend(Math.sin(t*Math.PI*2))
    return badge(.036*r*(1+.029*w)*bend(Math.cos(t*Math.PI*2)),.029*r*w,d)
  })
  skin(black,[bezel(1.02,-.014),bezel(1.03,.001)])
  skin(chrome,[bezel(1.03,.001),bezel(.991,.003),bezel(.919,.003),bezel(.9,0)])
  skin(black,[bezel(.91,.001),bezel(.22,.001)])
  const h=[[.006,.004],[.011,.006],[.017,.025],[.022,.024],[.019,-.024],
    [.013,-.025],[.01,-.009],[.006,-.005]]
  panel(chrome,[...h,...h.slice().reverse().map(([u,v])=>[-u,v])],
    (u,v,d)=>badge(u,v,.001+d),.004)

  for(const s of sides){
    begin((s>0?'Left':'Right')+' tail lamp',[1.25,.566,s*.751])
    // The two-piece light wraps to the quarter, with its lower edge aimed
    // at the rear arch. Separate the deck housing from the fixed end.
    const face=(u,y,d)=>tail(u*s,y,.6*d)
    const split=y=>.65+.061*(y-.764)/.15
    const body=[[.764,.64,.952],[.771,.617,.95],[.786,.566,.944],[.807,.496,.935],
      [.817,.434,.929],[.823,.392,.926],[.839,.391,.918],[.853,.391,.911],
      [.868,.391,.901],[.881,.391,.893],[.891,.391,.88],[.902,.391,.835],
      [.908,.391,.72],[.911,.391,.416]]
    const shell=body.map(([y,l,r])=>[y,l,r,.021])
    const housing=strip(black,face,shell,short?17:28)
    for(const i of [0,-1]){
      const [y,l,r]=body.at(i)
      skin(seal,[housing.at(i),seq(housing[0].length-1,t=>face(mix(l,r,t),y,-.004))])
      skin(seal,[housing.map(line=>line.at(i)),body.map(([h,a,b])=>face(i===0?a:b,h,-.004))])
    }
    const reverse=[[.776,.633,.906,.026],[.782,.606,.909,.026],
      [.815,.513,.896,.027],[.827,.495,.893,.028],[.839,.514,.886,.027]]
    strip(cup,face,reverse,short?12:22)
    for(const [h,a,b] of [[.785,.614,.9],[.807,.55,.894],[.83,.522,.884]]){
      strip(flute,face,[[h,a,b,.028],[h+.006,a-.006,b-.004,.03]],17)
      strip(black,face,[[h-.002,a,b,.03],[h+.001,a,b,.03]],17)
    }
    if(!short)for(let i=0;i<26;i++){
      const a=.622+.01*i
      strip(cup,face,[[.786,a,a+.002,.031],[.831,a-.012,a-.01,.031]],1)
    }
    strip(garnet,face,[[.846,.462,.91,.025],[.86,.464,.903,.027],
      [.877,.454,.895,.026],[.896,.431,.848,.023]],19)
    // Set the two blades apart and follow the plan-view radius with a
    // sloped hooked end and a three-section side marker.
    strip(black,face,[[.866,.117,.455,.02],[.885,.117,.455,.026],
      [.902,.117,.455,.021]],10)
    const run=(mat,stations,depth)=>{
      const bar=([u,y,w],t)=>face(u,y+w*t,depth+.002*(1-Math.abs(t)))
      skin(mat,[-1,0,1].map(k=>stations.map(v=>bar(v,k))))
    }
    const upper=[[.111,.886,.001],[.12,.89,.006],[.255,.89,.006],
      [.404,.89,.006],[.524,.89,.006],[.599,.89,.006],[.655,.89,.006],
      [.701,.89,.006],[.74,.891,.006],[.76,.891,.006],[.78,.891,.006],
      [.8,.891,.006],[.82,.89,.006],[.832,.889,.007],[.846,.885,.008],
      [.854,.879,.01],[.865,.865,.006],[.869,.86,.001]]
    const lower=[[.477,.852,.002],[.491,.859,.009],[.54,.859,.009],
      [.62,.859,.009],[.682,.859,.009],[.74,.86,.009],[.766,.86,.009],
      [.786,.86,.009],[.805,.86,.009],[.817,.86,.008],[.836,.855,.002]]
    for(const bar of [upper,lower]){
      run(red,bar.map(([u,y,w])=>[u,y,w+.003]),.029)
      run(led,bar,.032)
    }
    strip(flute,face,[[.851,.321,.388,.021],[.858,.308,.387,.021]],5)
    for(const [y,a,b] of [[.78,.91,.944],[.815,.9,.928],[.849,.879,.909]]){
      strip(red,face,[[y,a,b,.024],[y+.024,a-.013,b-.011,.025]],6)
    }
    skin(seal,[-.003,.003].map(d=>seq(15,t=>{
      const y=mix(.764,.91,t)
      return face(split(y)+d,y,.036)
    })))
  }

  begin('Rear bumper and diffuser',[1.157,-.326,0])
  // Horizontal cutouts in the outboard ledge, above a continuous dark
  // skirt. Keep the center vertex on the measured rear plane at Y .522.
  const lip=a=>.35+.013*curve(.617,.81,a)-.074*curve(.868,1,a)
  const cover=(u,y,d=0)=>{
    const a=Math.abs(u),edge=curve(1,.92,a)
    const pocket=curve(.548,.604,a)*curve(.919,.883,a)
      *curve(.461,.481,y)*curve(.528,.509,y)
    const crease=.005*hill(y-.455,.009)*curve(.5,.824,a)
    return tail(u,y,d+edge*(crease-.017*pocket))
  }
  const rim=row((u,a)=>cover(u,lip(a)))
  skin(paint,[rim,...[.017,.055,.11,.21,.334,.478,.614,.73,.81].map(t=>
    row((u,a)=>cover(u,mix(lip(a),.452,t)))),
    ...[.446,.451,.456,.462,.47,.481,.493,.51,.516,.522,.528,.537,.555,.574,.59,.605]
      .map(y=>row(u=>cover(u,y))),
    ...[.18,.33,.47,.63,.81,.921].map(t=>row((u,a)=>cover(u,mix(.605,hem(a),t)))),
    bottom])
  for(const s of sides){
    const face=(u,y,d)=>tail(s*u,y,d)
    strip(seal,face,[[.469,.604,.881,-.002],[.476,.59,.9,-.002],
      [.504,.563,.897,-.002],[.513,.562,.883,-.002]],19)
    strip(red,face,[[.474,.614,.877,.001],[.479,.605,.891,.002],
      [.501,.578,.887,.003],[.506,.574,.872,.002]],19)
    strip(garnet,face,[[.474,.616,.875,.002],[.477,.613,.88,.003]],17)
  }
  // The LX mufflers sit behind the lower apron. Return the center
  // underside toward the trunk floor, leaving the two downpipes clear.
  const lower=a=>.245-.007*curve(.45,.554,a)-.026*curve(.802,1,a)
  const apron=(t,d)=>row((u,a)=>{
    const y=mix(lip(a),lower(a),t)
    const edge=curve(1,.94,a)
    const recess=curve(.55,.451,a)*curve(.34,.61,t)
    return tail(u,y,edge*(d-.018*recess))
  })
  const line=apron(.493,-.014)
  skin(trim,[rim,apron(.04,-.005),apron(.133,-.009),apron(.372,-.011),line])
  const sill=apron(1,-.017)
  skin(liner,[line,apron(.57,-.012),apron(.66,-.009),apron(.9,-.011),sill])
  skin(black,[sill,apron(1,-.046)])
}
