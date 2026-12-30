import {mix,seq,spline,curve,clamp} from '../cars/bodyKit.js'
import {studio,range,sections,bell,line} from './stationTools.js'
import {interior} from './interior.js'

// CX-50 VA, 17-inch North America. Control lines along X are lower edge of
// greenhouse Y/Z, fender Z, centerline height, eave Z and transverse drop.
const va=sections([
 [-2.179,.928,.823,.859,.936,.823,.008],[-1.941,.98,.864,.923,.991,.864,.011],
 [-1.597,1.041,.879,.951,1.05,.879,.009],[-1.344,1.06,.867,.947,1.073,.867,.013],
 [-1.104,1.07,.85,.927,1.082,.85,.012],[-.968,1.072,.841,.914,1.082,.841,.01],
 [-.72,1.073,.838,.911,1.246,.788,.042],[-.47,1.075,.836,.913,1.404,.733,.045],
 [-.22,1.08,.834,.914,1.531,.678,.047],[.01,1.088,.837,.915,1.583,.652,.04],
 [.42,1.097,.842,.919,1.603,.661,.04],[.76,1.106,.847,.926,1.604,.667,.041],
 [1.11,1.115,.853,.946,1.595,.659,.045],[1.425,1.124,.856,.951,1.579,.642,.049],
 [1.651,1.132,.851,.943,1.559,.631,.041],[1.809,1.141,.84,.928,1.505,.64,.041],
 [1.968,1.147,.827,.91,1.354,.674,.033],[2.136,1.146,.795,.861,1.161,.722,.015]
])
const power=t=>Math.sign(t)*Math.abs(t)**.728
const belt=x=>va(x)[0],rail=x=>va(x)[3]
const wall=(s,x,y,d=0)=>{
 const [b,z,w]=va(x)
 const h=curve(.997,b,y)
 const flare=.012*bell(y-.901,.057)*bell(Math.abs(x)-1.389,.55)
 const crease=.017*bell(y-.497+.025*x,.024)-.019*bell(y-.574,.097)
 return [x,y,s*(mix(w,z,h)+(flare+crease)*(1-h)-.046*curve(.49,.271,y)+d)]
}
const deck=(x,u)=>{
 const [,,,y,z,d]=va(x)
 const ribs=.015*bell(Math.abs(u)-.628,.054)*curve(-2.179,-1.85,x)*curve(-.968,-1.23,x)
 return [x,y-d*u*u+ribs,z*u]
}
const pane=(s,x,y)=>{
 const [b,z,,h,w,d]=va(x),u=clamp((y-b)/Math.max(h-d-b,.001))
 return [x,y,s*(mix(z,w,u)+.022*Math.sin(Math.PI*u))]
}
const sides=[-1,1],tag=s=>s===1?'Left':'Right'
function flanks(c,s){
 const {config,mesh,begin,bead,skin,rod,box,clad,black,seal,paint,trim,glass,privacy}=c
 const r=config.tire+.071,h=config.tire,n=tag(s)
 const crown=x=>{
   const t=Math.abs(Math.abs(x)-config.axis)/r
   return t>1?.291:h+.424*(1-t**(2/.728))**(.728/2)
 }
 const cut=[()=>-2.179,t=>-.947-.022*Math.sin(t*3.145),t=>.164+.083*t,
   t=>.963+.262*t+.123*Math.sin(t*2.716),()=>2.136]
 for(const [i,title] of ['front fender','front door','rear door','rear quarter panel'].entries()){
   begin(n+' '+title,[(i-1.5)*.455,.241,(i===1||i===2?1.49:1.062)*s])
   const pt=(u,t)=>{
     const x=mix(cut[i](t),cut[i+1](t),u)
     return wall(s,x,mix(crown(x),belt(x),t))
   }
   mesh(paint,94,35,pt)
   if(i>0){
     const lip=seq(35,t=>pt(0,t))
     skin(clad,[lip,lip.map(([x,y,z])=>[x,y,z-.029*s])])
     bead(seal,lip,.0027)
   }
   if(i===0||i===3){
     const a=i?config.axis:-config.axis
     const rim=(u,t)=>wall(s,a+(r+.132*t)*power(Math.cos(Math.PI*u)),h+(.424+.116*t)*power(Math.sin(Math.PI*u)),.007+.004*t)
     const edge=seq(78,u=>rim(u,0)),inside=edge.map(([x,y])=>[x,y,s*.664])
     skin(seal,[edge,inside,inside.map(([x])=>[x,.29,s*.664])])
     mesh(clad,78,12,rim)
     bead(black,edge,.009)
     bead(black,seq(68,u=>rim(u,.694)),.004)
     for(const q of sides)mesh(clad,12,6,(u,t)=>wall(s,a+q*(r+.132*u),mix(.292,h,t),.008))
   }else{
     const x=i===1?.052:1.056,y=belt(x)-.147,z=wall(s,x,y)[2]
     box(black,x,y,z+.003*s,.149,.064,.014,.006)
     box(black,x,y+.009,z+.024*s,.216,.029,.044,.014)
     box(trim,x,y+.009,z+.046*s,.204,.006,.003)
   }
 }
 begin(n+' stepped sill',[-.051,-.226,s*1.087])
 mesh(clad,38,12,(u,t)=>wall(s,mix(-.978,.978,u),mix(.259,.408+.046*bell(u-.5,.41),t),.007))
 bead(black,range(-.783,.787,29).map(x=>wall(s,x,.336,.014)),.015)
 const day=spline([[-.921,1.073],[-.651,1.223],[-.292,1.427],[-.047,1.481],[.584,1.488],
   [1.146,1.472],[1.431,1.441],[1.583,1.399],[1.716,1.26]])
 const edge=x=>belt(x)+.131*curve(1.421,1.716,x),eave=x=>rail(x)-va(x)[5]
 begin(n+' cant rail and D pillar',[.65,.812,.989*s])
 for(const [a,b,f,g] of [[-.968,-.921,belt,eave],[-.921,1.716,day,eave],[1.421,1.716,belt,edge],[1.716,2.136,belt,eave]]){
   mesh(paint,60,14,(u,t)=>{const x=mix(a,b,u);return pane(s,x,mix(f(x),g(x),t))})
 }
 for(const [a,b,l,r,m,id] of [[-.921,.18,0,.093,glass,'front door glass'],[.18,.318,.093,.064,black,'B pillar'],
   [.318,1.228,.064,-.11,privacy,'rear door glass'],[1.228,1.316,-.11,-.109,black,'C pillar'],[1.316,1.716,-.109,0,privacy,'quarter light']]){
   begin(n+' '+id,[a*.393,.675,1.422*s])
   const at=(u,t)=>{const x=mix(a+l*t,b+r*t,u);return pane(s,x,mix(edge(x),day(x),t))}
   mesh(m,38,17,at)
   for(const q of [0,1]){
     bead(seal,seq(16,t=>at(q,t)),.008)
     bead(id==='quarter light'&&q?trim:black,seq(31,u=>at(u,q)),.01)
   }
 }
 begin(n+' mirror',[-.464,.421,s*1.465])
 rod(black,wall(s,-.706,1),[-.649,1.088,s*.93],.035)
 box(black,-.644,1.118,.937*s,.146,.116,.178,.047)
 box(trim,-.568,1.117,.937*s,.008,.084,.149,.003)
 if(s>0){
   begin('Fuel flap',[.712,.377,1.143])
   const pow=t=>Math.sign(t)*Math.abs(t)**.44
   bead(seal,seq(44,t=>wall(s,1.562+.105*pow(Math.cos(6.283*t)),.986+.071*pow(Math.sin(6.283*t)),.003)),.0024)
 }
}
function greenhouse(c){
 const {mesh,begin,bead,box,skin,rod,seal,clad,paint,black,red,glass,privacy}=c
 for(const [a,b,m,title,d] of [[-2.179,-.968,paint,'Hood',[-.602,1.11,0]],[-.968,-.118,glass,'Windshield',[-.34,.96,0]],
   [-.118,1.773,paint,'Roof',[.13,1.474,0]],[1.773,2.136,privacy,'Backlight',[.779,.961,0]]]){
   begin(title,d)
   mesh(m,59,48,(u,t)=>deck(mix(a,b,u),t*2-1))
   for(const s of sides){
     bead(seal,range(a,b,48).map(x=>deck(x,s)),.006)
     bead(seal,range(-1,1,28).map(u=>deck(s<0?a:b,u)),.004)
   }
 }
 for(const s of sides){
   begin(tag(s)+' roof rail',[.283,1.63,.716*s])
   const here=x=>deck(x,.867*s).map((q,i)=>i===1?Math.min(1.601,q+.036):q)
   bead(clad,range(.015,1.548,41).map(here),.012)
   for(const x of [.045,.683,1.444])rod(black,deck(x,.867*s),here(x),.026)
   begin(tag(s)+' windshield blade',[-.417,.784,.444*s])
   const sweep=seq(24,u=>deck(-.922+.016*u,s*(.792*u-.046))).map(([x,y,z])=>[x-.012,y+.011,z])
   bead(seal,sweep,.009)
   rod(black,[-.961,1.084,.152*s],sweep[12],.011)
 }
 begin('Liftgate spoiler',[.832,.881,0])
 const wing=(u,t)=>[1.637+.316*t-.031*u*u,1.564-.036*t-.049*u*u,.682*u]
 mesh(paint,42,8,(u,t)=>wing(u*2-1,t))
 const lip=seq(42,u=>wing(u*2-1,1))
 skin(black,[lip,lip.map(([x,y,z])=>[x-.023,y-.031,z])])
 box(red,1.951,1.514,0,.014,.016,.433,.006)
 begin('Antenna',[.816,1.501,0])
 mesh(black,24,9,(u,t)=>[1.561+.044*t+.081*Math.cos(u*6.283)*(1-t),1.548+.065*t,.036*Math.sin(u*6.283)*(1-t)])
 begin('Rear wiper',[1.11,.648,0])
 const arm=seq(24,t=>deck(2.086-.027*t,.676*t-.329)).map(([x,y,z])=>[x+.014,y+.012,z])
 bead(black,arm,.009)
 rod(black,[2.15,1.156,.177],arm[13],.012)
}

