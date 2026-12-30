import {twinOutput} from './performanceTransaxles.js'
import {material,seq,mix} from './bodyKit.js'
import {wheel,auxiliaries,silencer} from './k5Chassis.js'
import {interior,cargoLiner} from './k5Interior.js'

const sides=[-1,1]
function details(c){
  const {begin,line,skin,strip,patch,black,gun,satin,trim,alloy,lens,red,led,amber,paint,
    tail,flank,fx,rx,roofAt,belt,roofStart,roofFinish,detail}=c
  const nose=(u,v,d=0)=>c.nose(u,v,d*.705)
  const shade=material('Panoramic roof glass',0x18212b,.36,.117)
  const dark=material('Tiger grille insert',0x191d23,.18,.38)
  const warm=material('Running light',0xffb135,.07,.17,0xfa6010)
  const emblem=(at,m,r)=>{
    for(const p of [[[0,0],[0,1]],[[0,0],[1.55,1],[1.55,0],[3.11,1]],[[3.11,0],[3.11,1]]]){
      strip(m,p.map(([u,v])=>at((u-1.555)*r,(v-.5)*r)),r*.089)
    }
  }
  begin('Tiger nose grille and lower intake',[-1.203,.19,0])
  const grille=[[-.725,.983],[-.295,.951],[-.096,.92],[0,.928],[.096,.92],[.295,.951],
    [.725,.983],[.535,.79],[.339,.695],[.177,.651],[-.177,.651],[-.339,.695],[-.535,.79]]
  patch(black,nose,grille,.017)
  patch(black,nose,[[-.557,.441],[.557,.441],[.439,.026],[-.439,.026]],.018,.022)
  for(const s of sides){
    const f=(u,v,d)=>nose(u*s,v,d)
    // Stagger the floating black bars, shortening the runs at the ends.
    for(const [v,w] of [[.725,.277],[.8,.443],[.875,.485],[.113,.449],[.183,.462],[.253,.482],[.323,.505],[.392,.519]]){
      const n=Math.ceil(w/(detail>1?.095:.13))
      for(let i=0;i<n;i++){
        const u=i*w/n
        line(i%3?dark:trim,f,[[u,v],[u+w/n*.57,v+.01],[u+w/n*.8,v-.008]],.026,.009)
      }
    }
    line(gun,f,[[0,.634],[.184,.634],[.344,.683],[.527,.765]],.024,.005)
    patch(black,f,[[.536,.441],[.834,.499],[.894,.467],[.937,.115],[.844,.065],[.738,.082]],.021,.019)
    line(trim,f,[[.669,.352],[.796,.386],[.857,.338]],.029,.007)
    // A narrow vertical lamp stack sits inside the outer vent.
    patch(trim,f,[[.784,.422],[.843,.423],[.866,.154],[.806,.136]],.029,.009)
    for(let i=0;i<3;i++){
      const u=.801+.007*i,v=.374-.079*i
      patch(lens,f,[[u,v],[u+.031,v],[u+.035,v-.054],[u+.004,v-.054]],.037,.007)
      line(satin,f,[[u+.007,v-.029],[u+.029,v-.029]],.043,.004)
    }
    line(gun,f,[[.738,.409],[.78,.387],[.811,.124]],.034,.007)
    patch(black,f,[[0,-.01],[.952,.009],[.931,.09],[.646,.063],[.485,.087],[0,.077]],.023)
  }
  patch(trim,nose,[[-.126,.399],[.126,.399],[.126,.246],[-.126,.246]],.0407)
  line(black,nose,[[-.474,.051],[.474,.051]],.054,.011)
  begin('Kia hood emblem',[-.46,.962,0])
  const hood=(a,b)=>{const p=c.hoodAt(a,b);p[1]+=.004;return p}
  emblem((u,v)=>hood(.089+v,.001+u*1.28),trim,.038)
  for(const s of sides){
    const f=(u,v,d)=>nose(u*s,v,d)
    const t=(u,v,d=0)=>u<=1?tail(u*s,v,.911*d):flank(s,rx-(u-1),tail(s,v)[1],.667*d)
    const side=s>0?'Driver':'Passenger',wing=(x,y,d)=>flank(s,x,y,d)
    begin(side+' Star Map LED headlight',[-.89,.454,.857*s])
    patch(black,f,[[.391,.95],[.719,.994],[.995,.997],[1,.936],[.828,.832],[.946,.706],
      [.83,.611],[.771,.627],[.831,.709],[.713,.773],[.546,.758]],.025,.022)
    for(const u of [.51,.609,.699]){
      patch(gun,f,[[u-.007,.897],[u+.081,.905],[u+.071,.802],[u+.004,.796]],.03,.006)
      line(lens,f,[[u+.012,.857],[u+.06,.862]],.042,.021)
      line(satin,f,[[u,.845],[u+.071,.85]],.048,.0035)
    }
    const signature=[[.398,.933],[.722,.951],[.807,.82],[.913,.707],[.829,.647]]
    const brow=[[.806,.817],[.901,.915],[1,.963]]
    for(const p of [signature,brow]){
      line(black,f,p,.04,.014)
      line(warm,f,p,.05,.009)
    }
    const h=belt(fx)
    patch(black,wing,[[fx,h],[fx+.15,h+.017],[fx+.093,h-.036],[fx,h-.054]],.017)
    line(warm,wing,[[fx,h-.023],[fx+.118,h+.006]],.035,.007)
    line(amber,wing,[[fx+.054,.368],[fx+.027,.5]],.008,.012)
    begin(side+' Star Map rear lamp',[.89,.432,.855*s])
    // Parameter 1 is the bumper seam. Continue the lens across the seam and
    // down the quarter panel as a single blade on each side.
    const bar=[[0,.868],[.482,.882],[.798,.902],[1,.908],[1.249,.906],[1.209,.798],
      [1.156,.758],[1.222,.517],[1.153,.5],[1.029,.698],[.93,.711],[.797,.716],[.759,.731],[.587,.777],[.339,.798],[0,.802]]
    patch(black,t,bar,.019)
    patch(red,t,[[0,.854],[.497,.871],[.909,.884],[1.232,.89],[1.19,.804],[1.13,.75],
      [1.204,.545],[1.171,.539],[1.049,.721],[.905,.728],[.797,.737],[.757,.75],[.606,.792],[.336,.813],[0,.814]],.025)
    line(led,t,[[0,.832],[.567,.844],[.782,.851],[1.19,.859],[1.125,.753],[1.193,.572]],.034,.007)
    // Discrete optics below the continuous rear light bar.
    if(detail>1)for(let i=0;i<14;i++){
      const u=.031+.05*i
      line(red,t,[[u,.819+.019*u],[u+.024,.821+.019*u]],.033,.004)
    }
    line(led,t,[[.801,.853],[.86,.774],[1.125,.753]],.033,.008)
    for(let j=0;j<4;j++)line(red,t,[[.715+j*.03,.852],[.761+j*.022,.765]],.037,.008)
    begin(side+' sill blade',[0,.358,s*1.09])
    line(trim,wing,[[-1.03,.191],[.443,.195],[.935,.235],[1.028,.291]],.024,.008)
    begin(side+' sweeping window surround',[0,.903,s*1.09])
    const rail=seq(38,u=>{
      const x=mix(c.base+.146,c.cabinEnd,u)
      return c.sideGlass(s,x,c.top(x)-.012,.019)
    })
    strip(satin,rail,.012)
  }
  begin('Trunk badge, rear plate and GT diffuser',[1.09,-.11,0])
  emblem((u,v)=>tail(-u*1.21,.929+v,.022),trim,.042)
  for(const s of sides){
    const t=(u,v,d)=>tail(u*s,v,d)
    line(trim,t,[[.763,.715],[.725,.505],[.65,.465],[0,.459]],.012,.0033)
    patch(trim,t,[[0,-.012],[.944,-.012],[.916,.258],[.798,.355],[.459,.355],[.37,.306],[0,.306]],.023)
    patch(black,t,[[.453,.041],[.895,.035],[.89,.212],[.833,.256],[.631,.241]],.029)
    line(red,t,[[.46,.329],[.815,.332],[.893,.291]],.027,.009)
    line(satin,t,[[0,.138],[.387,.138],[.473,.022]],.031,.011)
    for(const u of [.154,.307])line(black,t,[[u,.132],[u,.003]],.046,.009)
  }
  line(black,tail,[[-.442,.115],[.442,.115]],.057,.009)
  patch(paint,tail,[[-.212,.334],[.212,.334],[.212,.158],[-.212,.158]],.03)
  for(const p of [[[.548,.612],[.597,.612],[.609,.586],[.559,.586],[.553,.598],[.579,.598]],
    [[.487,.612],[.537,.612]],[[.513,.612],[.523,.586]]])line(gun,tail,p.map(([u,v])=>[u-1.098,v]),.02,.0034)
  begin('Panoramic glass roof and shark fin',[.03,1.38,0])
  const roof=(x,u,h=.005)=>{const p=roofAt(x,u);p[1]+=h;return p}
  skin(shade,seq(24,t=>seq(31,u=>roof(mix(roofStart+.019,roofFinish-.035,t),(2*u-1)*.916))))
  strip(black,seq(26,t=>roof(.372,(2*t-1)*.927,.004)),.004)
  strip(satin,seq(34,t=>roof(c.cabinEnd-.018,2*t-1,.002)),.01)
  const fin=[[0,.001,.001],[.111,.025,.03995],[.143,.025,.0427],[.169,.012,.006]]
  skin(black,fin.map(([x,w,h])=>seq(12,t=>roof(roofFinish-.212+x,w*Math.cos(t*Math.PI),h*Math.sin(t*Math.PI)))))
}
export const design={
  transmission:twinOutput,
  roofProfile:{frontDrop:.059,peak:.33,rearDrop:.041,glassDrop:.338},
  haunch:{front:.47,rear:.615,power:2.6,flute:[.161,.22]},
  bonnet:{dome:.03,wing:.017},
  details,interior,cargoLiner,wheel,auxiliaries,silencer,
  chromeWindow:false,darkRoof:true,lightPillars:true,smoke:true,hoodCreases:true,
  roofStart:-.116,roofFinish:.967,deck:1.974,division:.167,sideEnd:1.482,firstDoor:-.942,
  gap:.037,sill:.149,lip:.029,rake:.32,flare:.019,crease:.027,mirrorHalfSpan:1.046,
  noseRake:.049,noseHeight:.505,hoodHeight:.572,cowlHeight:.625,waistHeight:.651,quarterHeight:.695,
  tailHeight:.687,fuelSide:1,leather:0x202329,insert:0x30333a,accent:0xb8dc38
}
