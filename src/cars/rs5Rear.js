import {material,seq} from './bodyKit.js'

const sides=[-1,1]
const close=path=>[...path,path[0]]

// B9.5 Sportback. Stations on the rear elevation use height from the
// road in metres and the normalized transverse coordinate of the fascia.
// Resolve the crown so the seams stay level through the four lamp pieces.
export function rs5Rear(c){
  const {begin,tail,flank,deckAt,patch,strip,line,oval,mesh,skin,panel,rx,detail,
    paint,black,trim,rubber,satin,gun,led,red}=c
  const lens=material('Sportback smoked lens',0x530719,.26,.115,0x210005,.21)
  const cells=material('Diffuser honeycomb facets',0x363a40,.26,.355)
  const dark=material('Rear light chamber',0x440917,.29,.18,0x190307)
  const span=c.belt(rx)-c.sill
  function rear(u,y,d=0){
    let v=(y-c.sill)/span
    v-=(tail(u,v)[1]-y)/span
    const p=tail(u,v,d)
    p[1]=y
    return p
  }

  begin('Sportback hatch lip and rear script',[.564,.64,0])
  // Follow the trailing edge of the liftgate, rolling the carbon lip
  // underneath the blade at both ends. The return stays on the same service part.
  const lip=[[.183,.001],[.148,.009],[.054,.023],[.009,.028],
    [.001,.025],[.012,.011],[.092,.003],[.183,.001]]
  skin(black,lip.map(([t,h])=>seq(44,k=>{
    const u=2*k-1,z=u*.875
    const [x,y,w]=deckAt(t+.037*u**4,z)
    return [x,y+h*(1-.82*u**6),w]
  })))
  // The measured loading edge sits 660 mm above the road. Its corners
  // turn up into the outboard light cuts, then continue to the glass.
  for(const s of sides){
    const face=(u,y,d)=>rear(s*u,y,d)
    line(trim,face,[[0,.66],[.437,.66],[.494,.663],[.53,.668],[.566,.683],
      [.603,.714],[.65,.771],[.663,.79]],.006,.0023)
    line(trim,face,[[.687,.901],[.704,.945],[.713,1.012]],.006,.0023)
    line(black,face,[[0,.873],[.188,.873],[.353,.869]],.007,.0033)
    line(gun,face,[[0,.881],[.195,.881],[.352,.878]],.005,.0019)
  }
  for(let i=-1.5;i<2;i++){
    oval(black,(u,h)=>rear(u,h,.016),i*.055,.94,.035,.028,.0053)
    oval(gun,(u,h)=>rear(u,h,.021),i*.055,.94,.035,.028,.0014)
  }
  const pocket=[[.215,.866],[.217,.705],[.201,.69],[-.201,.69],[-.217,.705],[-.215,.866]]
  patch(trim,rear,pocket,.009,.012)
  line(gun,rear,close(pocket),.012,.0028)
  patch(satin,rear,[[-.178,.856],[.178,.856],[.178,.704],[-.178,.704]],.015,.007)
  for(const s of sides)for(const y of [.719,.841]){
    oval(gun,(u,h)=>rear(u,h,.018),s*.104,y,.004,.0034,.0016)
  }
  patch(black,rear,[[-.021,.869],[.021,.869],[.019,.852],[-.019,.852]],.019,.012)
  oval(gun,(u,h)=>rear(u,h,.023),0,.86,.007,.005,.0018)
  // The slanted RS 5 mark sits under the left inboard light.
  const badge=(u,h,d=0)=>rear(.45-u,.733+h,d)
  patch(red,badge,[[-.08,-.017],[-.043,-.017],[-.03,.017],[-.067,.017]],.012,.008)
  for(const path of [
    [[-.047,-.015],[-.035,.015],[-.011,.015],[-.017,0],[-.04,0],[-.018,-.015]],
    [[.029,.015],[.003,.015],[-.003,.001],[.02,.001],[.014,-.015],[-.012,-.015]],
    [[.075,.015],[.044,.015],[.039,.002],[.067,.002],[.061,-.015],[.032,-.015]],
  ])strip(black,path.map(([u,h])=>badge(u,h,.016)),.0036)

  for(const s of sides){
    const face=(u,y,d)=>rear(s*u,y,d)
    const side=(x,y,d)=>flank(s,x,y,d)
    begin((s>0?'Left':'Right')+' segmented LED rear lamp',[.529,.353,s*.538])
    // Separate hatch and quarter housings. Continue the lower smoked
    // shelf and swept LED blade across the removable lamp joint.
    const inner=[[.33,.873],[.364,.892],[.675,.902],[.652,.783],[.455,.807],[.395,.829]]
    const outer=[[.685,.903],[.881,.906],[.956,.893],[1,.87],[1,.774],
      [.848,.774],[.662,.783]]
    for(const contour of [inner,outer]){
      patch(black,face,contour,.009,.013)
      line(black,face,close(contour),.011,.0035)
    }
    patch(dark,face,[[.349,.871],[.39,.883],[.661,.894],[.642,.795],[.447,.82]],.013,.005)
    patch(dark,face,[[.69,.894],[.858,.897],[.961,.878],[.995,.856],
      [.992,.784],[.679,.793]],.013,.005)
    patch(red,face,[[.355,.867],[.665,.883],[.659,.839],[.432,.838]],.015,.005)
    patch(red,face,[[.688,.883],[.852,.884],[.934,.891],[.975,.873],
      [.993,.793],[.933,.806],[.887,.838],[.681,.839]],.015,.005)
    patch(satin,face,[[.435,.834],[.649,.832],[.646,.819],[.473,.823]],.018,.004)
    for(let j=0;j<7;j++){
      const u=.435+.055*j
      const y=.873+.005*j/6
      patch(led,face,[[u,y-.024],[u+.028,y],[u+.049,y],[u+.027,y-.024]],.02,.004)
    }
    line(led,face,[[.383,.858],[.45,.851],[.657,.851]],.022,.005)
    line(led,face,[[.683,.851],[.826,.851],[.87,.858],[.936,.883]],.022,.0064)
    line(red,face,[[.935,.883],[.974,.853],[1,.809]],.021,.007)
    for(const contour of [inner,outer])patch(lens,face,contour,.026,0)
    line(rubber,face,[[.68,.903],[.657,.784]],.022,.0036)

    const tip=rx-.139
    const returnLens=[[rx,.87],[tip+.061,.899],[tip,.881],[tip+.052,.782],[rx,.774]]
    patch(black,side,returnLens,.01,.011)
    patch(red,side,[[rx,.856],[tip+.058,.889],[tip+.015,.877],[tip+.067,.797],[rx,.786]],.015,.007)
    line(led,side,[[rx,.838],[tip+.059,.873],[tip+.034,.869],[tip+.075,.813]],.021,.0053)
    patch(lens,side,returnLens,.026,0)
  }

  begin('Rear valance and diffuser fins',[.634,-.143,0])
  // A shallow step over the central honeycomb rises to form two
  // housings for the reflectors. Keep a narrow painted bridge below it.
  const opening=[[-.563,.451],[-.455,.371],[-.389,.356],[.389,.356],
    [.455,.371],[.563,.451]]
  patch(black,rear,opening,.016,.018)
  patch(rubber,rear,[[-.492,.426],[-.393,.369],[.393,.369],[.492,.426]],.019,.012)
  mesh(cells,rear,[[-.462,.416],[-.388,.38],[.388,.38],[.462,.416]],
    detail===1?.043:.032,.025)
  line(trim,rear,[[-.489,.426],[.489,.426]],.023,.003)
  // Fold the lower edge back into the undertray between the outlets.
  skin(black,[[2.32,.295],[2.328,.289],[2.32,.276],[2.261,.248],
    [2.209,.229],[2.093,.224],[2.066,.244]].map(([x,y])=>seq(28,t=>{
      const u=t*2-1
      return [x-.014*u*u,y+.01*u**6,.463*u]
    })))
  for(const s of sides){
    const face=(u,y,d)=>{
      const p=rear(s*u,y,d)
      // The reflector carrier bridges the relief in the underlying
      // sheet. Hold its leading edge above the oval instead of dipping
      // into the pocket with the cover.
      if(y<.438&&y>=.395&&u>.54&&u<.904){
        p[0]=rear(s*u,.438,d)[0]-.49*(.438-y)
      }
      return p
    }
    const side=(x,y,d)=>flank(s,x,y,d)
    for(const u of [.292,.822]){
      oval(gun,(a,h)=>face(a,h,.006),u,.555,.013,.011,.0018)
    }
    const arch=[[0,.451],[.477,.451],[.54,.487],[.604,.501],
      [.794,.501],[.865,.496],[.904,.473],[.932,.417],[.965,.292]]
    const brow=[[.449,.45],[.526,.489],[.601,.504],[.788,.504],
      [.869,.492],[.916,.468],[.958,.386],[.968,.29],[.877,.283],
      [.848,.379],[.815,.397],[.567,.397],[.493,.36],[.424,.364]]
    patch(black,face,brow,.017,.022)
    line(trim,face,arch,.022,.005)
    line(gun,face,[[0,.354],[.397,.354],[.439,.364],[.558,.449],
      [.61,.461],[.798,.461],[.86,.45],[.891,.412],[.929,.292]],.024,.0034)
    // A dark lip above and below the red lens separates it from the pipe.
    patch(black,face,[[.562,.448],[.623,.462],[.817,.462],[.867,.441],
      [.845,.398],[.57,.397]],.02,.012)
    patch(red,face,[[.581,.428],[.616,.448],[.803,.449],[.836,.423],
      [.619,.421]],.025,.006)
    line(dark,face,[[.653,.426],[.653,.444]],.027,.0017)
    line(dark,face,[[.781,.426],[.784,.443]],.027,.0017)

    // The exhaust sleeves belong to the exhaust assembly. Join the
    // recess to the cover around the oval, keeping its centre open.
    const archPoint=(a,r,x,shoulder=0)=>{
      const m=Math.cos(a),h=Math.sin(a)
      // The upper corners roll forward over the exhaust socket.
      const depth=x-.014*m+shoulder*m*m*Math.max(0,h)
      return [depth,.332+.067*r*h,s*(.595+.13*r*m)]
    }
    const rounded=v=>Math.sign(v)*Math.abs(v)**.61
    skin(black,seq(detail===1?36:56,t=>{
      const a=t*2*Math.PI,m=Math.cos(a),h=Math.sin(a)
      const x=2.345-.028*m+.065*h+.043*m*m*Math.max(0,h)
      const y=.332+.091*rounded(h),z=s*(.595+.17*rounded(m))
      return [archPoint(a,1,2.264),archPoint(a,1,2.331),
        archPoint(a,1.045,2.343,.148),archPoint(a,1.093,2.34,.151),
        [x,y,z],[x-.007,y+.003*h,z+.004*m*s],[x-.138,y+.002*h,z+.004*m*s]]
    }))
    strip(gun,seq(40,t=>archPoint(t*2*Math.PI,1.049,2.343)),.0024)
    line(black,face,[[.971,.294],[.995,.271],[1,.268]],.015,.008)
    patch(black,side,[[rx,.268],[rx-.078,.25],[rx-.203,.236],[1.853,.214],
      [1.853,.177],[rx-.108,.2],[rx,.216]],.018,.02)
    line(gun,side,[[rx,.26],[rx-.128,.238],[1.87,.207]],.02,.0034)
    line(trim,side,[[rx,.624],[rx-.102,.608],[rx-.237,.575],[rx-.294,.556]],.004,.002)
    line(trim,face,[[1,.624],[.932,.611],[.858,.604],[.772,.602]],.004,.002)
    panel(trim,[[2.069,.233],[2.272,.267],[2.326,.285],
      [2.299,.237],[2.113,.215]],(x,y,d)=>[x,y,s*(.329+d)],.013)
  }
}
