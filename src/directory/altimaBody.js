import {mix,seq,spline,curve} from '../cars/bodyKit.js'
import {studio,bell,range,sections} from './stationTools.js'
import {loft,sides,hand,stamping,aperture,cap,blade,nissan} from './panelLofts.js'
import {interior} from './interior.js'

// L34 facelift, S 16-inch steel. Black bridge from the quarter glass into
// the deck separates the roof visually from the rising rear shoulder.
const body=[
 [-2.138,.734,.807,.849,.752,.807,.018],[-1.997,.804,.846,.877,.816,.846,.012],
 [-1.724,.859,.865,.903,.868,.865,.009],[-1.412,.906,.863,.914,.915,.863,.009],
 [-1.113,.943,.853,.893,.96,.853,.017],[-.866,.967,.834,.881,.99,.834,.023],
 [-.597,.973,.832,.88,1.141,.779,.043],[-.224,.985,.829,.88,1.334,.7,.044],
 [.029,.995,.829,.883,1.409,.664,.041],[.368,1.008,.83,.886,1.44,.648,.038],
 [.613,1.019,.834,.898,1.433,.641,.039],[.932,1.035,.838,.905,1.39,.632,.04],
 [1.263,1.054,.845,.916,1.286,.637,.037],[1.551,1.072,.853,.913,1.146,.693,.029],
 [1.721,1.045,.794,.902,1.074,.794,.029],[1.933,1.026,.831,.885,1.053,.831,.027],
 [2.312,.986,.773,.833,1.023,.773,.037]
]
const press=(x,y,b,z,w)=>{
 const t=curve(b-.136,b,y),y0=.865+.049*x
 const slash=.021*bell(y-y0,.024)-.015*bell(y-y0+.048,.046)
 const scoop=.014*bell(y-.292+.037*x,.033)-.031*bell(y-.432,.144)*bell(x,.886)
 return mix(w,z,t)+(1-t)*(slash+scoop)-.053*curve(.358,.168,y)
}
const hood=(x,u)=>curve(-2.138,-1.938,x)*curve(-.866,-1.178,x)*(.032*bell(u-.658,.076)-.014*bell(u-.431,.116))
function sidePanels(c,l,s){
 const {begin,mesh,bead,rod,box,config,paint,black,seal,glass,trim,silver}=c
 const {side,belt,pane,eave}=l,n=hand(s),r=config.tire+.043
 const lo=x=>{
   const q=(Math.abs(x)-config.axis)/r
   return Math.abs(q)>1?.182:config.tire+.382*Math.sqrt(1-q*q)
 }
 const cuts=[()=>-2.138,t=>-.931-.028*Math.sin(t*3.24),t=>.212+.047*t,
   t=>.949+.375*t+.111*Math.sin(3.96*t),()=>2.312]
 for(const [j,label] of ['front fender','front door','rear door','rear quarter panel'].entries()){
   begin(n+' '+label,[(j-1.5)*.431,.255,(j===1||j===2?1.307:1.069)*s])
   stamping(c,side,s,cuts[j],cuts[j+1],lo,belt,j!==0)
   if(j===0||j===3)aperture(c,side,s,j?config.axis:-config.axis,r,.382,.031,paint)
   else{
     const x=j===1?.092:1.084,y=belt(x)-.122,z=side(s,x,y)[2]
     box(black,x,y,z+.003*s,.152,.052,.016,.008)
     box(silver,x,y+.006,z+.018*s,.207,.027,.032,.012)
   }
 }
 begin(n+' folded sill',[-.045,-.314,.969*s])
 mesh(paint,44,13,(u,t)=>side(s,1.026*(2*u-1),mix(.164,.273-.049*u,t),.012))
 bead(black,range(-1.022,1.022,43).map(x=>side(s,x,.177,.012)),.011)
 const day=spline([[-.806,.971],[-.535,1.114],[-.207,1.257],[.046,1.318],[.428,1.345],
   [.825,1.31],[1.128,1.253],[1.31,1.197]])
 const edge=x=>belt(x)+.143*curve(.979,1.31,x)
 begin(n+' cant and floating roof',[.54,.878,.902*s])
 for(const [a,b,f,g] of [[-.866,-.806,belt,eave],[-.806,1.31,day,eave],[.979,1.31,belt,edge],[1.31,1.721,belt,eave]]){
   pane(s,paint,()=>a,()=>b,f,g)
 }
 const flow=x=>mix(belt(x),eave(x),.787)
 pane(s,black,()=>1.308,()=>1.703,x=>flow(x)-.037,x=>flow(x)+.007)
 bead(black,range(1.3,1.703,38).map(x=>l.glassAt(s,x,flow(x),.003)),.016)
 for(const [a,b,d,e,m,id] of [[-.806,.194,0,.084,glass,'front door glass'],[.194,.327,.084,.061,black,'B pillar'],
   [.327,1.037,.061,-.054,glass,'rear door glass'],[1.037,1.069,-.054,-.041,black,'division bar'],
   [1.069,1.31,-.041,0,glass,'quarter glass']]){
   begin(n+' '+id,[a*.427,.569,1.33*s])
   const at=pane(s,m,t=>a+d*t,t=>b+e*t,edge,day)
   for(const i of [0,1])bead(seal,seq(22,t=>at(i,t)),.006)
   bead(black,seq(37,t=>at(t,1)),.01)
   bead(trim,seq(37,t=>at(t,0)),a>1?.017:.008)
 }
 begin(n+' mirror',[-.53,.446,s*1.462])
 rod(black,side(s,-.692,.924),[-.593,1.028,.923*s],.033)
 box(black,-.563,1.041,.946*s,.162,.118,.208,.047)
 box(trim,-.482,1.037,.946*s,.01,.091,.171,.004)
 if(s===1){
   begin('Fuel flap',[.686,.439,.948])
   bead(seal,seq(46,t=>side(s,1.678+.081*Math.cos(t*6.283),.848+.081*Math.sin(t*6.283),.004)),.0027)
 }
}
function center(c,l){
 const {begin,bead,rod,paint,glass,seal,black,red,box}=c,{over,span}=l
 for(const [a,b,m,label,d] of [[-2.138,-.866,paint,'Hood',[-.625,1.111,0]],[-.866,-.096,glass,'Windshield',[-.425,.952,0]],
   [-.096,1.046,paint,'Roof',[.175,1.317,0]],[1.046,1.721,glass,'Backlight',[.714,.977,0]],[1.721,2.312,paint,'Trunk lid',[1.033,.773,0]]]){
   begin(label,d)
   span(m,a,b,-1,0,51)
   span(m,a,b,0,1,51)
   for(const s of sides){
     bead(seal,range(a,b,41).map(x=>over(x,s)),.004)
     bead(seal,range(-1,1,48).map(u=>over(s<0?a:b,u)),.003)
   }
 }
 begin('Parcel shelf and trunk partition',[.788,.421,0],'cab')
 box(seal,1.51,.964,0,.512,.049,1.414,.018)
 box(seal,1.307,.664,0,.034,.595,1.341,.014)
 begin('High stop lamp',[.775,.709,0])
 box(red,1.679,1.081,0,.038,.022,.389,.009)
 for(const s of sides){
   begin(hand(s)+' windshield blade',[-.428,.663,.492*s])
   const sweep=seq(23,t=>over(-.806+.066*t,s*(.826*t-.046))).map(([x,y,z])=>[x-.009,y+.012,z])
   bead(black,sweep,.008)
   rod(black,[-.86,.995,.163*s],sweep[11],.011)
 }
}
function face(c,l){
 const {begin,black,clad,paint,trim,bead,led,rod}=c
 const {band,p,bridge}=cap(c,l,-1,-2.138,(y,u)=>.211-.047*curve(.641,.741,y)-.028*curve(.339,.18,y)+.011*bell(y-.392,.059),3.41)
 begin('Front chin',[-1.093,-.244,0])
 band(black,()=>.171,u=>.221+.014*u*u)
 begin('Front fascia',[-1.167,.196,0])
 band(paint,u=>.221+.014*u*u,()=>.734)
 bridge()
 begin('V grille and grille shutters',[-1.296,.241,0])
 const vent=(u,t,d)=>p(u*mix(.367,.586,t),.219+.469*t+.013*u*u,d)
 c.mesh(black,68,26,(u,t)=>vent(2*u-1,t,.011))
 for(let i=1;i<=11;i++){
   bead(clad,range(-1,1,55).map(u=>vent(u,i/12,.018)),.009)
 }
 nissan(c,p,.549,.084)
 for(const s of sides){
   const n=hand(s)
   begin(n+' V trim and corner duct',[-1.262,.125,s*.768])
   bead(trim,seq(33,t=>vent(s,t*.63,.021)),.013)
   const bezel=blade(c,p,s,black,[[.484,.262,.265],[.625,.231,.439],[.776,.228,.497],[.827,.232,.516]],.011)
   for(let j=1;j<8;j++)bead(clad,seq(12,t=>bezel(.459+j*.062,t,.006)),.004)
   begin(n+' headlamp',[-1.248,.472,.814*s])
   const optic=blade(c,p,s,black,[[.472,.536,.539],[.574,.54,.639],[.738,.579,.693],[.817,.61,.733]],.018)
   c.skin(black,[[optic(1,0),optic(1,1)],...seq(18,t=>[0,1].map(q=>l.side(s,-2.138+.23*t,mix(.61+.124*q,.739,t),.009)))])
   bead(led,seq(29,t=>optic(.082+.893*t,.124,.01)),.008)
   bead(led,[optic(.271,.829,.012),optic(.104,.19,.012),optic(.291,.251,.012)],.012)
   for(const z of [.642,.731])rod(trim,p(z*s,.627,.018),p(z*s,.627,.03),.031,24)
 }
}
function rear(c,l){
 const {begin,black,clad,paint,trim,bead,red,box}=c
 const {band,p}=cap(c,l,1,2.312,(y,u)=>.217-.029*curve(.57,.956,y)-.046*bell(y-.687,.116)*bell(u,.479),3.95)
 begin('Rear diffuser',[1.219,-.172,0])
 band(clad,u=>.199+.032*u*u,u=>.336+.046*u*u)
 for(let i=-2;i<=2;i++)bead(black,[p(i*.14,.203,.015),p(i*.14,.267,.013)],.012)
 begin('Rear bumper cover',[1.174,.235,0])
 // The lower bumper and corner reflectors stay fixed. The vertical
 // return and the bridge to the deck carry the badge and plate.
 const edge=spline([[.51,.458],[.544,.502],[.833,.587],[.986,.683]])
 const width=y=>l.side(1,2.312,y)[2]
 const lip=edge(.986)/width(.986)
 const bridge=(a,b,n)=>c.mesh(paint,n,8,(u,t)=>{
   const q=mix(a,b,u),top=l.over(2.312,q),end=p(q*width(.986),.986)
   return top.map((x,i)=>mix(x,end[i],t))
 })
 band(paint,u=>.336+.046*u*u,()=>.51)
 for(const s of sides){
   bridge(s*lip,s,9)
   c.mesh(paint,18,28,(u,t)=>{
     const y=mix(.51,.986,t)
     return p(s*mix(edge(y),width(y),u),y)
   })
   bead(red,range(.581,.766,16).map(z=>p(z*s,.317+.051*z*z,.009)),.016)
 }
 begin('Trunk return and plate relief',[1.216,.486,0]).userData.door='hatch'
 c.mesh(paint,56,28,(u,t)=>{
   const y=mix(.51,.986,t)
   return p((2*u-1)*edge(y),y)
 })
 bridge(-lip,lip,66)
 nissan(c,p,.918,.058)
 box(trim,2.502,.701,0,.014,.152,.305,.005)
 const rail=sections([[.328,.831,.833],[.445,.717,.859],[.656,.722,.874],[.798,.739,.938]])
 for(const s of sides)bead(black,[[.001,.51],[.458,.51],[.502,.544],[.587,.833],[.683,.984]].map(([z,y])=>p(z*s,y,.009)),.004)
 for(const s of sides){
   begin(hand(s)+' tail lamp',[1.304,.533,.698*s])
   const lamp=(u,t,d=0)=>{
     const z=mix(.328,.798,u),[lo,hi]=rail(z)
     return p(s*z,mix(lo,hi,t),.016+d)
   }
   const segment=(a,b)=>{
     c.mesh(red,18,12,(u,t)=>lamp(mix(a,b,u),t))
     bead(black,seq(16,t=>lamp(mix(a,b,t),0,.006)),.008)
   }
   c.onDoor('hatch',()=>{
     segment(0,.54)
     bead(trim,seq(21,t=>lamp(.084+.313*t,.427,.011)),.015)
   })
   segment(.54,1)
   bead(black,seq(22,t=>lamp(.607+.383*t,.306,.012)),.015)
   c.skin(red,[[lamp(1,0),lamp(1,1)],...seq(23,t=>[0,1].map(q=>l.side(s,2.312-.374*t,mix(.739+.199*q,.932,t),.011)))])
 }
}
export function altimaBody(args){
 const c=studio(args,'altima'),l=loft(c,body,press,hood,.025),{vehicle,config}=args
 for(const s of sides)sidePanels(c,l,s)
 center(c,l)
 face(c,l)
 rear(c,l)
 interior({...c,v:vehicle,ground:config.clearance,base:-.866,axis:config.axis,deck:1.388,
   // Lower rear restraints sit just above the shelf in the stowed position.
   belt:l.belt,rail:x=>x>1.1?1.147:l.rail(x),suv:false,coupe:false,W:config.width/2,H:config.height,
   benches:[{span:1.286,split:[.5,.5]},{span:1.366,split:[.357,.286,.357]}]})
 c.finish(-1.976,2.069)
}
