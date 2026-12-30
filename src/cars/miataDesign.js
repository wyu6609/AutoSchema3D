import {performanceManual} from './performanceManual.js'
import {ndSections} from './miataSections.js'
import {registerTrim} from './panelTools.js'
import {material,seq} from './bodyKit.js'
import {interior} from './miataInterior.js'
import {auxiliaries,wheel,exhaust,fuelTank} from './miataChassis.js'

const sides=[-1,1]
const close=p=>[...p,p[0]]
const pair=half=>[...half,...half.slice().reverse().map(([u,v])=>[-u,v])]

function details(c){
  const {begin,skin,strip,patch,line,oval,black,rubber,trim,gun,daylight,lens,alloy,paint,satin,
    red,led,amber,flank,belt,fx,hoodAt,deckAt,nose,tail,division,cabinEnd,axis}=c
  const clear=material('Clear lamp lens',0xc7d3e6,.18,.08,0,.152)
  const badge=(at,h)=>{
    const p=(u,v)=>at(u,h+v,.022)
    oval(black,p,0,0,.072,.069,.009)
    oval(alloy,p,0,0,.071,.068,.005)
    strip(alloy,[p(-.066,.021),p(-.035,.01),p(0,-.022),p(.035,.01),p(.066,.021)],.005)
  }
  // ND3 keeps the broad, low smiling opening and moves the DRLs into the lamps.
  begin('Lower grille, intake slats and front air dam',[-1.198,-.216,0])
  const grille=pair([[.31,.675],[.482,.651],[.597,.613],[.619,.581],[.614,.498],
    [.532,.267],[.497,.213],[.45,.185],[.362,.173]])
  patch(black,nose,grille,.012)
  line(trim,nose,close(grille),.015,.007)
  for(const [v,w] of [[.28,.53],[.4,.567],[.517,.6]]){
    const p=seq(31,t=>[w*(2*t-1),v+.01*Math.sin(t*Math.PI)])
    line(trim,nose,p,.019,.011)
    line(gun,nose,p.map(([u,h])=>[u,h+.015]),.021,.002)
  }
  for(let i=-6;i<=6;i++)line(trim,nose,[[i*.077,.208],[i*.077,.638]],.013,.002)
  skin(black,[[.081,-.009],[.076,.028],[.051,.045],[.029,.046],[.008,.006]].map(([v,d])=>
    seq(56,t=>nose(2*t-1,v+.052*Math.abs(t*2-1)**3,d))))
  begin('Front wing emblem',[-1.274,.277,0])
  badge(nose,.823)

  for(const s of sides){
    const name=s===1?'Driver':'Passenger'
    const front=(u,v,d)=>nose(s*u,v,d),back=(u,v,d)=>tail(s*u,v,d)
    begin(name+' LED projector headlight',[-.823,.344,.832*s])
    const lamp=[[.455,.703],[.503,.746],[.594,.82],[.741,.911],[.845,.964],[.952,.966],
      [.909,.886],[.788,.771],[.733,.717],[.627,.693],[.503,.716]]
    patch(black,front,lamp,.013)
    line(rubber,front,close(lamp),.016,.006)
    patch(lens,front,[[.563,.781],[.646,.831],[.831,.932],[.897,.941],[.804,.839],[.641,.762]],.017)
    const light=(u,v)=>front(u,v,.022)
    oval(gun,light,.706,.811,.055,.072,.01)
    oval(alloy,light,.706,.811,.044,.056,.004)
    oval(daylight,light,.706,.811,.021,.031,.01)
    line(daylight,front,[[.515,.739],[.651,.727],[.732,.76],[.819,.836],[.89,.924]],.025,.006)
    patch(clear,front,lamp,.032,.003)
    begin(name+' front bumper blade',[-.779,-.212,.838*s])
    patch(black,front,[[.691,.539],[.755,.501],[.809,.381],[.872,.25],[.823,.313],[.764,.445]],.012)
    const marker=(u,v,h)=>flank(s,u,v,h)
    line(amber,marker,[[fx+.032,.424],[fx+.086,.536]],.009,.011)
    line(red,marker,[[axis+.426,.486],[axis+.381,.344]],.011,.012)
    begin(name+' triangular repeater and fender crease',[-.507,.192,.916*s])
    const amberLens=material('Indicator lens',0xe4e1d9,.176,.19)
    const signal=[[-.817,.663],[-.677,.654],[-.693,.604],[-.746,.618]]
    patch(gun,marker,signal,.004)
    patch(amberLens,marker,[[-.803,.657],[-.683,.648],[-.696,.613],[-.749,.63]],.009)
    line(trim,marker,[[-1.021,.694],[-.825,.663],[-.673,.655]],.002,.002)
    begin(name+' Club chin extension',[-1.137,-.241,.811*s])
    skin(black,[[.012,.006],[.006,.038],[-.016,.048],[-.027,.027],[-.01,-.042]].map(([v,d])=>
      seq(27,t=>front(.421+.579*t,v+.058*t*t,d*Math.sin(t*Math.PI)))))
    begin(name+' rear valance lip',[1.074,-.295,.757*s])
    skin(trim,[[.044,.009],[.014,.021],[-.023,.028],[-.034,-.039]].map(([v,d])=>
      seq(26,t=>back(t,v+.039*t*t,d))))
    begin(name+' front wing ridge',[-.417,.651,s*.78])
    // Broad wing peaks follow the bonnet surface into the scuttle on each side.
    skin(paint,seq(32,t=>seq(16,q=>{
      const v=.879-.082*t+.115*(2*q-1)
      const p=hoodAt(t,s*v)
      p[1]+=.014*Math.sin(Math.PI*t)**.8*Math.sin(q*Math.PI)**2-.0007
      return p
    })))
    strip(trim,seq(31,t=>{
      const p=hoodAt(t,s*(.764-.082*t))
      p[1]+=.001
      return p
    }),.0018)

    begin(name+' ring and blade rear lamp',[.833,.274,.831*s])
    const rear=[[.48,.772],[.565,.814],[.724,.815],[.848,.798],[.968,.73],
      [.897,.685],[.771,.659],[.604,.649],[.522,.646]]
    patch(red,back,rear,.012)
    line(black,back,close(rear),.012,.005)
    patch(lens,back,[[.603,.704],[.747,.733],[.87,.734],[.789,.706],[.698,.691]],.019)
    line(led,back,[[.59,.761],[.754,.782],[.833,.769],[.936,.729],[.798,.68],[.567,.671]],.022,.006)
    const ring=(u,v)=>back(u,v,.024)
    // Compensate for the different physical scales of tail width and height.
    const disc=seq(36,t=>[.524+.109*Math.cos(Math.PI*2*t),.72+.113*Math.sin(Math.PI*2*t)]).slice(0,-1)
    patch(red,back,disc,.022)
    oval(black,ring,.524,.72,.108,.113,.007)
    oval(led,ring,.524,.72,.083,.088,.013)
    oval(red,ring,.524,.72,.042,.043,.012)
    line(trim,back,[[.415,.746],[.391,.759],[.015,.759]],.006,.003)
    patch(black,back,[[.603,.316],[.782,.274],[.818,.238],[.792,.196],[.744,.196]],.012)
    line(red,back,[[.677,.281],[.761,.25],[.791,.219]],.019,.011)
  }
  begin('Rear fascia, reversing camera and plate recess',[1.262,-.136,0])
  // The Club has a painted license pocket above the black lower valance.
  // Use a narrow shadow lip instead of stacking coplanar painted polygons.
  line(trim,tail,[[-.385,.175],[-.335,.29],[-.282,.337],[-.225,.35],[.225,.35],[.282,.337],[.335,.29],[.385,.175]],.0045,.019)
  patch(black,tail,pair([[.242,.322],[.242,.10]]),.018)
  patch(satin,tail,pair([[.225,.309],[.225,.113]]),.024)
  oval(lens,(u,v)=>tail(u,v,.01985),0,.434,.014,.017,.009)
  badge(tail,.865)
  begin('Club trunk spoiler and high brake light',[.831,.788,0]).userData.door='hatch'
  skin(black,[[.147,-.003],[.12,.013],[.068,.026],[.007,.035],[-.012,.019],[.034,0]].map(([t,h])=>
    seq(45,i=>{
      const v=(i*2-1)*.801,[x,y,z]=deckAt(t,v)
      return [x,y+h*(1-v**4),z]
    })))
  // Body-colour high-mounted stop lamp cover, with a thin red lens facing aft.
  skin(paint,seq(9,t=>seq(25,i=>{
    const v=(2*i-1)*.29,p=deckAt(.805+.066*t,v)
    p[1]+=.022*Math.sin(Math.PI*t)*Math.sqrt(Math.max(0,1-(v/.29)**2))+.001
    return p
  })))
  strip(red,seq(25,t=>{
    const v=(t-.5)*.48,[x,y,z]=deckAt(.824,v)
    return [x,y+.012+.005*Math.sin(Math.PI*t),z]
  }),.007)
  // The separate satellite-radio fin is mounted on the trunk centreline.
  // Its loft is inferred from photographs; the fender radio mast stays in place.
  skin(paint,seq(13,t=>seq(17,q=>{
    const a=q*2*Math.PI,w=.027*Math.sin(Math.PI*t)**.65+.0005
    const [x,y,z]=deckAt(.29+.16*t,0)
    return [x,y+.001+.067*Math.sin(Math.PI*t)**1.4*Math.sin(a/2),z+w*Math.cos(a/2)]
  })))
  begin('Folded black soft top, wind blocker and aerial',[.657,1.031,0])
  for(let n=0;n<3;n++){
    skin(rubber,seq(9,t=>seq(29,i=>{
      const v=2*i-1,x=division+.021+(cabinEnd-division-.06)*(n+t)/3
      return [x,belt(x)+.034+.009*Math.sin(t*Math.PI)-.017*v*v,v*.706]
    })))
  }
  const h=belt(division)
  // Hooded plastic shells cover the two rounded rollover bars.
  for(const s of sides){
    skin(black,[[.006,.195,.179],[.052,.216,.204],[.098,.21,.162],[.155,.184,.041]].map(
      ([d,w,r])=>seq(30,t=>{
        const a=t*Math.PI
        return [division+d,h+.018+r*Math.sin(a),s*(.371+w*Math.cos(a))]
      })))
  }
  for(let i=-7;i<=7;i++)strip(trim,[[division+.045,h,i*.02],[division+.073,h+.136,i*.02]],.007)
  strip(black,[[division+.073,h+.136,-.17],[division+.073,h+.136,.17]],.01)
  const mast=deckAt(.287,-.87)
  strip(black,[mast,[mast[0]+.006,mast[1]+.036,mast[2]]],.021)
  strip(rubber,[mast,[mast[0]+.073,mast[1]+.296,mast[2]]],.006)
}

export const design={
  transmission:performanceManual,
  sections:ndSections,register:registerTrim,headerMatch:true,
  bonnet:{dome:.004,wing:.026},lip:.023,handles:{height:.112,offset:.179},
  mirrorStation:-.207,mirrorRise:.011,
  mirrorHalfSpan:.959,darkRoof:true,manual:true,fuelSide:1,
  leather:0x1d2026,insert:0x353a40,accent:0x9e2631,
  details,interior,auxiliaries,wheel,exhaust,fuelTank
}
