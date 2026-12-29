import {mix,seq,spline,curve,clamp} from '../cars/bodyKit.js'
import {studio,range,sections,bell,line} from './stationTools.js'
import {interior} from './interior.js'

// US TC, six-passenger. Belt Y/Z, maximum panel Z, roof Y, eave Z/drop.
// The front edge of the header is well behind the mirror base on this body.
const tc=sections([
 [-2.272,.966,.854,.875,.979,.854,.013],[-2.067,1.045,.886,.935,1.067,.886,.022],
 [-1.734,1.104,.897,.969,1.123,.897,.019],[-1.455,1.115,.897,.973,1.139,.897,.024],
 [-1.189,1.13,.881,.958,1.153,.881,.023],[-.943,1.139,.859,.952,1.163,.859,.024],
 [-.736,1.142,.858,.951,1.289,.816,.048],[-.404,1.145,.857,.953,1.49,.769,.058],
 [-.146,1.149,.857,.954,1.621,.728,.053],[.183,1.157,.861,.958,1.691,.716,.051],
 [.78,1.176,.867,.964,1.717,.722,.047],[1.192,1.193,.877,.975,1.707,.724,.045],
 [1.523,1.206,.885,.977,1.689,.72,.045],[1.849,1.22,.887,.958,1.653,.706,.046],
 [2.048,1.22,.873,.932,1.589,.709,.047],[2.247,1.206,.856,.902,1.384,.759,.036],
 [2.374,1.177,.834,.871,1.194,.794,.017]
])
const sides=[-1,1],name=s=>s>0?'Left':'Right'
const belt=x=>tc(x)[0],rail=x=>tc(x)[3]
function flank(s,x,y,d=0){
 const [b,z,w]=tc(x),u=curve(.951,b,y)
 const swage=.017*bell(y-(.936-.121*bell(x-.017,.95)),.056)+.014*bell(y-.496-.043*x,.046)
 const spoon=-.027*bell(y-.63,.127)*bell(x,.946)
 return [x,y,s*(mix(w,z,u)+(1-u)*(swage+spoon)-.056*curve(.59,.29,y)+d)]
}
function top(x,u){
 const [,,,h,w,d]=tc(x)
 const rib=.021*bell(Math.abs(u)-.698,.076)*curve(-2.27,-1.928,x)*curve(-.943,-1.295,x)
 return [x,h-d*u*u+rib,w*u]
}
function cabin(s,x,y){
 const [b,z,,h,w,d]=tc(x),q=clamp((y-b)/Math.max(.001,h-d-b))
 return [x,y,s*(mix(z,w,q)+.022*Math.sin(Math.PI*q))]
}
function stamping(c,s){
 const {mesh,skin,begin,bead,rod,box,paint,black,clad,seal,trim,config}=c
 const n=name(s),h=config.tire,r=h+.071
 const cuts=[()=>-2.272,t=>-.952-.034*Math.sin(3.1416*t),t=>.23+.055*t,
   t=>1.008+.366*t+.119*Math.sin(3*t),()=>2.374]
 for(const [j,label] of ['front fender','front door','rear door','rear quarter panel'].entries()){
   begin(n+' '+label,[.478*(j-1.5),.254,s*(j===1||j===2?1.398:1.082)])
   const point=(u,t)=>{
     const x=mix(cuts[j](t),cuts[j+1](t),u),q=(Math.abs(x)-config.axis)/r
     const lo=Math.abs(q)<=1?h+.441*Math.sqrt(1-q*q):.302
     return flank(s,x,mix(lo,belt(x),t))
   }
   mesh(paint,111,36,point)
   if(j){
     const hem=seq(36,t=>point(0,t))
     skin(black,[hem,hem.map(([x,y,z])=>[x,y,z-s*.036])])
     bead(seal,hem,.0028)
   }
   if(j===0||j===3){
     const a=j?config.axis:-config.axis
     const arch=(u,t)=>flank(s,a+(r+t*.053)*Math.cos(Math.PI*u),h+(.441+.054*t)*Math.sin(Math.PI*u),.008+.005*t)
     const rim=seq(72,u=>arch(u,0)),liner=rim.map(([x,y])=>[x,y,.657*s])
     skin(seal,[rim,liner,liner.map(([x])=>[x,.298,.657*s])])
     mesh(clad,72,9,arch)
     bead(black,rim,.007)
     for(const m of sides)mesh(clad,12,4,(u,t)=>flank(s,a+m*(r+.053*u),mix(.301,h,t),.009))
   }else{
     const x=j===1?.094:1.217,y=belt(x)-.129,z=flank(s,x,y)[2]
     box(black,x,y,z+.005*s,.138,.043,.016,.008)
     box(paint,x,y+.009,z+.018*s,.19,.032,.032,.015)
     box(trim,x,y+.016,z+.034*s,.176,.005,.005,.002)
   }
 }
 begin(n+' rocker and bright insert',[0,-.263,1.109*s])
 mesh(clad,57,8,(u,t)=>flank(s,.991*(u*2-1),mix(.264,.38+.027*u,t),.009))
 bead(trim,range(-.902,.904,41).map(x=>flank(s,x,.361+.016*x,.023)),.011)
 if(s>0){
   begin('Fuel flap',[.702,.463,.985])
   bead(seal,seq(47,u=>flank(s,1.71+.084*Math.cos(u*6.283),1.047+.084*Math.sin(u*6.283),.005)),.0029)
 }
}
function lightsAndPosts(c,s){
 const {mesh,begin,rod,box,bead,glass,privacy,black,paint,seal,trim}=c,n=name(s)
 const day=spline([[-.882,1.142],[-.569,1.321],[-.233,1.485],[.076,1.557],[.631,1.582],
   [1.114,1.578],[1.51,1.546],[1.716,1.503],[1.836,1.449],[1.904,1.369]])
 const edge=x=>belt(x)+.148*curve(1.438,1.904,x),eave=x=>rail(x)-tc(x)[5]
 begin(n+' sail and roof cant',[.691,.894,.922*s])
 for(const [a,b,l,h] of [[-.943,-.882,belt,eave],[-.882,1.904,day,eave],[1.438,1.904,belt,edge],[1.904,2.374,belt,eave]]){
   mesh(paint,68,13,(u,t)=>{const x=mix(a,b,u);return cabin(s,x,mix(l(x),h(x),t))})
 }
 for(const [a,b,l,r,m,title] of [[-.882,.228,0,.12,glass,'front door glass'],[.228,.361,.12,.101,black,'B pillar'],
   [.361,1.344,.101,-.222,privacy,'rear door glass'],[1.344,1.422,-.222,-.205,black,'C pillar'],
   [1.422,1.904,-.205,0,privacy,'quarter glass']]){
   begin(n+' '+title,[a*.423,.742,1.381*s])
   const at=(u,t)=>{const x=mix(a+l*t,b+r*t,u);return cabin(s,x,mix(edge(x),day(x),t))}
   mesh(m,46,18,at)
   for(const end of [0,1]){
     bead(seal,seq(18,t=>at(end,t)),.007)
     bead(trim,seq(42,u=>at(u,end)),end?.006:.011)
   }
 }
 begin(n+' mirror',[-.569,.521,s*1.48])
 rod(black,flank(s,-.667,1.03),[-.587,1.151,s*.982],.032)
 box(black,-.574,1.172,.997*s,.157,.129,.213,.05)
 box(paint,-.598,1.205,.997*s,.123,.083,.216,.039)
 box(trim,-.495,1.171,.997*s,.009,.096,.176,.004)
}
function spine(c){
 const {mesh,skin,begin,bead,rod,box,paint,seal,glass,privacy,black,red}=c
 for(const [a,b,m,title,d,w] of [[-2.272,-.943,paint,'Hood',[-.591,1.214,0],1],[-.943,-.145,glass,'Windshield',[-.41,.972,0],1],
   [-.145,.042,paint,'Header',[0,1.415,0],1],[.042,.661,privacy,'Sliding moonroof',[.171,1.779,0],.705],
   [.661,1.943,paint,'Rear roof',[.334,1.47,0],1],[1.943,2.374,privacy,'Backlight',[.941,.926,0],1]]){
   begin(title,d)
   mesh(m,48,46,(u,t)=>top(mix(a,b,u),w*(2*t-1)))
   for(const s of sides){
     if(w<1)mesh(paint,26,11,(u,t)=>top(mix(a,b,u),s*mix(w,1,t)))
     bead(seal,range(a,b,41).map(x=>top(x,w*s)),.005)
     bead(seal,range(-w,w,38).map(u=>top(s<0?a:b,u)),.004)
   }
 }
 for(const s of sides){
   begin(name(s)+' windshield blade',[-.541,.803,.427*s])
   const sweep=seq(27,u=>top(-.872+.042*u,s*(.878*u-.054))).map(([x,y,z])=>[x-.009,y+.012,z])
   bead(seal,sweep,.008)
   rod(black,[-.945,1.177,.171*s],sweep[13],.011)
 }
 begin('Tailgate spoiler',[1.122,.973,0])
 const wing=(u,t)=>[1.831+.316*t-.037*u*u,1.659-.046*t-.048*u*u,.709*u]
 mesh(paint,39,8,(u,t)=>wing(2*u-1,t))
 const edge=seq(39,t=>wing(2*t-1,1))
 skin(black,[edge,edge.map(([x,y,z])=>[x-.018,y-.033,z])])
 box(red,2.149,1.601,0,.012,.017,.419,.005)
 begin('Rear wiper',[1.188,.745,0])
 const sweep=seq(29,u=>top(2.314-.025*u,.864*u-.322)).map(([x,y,z])=>[x+.014,y+.011,z])
 bead(seal,sweep,.009)
 rod(black,[2.381,1.197,.19],sweep[13],.012)
 begin('Antenna',[.831,1.623,0])
 mesh(paint,24,9,(u,t)=>[1.604+.057*t+.092*Math.cos(u*6.283)*(1-t),mix(1.665,1.752,t),.036*Math.sin(u*6.283)*(1-t)])
}
function end(c,s){
 const {mesh,begin,skin,bead,rod,box,black,seal,paint,trim,silver,red,clad,led}=c
 const f=s<0,x=f?-2.272:2.374
 const p=(z,y,d=0)=>{
   const q=clamp(Math.abs(z)/flank(1,x,y)[2])
   const depth=f?.219-.032*bell(y-.511,.128):.192-.052*bell(y-.826,.137)-.068*curve(1.018,1.177,y)
   return [x+s*(depth*(1-q**3.21)+d),y,z]
 }
 const strip=(m,a,b,lo,hi,d)=>mesh(m,64,11,(u,t)=>{
   const z=mix(a,b,u);return p(z,mix(lo(z),hi(z),t),d)
 })
 const waist=z=>f?.37+.056*z*z:.529+.035*z*z
 for(const j of [0,1]){
   begin(j?(f?'Front fascia':'Rear fascia'):(f?'Front bib':'Rear valance'),[s*1.174,j?.346:-.247,0])
   mesh(j?paint:clad,74,27,(u,t)=>{
     const q=2*u-1,h=waist(.86*q),y=j?mix(h,belt(x),t):mix(.303,h,t)
     return p(q*flank(1,x,y)[2],y)
   })
 }
 mesh(paint,68,8,(u,t)=>line(top(x,2*u-1),p((2*u-1)*tc(x)[1],belt(x)),t))
 for(const sign of sides){
   mesh(clad,23,8,(u,t)=>flank(sign,mix(x,s*1.928,u),mix(.294,waist(.86),t),.006))
 }
 if(f){
   begin('Shield and seven chrome vanes',[-1.373,.318,0])
   const bottom=z=>.493+.159*(z/.516)**2
   const shield=(u,t,d)=>{
     const z=u*(.48+.084*t);return p(z,mix(bottom(z),.916+.009*u*u,t),d)
   }
   mesh(black,66,26,(u,t)=>shield(2*u-1,t,.009))
   for(let j=1;j<=7;j++){
     const y=.494+j*.053,w=Math.min(.47+j*.012,.516*Math.sqrt((y-.5)/.159))
     bead(trim,range(-w,w,45).map(z=>p(z,y+.005*z*z,.017)),.005)
   }
   bead(silver,range(-1,1,78).map(u=>shield(u,0,.018)),.018)
   strip(seal,-.578,.578,z=>.342+.056*z*z,z=>.454+.09*z*z,.012)
   bead(trim,range(-.791,.791,63).map(z=>p(z,.332+.084*z*z,.022)),.014)
   for(const e of sides){
     begin(name(e)+' corner bezel',[-1.378,.211,.777*e])
     const fog=(u,t,d)=>p(e*mix(.577+.106*t,.811-.018*t,u),mix(.419+.018*u,.509+.073*u,t),d)
     mesh(black,18,9,(u,t)=>fog(u,t,.012))
     bead(trim,seq(23,u=>fog(u,.233,.022)),.009)
     bead(silver,seq(17,u=>shield(e,u,.018)),.016)
   }
 }else{
   begin('Rear scuff plate',[1.195,-.201,0])
   strip(trim,-.588,.588,z=>.307+.068*z*z,z=>.38+.052*z*z,.013)
   begin('Tailgate and license pocket',[1.292,.534,0])
   strip(black,-.221,.221,z=>.703+.04*z*z,z=>.863-.084*z*z,.009)
   box(trim,2.528,.78,0,.019,.152,.305,.006)
   bead(silver,range(-.638,.638,64).map(z=>p(z,1.012+.095*z*z,.017)),.013)
   for(const e of sides){
     bead(red,range(.594,.78,21).map(z=>p(e*z,.51+.102*z*z,.016)),.014)
     bead(seal,[p(.747*e,1.172,.009),p(.688*e,.931,.009),p(.64*e,.639,.009),p(.536*e,.61,.009)],.003)
   }
 }
 begin(f?'Grille emblem':'Liftgate emblem',[1.439*s,.656,0])
 const y=f?.766:1.087,w=f?.083:.061
 const point=(a,b)=>p(w*a,y+w*b,.037)
 rod(black,p(0,y,.018),p(0,y,.035),.811*w,36)
 bead(silver,seq(39,u=>point(Math.cos(6.283*u),.783*Math.sin(6.283*u))),.005)
 bead(silver,[point(-.92,.337),point(-.472,.162),point(0,-.246),point(.48,.162),point(.92,.337)],.005)
 for(const e of sides){
   begin(name(e)+(f?' headlamp':' tail lamp'),[1.322*s,.54,.784*e])
   const Y=f?.841:.998,Z=f?.673:.647
   const lamp=(u,t,d)=>p(e*mix(f?.516:.326,.836,u),Y+.056*u-.044+(2*t-1)*(.022+.048*Math.sin(2.45*u)),d)
   mesh(f?black:red,37,12,(u,t)=>lamp(u,t,.016))
   skin(f?black:red,[[lamp(1,0,.016),lamp(1,1,.016)],...seq(25,u=>[0,1].map(t=>flank(e,x-s*(f?.266:.354)*u,mix(Y+.012+.053*(t*2-1),Y+.101,u),.01)))])
   const optic=(a,b)=>p(e*(Z+a),Y+b,.034)
   rod(black,p(e*Z,Y,.017),optic(0,0),.06,32)
   rod(f?trim:red,optic(0,0),p(e*Z,Y,.04),.031,28)
   bead(f?led:red,seq(39,t=>optic(.053*Math.cos(6.283*t),.051*Math.sin(6.283*t))),.008)
   bead(f?silver:red,seq(24,t=>lamp(t,.131,.029)),.009)
 }
}
export function cx9Body(args){
 const c=studio(args,'cx9'),{config,vehicle}=args
 for(const s of sides){stamping(c,s);lightsAndPosts(c,s);end(c,s)}
 spine(c)
 interior({...c,v:vehicle,ground:config.clearance,base:-.943,axis:config.axis,deck:2.212,belt,rail,
   suv:true,coupe:false,W:config.width/2,H:config.height})
 c.begin('Third row cargo well',[1.053,.384,0],'cab')
 c.box(c.clad,2.078,.663,0,.466,.048,1.251,.024)
 for(const s of sides)c.box(c.clad,1.919,.785,.697*s,.733,.349,.164,.046)
 c.finish(-2.062,2.094)
}