function ends(c,e){
 const {mesh,begin,skin,bead,rod,box,paint,clad,black,seal,trim,led,red}=c
 const f=e<0,x=f?-2.179:2.136
 const p=(z,y,d=0)=>{
   const u=Math.min(1,Math.abs(z)/wall(1,x,y)[2])
   const depth=f?.176-.029*bell(y-.438,.102):.187-.039*bell(y-.788,.142)-.087*curve(1.035,1.165,y)
   return [x+e*(depth*(1-u**4.226)+d),y,z]
 }
 const strip=(m,a,b,lo,hi,d)=>mesh(m,54,9,(u,t)=>{
   const z=mix(a,b,u);return p(z,mix(lo(z),hi(z),t),d)
 })
 const border=z=>f?.485+.041*bell(z,.645):.561+.018*bell(z,.531)
 begin(f?'Lower bumper and engine guard':'Raised rear valance',[e*1.093,-.149,0])
 for(const k of [0,1]){
   if(k)begin(f?'Front fascia':'Rear fascia',[e*1.077,.319,0])
   mesh(k?paint:clad,66,23,(u,t)=>{
     const q=2*u-1,h=border(.855*q),y=k?mix(h,belt(x),t):mix(.285,h,t)
     return p(wall(1,x,y)[2]*q,y)
   })
 }
 mesh(paint,60,5,(u,t)=>line(deck(x,2*u-1),p((2*u-1)*va(x)[2],belt(x)),t))
 for(const s of sides){
   mesh(clad,21,8,(u,t)=>wall(s,mix(x,e*1.841,u),mix(.284,border(.855),t),.008))
 }
 for(const s of sides){
   begin(tag(s)+(f?' front air curtain':' rear vertical recess'),[e*1.174,.146,.834*s])
   const z0=f?.65:.718,z1=f?.853:.841,y0=f?.326:.474,y1=f?.69:.815
   const at=(u,t,d)=>p(s*mix(z0+.038*(1-t),z1-.051*t*t,u),mix(y0+.019*u,y1-.042*(1-u)**4,t),d)
   mesh(black,19,18,(u,t)=>at(u,t,.015))
   bead(clad,seq(26,u=>at(u,1,.024)),.009)
   for(let i=1;i<=8;i++)bead(clad,seq(8,u=>at(u,i/9,.022)),.003)
   if(!f)bead(red,range(.466,.709,18).map(z=>p(s*z,.521+.022*z,.019)),.016)
 }
 if(f){
   begin('Black metallic grille and wing',[-1.326,.372,0])
   const lo=z=>.536+.049*(z/.576)**2+.197*(z/.576)**8
   const hi=z=>.869-.032*(z/.576)**8
   strip(black,-.576,.576,lo,hi,.009)
   for(let i=-11;i<=11;i++)for(let j=0;j<9;j++){
     const z=.051*(i+(j%2)/2),y=.557+j*.036
     if(y<lo(z)+.018||y>hi(z)-.014)continue
     skin(clad,[-1,1].map(q=>[-1,0,1].map(k=>p(z+.021*k,y+.009*q,.018-.006*k*k))))
   }
   bead(clad,range(-.576,.576,56).map(z=>p(z,lo(z),.02)),.017)
   strip(black,-.557,.557,z=>.343+.057*(z/.557)**10,z=>.46-.03*(z/.557)**6,.011)
   for(const y of [.381,.406,.431])bead(clad,range(-.49,.49,26).map(z=>p(z,y,.016)),.005)
   bead(trim,range(-.706,.706,40).map(z=>p(z,.303+.039*(z/.707)**4,.012)),.011)
   mesh(clad,32,5,(u,t)=>line(p(u*1.374-.687,.285),[-1.961,.211,u*1.374-.687],t))
 }else{
   begin('Liftgate',[1.031,.654,0])
   const foot=z=>.607+.041*(z/.713)**10
   strip(paint,-.713,.713,foot,()=>1.146,.006)
   bead(seal,range(-.713,.713,54).map(z=>p(z,foot(z),.011)),.003)
   for(const s of sides)bead(seal,range(.647,1.146,31).map(y=>p(s*.713,y,.012)),.003)
   strip(clad,-.404,.404,z=>.667+.019*(z/.404)**6,z=>.853-.156*curve(.208,.409,Math.abs(z)),.011)
   box(trim,2.312,.757,0,.022,.152,.305,.006)
   begin('Rear skid insert',[1.29,-.24,0])
   strip(black,-.748,.748,z=>.291+.048*(z/.748)**8,z=>.423-.068*(z/.748)**6,.012)
 }
 begin(f?'Grille emblem':'Hatch emblem',[1.46*e,.461,0])
 const Z=f?.072:.058,Y=f?.753:.998
 const logo=(u,t)=>p(Z*u,Y+Z*t,.031)
 rod(black,p(0,Y,.017),p(0,Y,.029),Z*.863,32)
 bead(trim,seq(31,t=>logo(Math.cos(t*6.283),.779*Math.sin(t*6.283))),.005)
 bead(trim,[logo(-.904,.355),logo(-.46,.16),logo(0,-.238),logo(.425,.163),logo(.909,.355)],.005)
 for(const s of sides){
   begin(tag(s)+(f?' headlamp':' tail lamp'),[1.293*e,.594,.868*s])
   const y=f?.824:.998,a=f?.55:.456,b=f?.808:.8
   const optic=(u,t)=>p(s*mix(a,b,u),y+.024*u+(2*t-1)*(.026+.039*curve(0,.412,u)),.018)
   mesh(black,28,11,optic)
   skin(f?black:red,[[optic(1,0),optic(1,1)],...seq(25,t=>[0,1].map(u=>wall(s,x-e*(f?.228:.314)*t,mix(y+.024+(u*2-1)*.063,y+.105,t),.019+.014*bell(t-.21,.261))))])
   for(const z of f?[.623,.742]:[.564,.742]){
     const ring=(a,h)=>p(s*(z+a),y+.014+h,.027)
     rod(f?clad:black,p(s*z,y+.014,.018),p(s*z,y+.014,.026),.037,20)
     if(f)rod(trim,p(s*z,y+.014,.025),p(s*z,y+.014,.032),.019,20)
     bead(f?led:red,[ring(-.05,.019),ring(-.042,-.019),ring(-.025,-.034),ring(.022,-.034),ring(.043,-.022),ring(.052,.021)],.006)
   }
 }
}
export function cx50Body(args){
 const c=studio(args,'cx50'),{config,vehicle}=args
 for(const s of sides){flanks(c,s);ends(c,s)}
 greenhouse(c)
 interior({...c,v:vehicle,ground:config.clearance,base:-.968,axis:config.axis,deck:1.546,belt,rail,
   suv:true,coupe:false,W:config.width/2,H:config.height,benches:[{span:1.388,split:[.5,.5]},{span:1.395,split:[.35,.30,.35]}]})
 c.begin('Load floor and rear pockets',[.774,.414,0],'cab')
 c.box(c.clad,1.783,.69,0,.954,.072,1.188,.024)
 for(const s of sides)c.box(c.clad,1.783,.842,s*.657,.862,.31,.14,.039)
 c.finish(-2.001,1.993)
}
