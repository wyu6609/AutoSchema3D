import {curve,material,mix,seq} from '../cars/bodyKit.js'
import {blend} from './sonataSections.js'
import {elantraEmblem} from './elantraFront.js'

const sides=[-1,1]
const span=(a,b,n)=>seq(n,t=>mix(a,b,t))
const both=half=>[...half.slice(1).reverse().map(a=>-a),...half]
const label=s=>s>0?'Left':'Right'

// 2024 US SEL 2.5 FWD, Option Group 01. The lid carries the central
// lamp, rear camera and ribbed lip. The short pointed ends remain on
// the wings. See the closed and open views in docs/references/22-sonata.md.
export function sonataRear(c){
  const kit={...c,n:c.short?18:28,
    graphite:material('Dark metallic trim',0x323945,.341,.31),
    smoke:material('Smoke lamp lens',0x202d40,.414,.163),
    prism:material('Grooved lamp optic',0x47566b,.53,.201,0x030509),
    clear:material('Reverse lens',0xc4d2e5,.43,.184,0x10151c),
    garnet:material('Garnet rear lens',0x520717,.25,.158,0x160207),
    red:material('Red guide',0xc0091a,.252,.191,0x440307),
    bright:material('Satin rear emblem',0xe2e8ee,.525,.257,0x21262b)}
  trunk(kit)
  lid(kit)
  lighting(kit)
  bumper(kit)
}

function trunk({begin,skin,box,bead,rod,liner,trim,seal,graphite,silver}){
  begin('Trunk floor and side liners',[.597,-.077,0])
  // Divide the dark carpet around the compact spare. The side pockets
  // flare out only after the rear strut towers and wheel housings.
  const carpet=material('Luggage carpet',0x25272b,.016,.89)
  const width=x=>.486+.19*curve(1.859,2.105,x)-.071*curve(2.214,2.376,x)
  const stations=[1.424,1.511,1.68,1.811,1.859,1.904,1.951,2.005,2.039,
    2.077,2.105,2.185,2.247,2.292,2.336,2.376]
  const wall=(x,s)=>{
    const z=width(x),tower=curve(1.793,2.117,x)
    return [[.511,z-.039],[.516,z-.02],[.543,z-.004],[.584,z],
      [.658,z+.004],[.709,z-.036*tower],[.746,z-.092*tower],
      [.826,z-.105*tower],[.943,z-.114*tower]].map(([y,a])=>[x,y,s*a])
  }
  skin(carpet,stations.map(x=>seq(12,t=>[x,.511,(2*t-1)*(width(x)-.039)])))
  const half=span(-.404,.404,26)
  skin(liner,span(1.612,2.329,19).map(x=>half.map(z=>[x,.503,z])))
  for(const s of sides){
    skin(carpet,stations.map(x=>wall(x,s)))
    bead(trim,stations.map(x=>wall(x,s)[0]),.0038)
  }
  // The spare cover has an arched front border and seven longitudinal ribs.
  const rib=(t,z)=>[mix(1.66+.159*(z/.411)**6,2.306,t),.513,z]
  skin(carpet,[0,1].map(t=>half.map(z=>rib(t,z))))
  bead(trim,half.map(z=>rib(0,z)),.0044)
  for(const z of span(-.296,.296,6)){
    const shape=[[-.024,0],[-.021,.002],[-.012,.004],[.012,.004],[.021,.002],[.024,0]]
    skin(carpet,[0,.024,.044,.954,.979,1].map(t=>shape.map(([u,h])=>{
      const fade=curve(0,.043,t)*curve(1,.957,t)
      const x=rib(mix(.059,.97,t),z)[0]
      return [x,.513+fade*h,z+u*(.59+.41*fade)]
    })))
  }
  const sill=[[2.303,.511],[2.351,.52],[2.373,.533],[2.395,.563],
    [2.391,.587],[2.377,.599],[2.356,.604],[2.354,.589]]
  skin(trim,sill.map(([x,y])=>span(-.592,.592,22).map(z=>
    [x-.045*(z/.592)**4,y+.009*curve(.412,.594,Math.abs(z)),z])))
  for(const z of span(-.526,.526,28)){
    if(Math.abs(z)<.09)continue
    const k=(z/.592)**4,b=.009*curve(.412,.594,Math.abs(z))
    rod(graphite,[2.357-.045*k,.604+b,z],[2.387-.045*k,.595+b,z],.0016,5)
  }
  box(seal,2.365,.6,0,.055,.019,.148,.006)
  bead(silver,[[2.362,.601,-.024],[2.362,.621,-.024],
    [2.362,.621,.024],[2.362,.601,.024]],.0035,7)

  begin('Trunk hinges and seat releases',[.737,.287,0])
  for(const s of sides){
    const arm=[[1.812,.964],[1.828,.913],[1.869,.848],[1.934,.821],
      [1.998,.856],[2.043,.94],[2.061,1.017],[2.105,1.035],[2.17,1.033]]
    const path=arm.map(([x,y])=>[x,y,s*(.47+.071*curve(1.828,2.045,x))])
    bead(trim,path,.019,10)
    rod(graphite,[1.812,.964,s*.444],[1.812,.964,s*.485],.022)
    box(trim,2.142,1.035,s*.543,.145,.024,.061,.008)
    box(seal,1.955,.991,s*.367,.058,.041,.052,.006)
    box(silver,1.989,.986,s*.367,.024,.014,.032,.003)
  }
}

const cut=.668
const hem=a=>.627+.008*a*a+.13*curve(.432,.752,a)-.139*curve(.765,1.041,a)
const top=a=>1.054-.019*curve(.425,.796,a)*curve(1,.813,a)
const slope=a=>.779+.017*curve(.144,.77,a)+.111*curve(.792,.956,a)
const bridge=a=>.924+.006*curve(.432,.791,a)
const lower=a=>.505-.018*curve(.561,.74,a)-.102*curve(.733,1,a)

function lid(c){
  const {begin,skin,bead,rod,box,tail,backlight,trim,black,liner,seal,paint,n}=c
  // Give the lid its own rolled leading and trailing edges. The shut line
  // diverges from the glass corner into the spun-up ends of the black lip.
  const deck=(z,t,d=0)=>{
    const a=Math.abs(z),v=a<cut?.86*a/cut:mix(.86,1,(a-cut)/(1-cut))
    const [x,y,w]=blend(backlight(0,Math.sign(z)*v),tail(z,top(a)),t)
    const swell=.006*curve(.281,.625,a)-.014*curve(.742,.886,a)
    return [x,y+d+(swell-.012)*Math.sin(Math.PI*t)*curve(1,.774,a),w]
  }
  const ts=[0,.029,.092,.183,.294,.421,.557,.679,.756,.821,.872,.921,.97,1]
  const field=(z,y,d=0)=>{
    const a=Math.abs(z)
    const bevel=.009*curve(hem(a)+.039,hem(a),y)
    return tail(z,y,d-bevel*curve(.814,cut,a))
  }
  const face=(cols,m)=>{
    const surface=(a,b,ts)=>skin(m,ts.map(t=>cols.map(z=>
      field(z,mix(a(Math.abs(z)),b(Math.abs(z)),t)))))
    surface(hem,slope,[0,.053,.156,.289,.416,.603,.755,.927,1])
    surface(slope,bridge,[0,.173,.324,.519,.745,.899,1])
    surface(bridge,top,[0,.162,.323,.497,.689,.878,1])
  }
  const mid=both([...span(0,.342,n),...span(.342,cut,n).slice(1)])
  begin('Trunk lid',[.862,.512,0])
  skin(paint,ts.map(t=>mid.map(z=>deck(z,t))))
  face(mid,paint)
  const line=mid.map(z=>field(z,hem(Math.abs(z)),.006))
  skin(seal,[line,line.map(([x,y,z])=>[x-.03,y+.012,z])])
  bead(seal,line,.003,6)
  for(const s of sides){
    const gap=ts.map(t=>deck(s*cut,t,.001))
    gap.push(...span(top(cut),hem(cut),26).slice(1).map(y=>field(s*cut,y,.002)))
    bead(seal,gap,.0029,6)
    skin(seal,[gap,gap.map(([x,y,z])=>[x-.011,y-.009,z-.017*s])])
  }
  // Dark inner pressing and lock facing the latch at the sill.
  const inner=span(-.933,.933,2*n)
  skin(liner,span(.102,.881,9).map(t=>inner.map(v=>deck(cut*v,t,-.034))))
  skin(trim,inner.map(v=>[deck(cut*v,.881,-.034),
    field(cut*v,.953,-.041),field(cut*v,.777,-.036),
    field(cut*v,hem(Math.abs(cut*v))+.023,-.046)]))
  for(const z of [-.409,0,.409]){
    const p=deck(z,.591,-.035)
    rod(black,[p[0],p[1]-.004,z],[p[0],p[1]+.005,z],.009)
  }
  box(trim,2.423,.649,0,.118,.069,.123,.009)
  for(const s of sides){
    begin(label(s)+' rear corner panel',[.534,.366,s*.804])
    const cols=span(s*cut,s,n+7)
    skin(paint,ts.map(t=>cols.map(z=>deck(z,t))))
    face(cols,paint)
  }

  begin('Trunk air deflector and rear camera',[1.021,.832,0])
  // Four shallow ribs per inner corner break up the airflow, followed by
  // the two ribs on each separate lamp cap.
  const lip=(z,t,d=0)=>{
    const a=Math.abs(z)
    const [x,y,w]=deck(z,mix(.735,1,t))
    const rise=.023*curve(.124,.896,t)
    return [x+.024*curve(.07,.938,t)+d*.541,y+rise+d,w+.003*t*z]
  }
  const section=(cols)=>{
    skin(black,[0,.076,.218,.584,.794,.925,1].map(t=>cols.map(z=>lip(z,t))))
    const rows=[[1,0],[.941,.004],[.768,.004],[.199,.003],[.065,0],[0,-.012]]
    skin(black,rows.map(([t,d])=>cols.map(z=>{
      const h=top(Math.abs(z))-.048
      const [x,y,w]=blend(tail(z,h),lip(z,1),t)
      return [x+d,y,w]
    })))
  }
  section(mid)
  for(const s of sides){
    const space=span(.474,.646,3)
    for(const z of space)
      bead(trim,span(.154,.894,10).map(t=>lip(s*(z+.008*t),t,.0027)),.006,7)
  }
  rod(black,tail(0,1.038,-.01),tail(0,1.038,.036),.015,14)
  rod(c.graphite,tail(0,1.038,.036),tail(0,1.038,.039),.0089,14)
  rod(c.smoke,tail(0,1.038,.039),tail(0,1.038,.04),.0064,12)
  for(const s of sides){
    begin(label(s)+' outer spoiler cap',[.834,.761,s*.618])
    const wing=t=>mix(cut+.002,.761,t)
    section(seq(13,t=>s*wing(t)))
    for(const v of [.301,.711])
      bead(trim,span(.154,.89,9).map(t=>lip(s*wing(v+.087*t),t,.0027)),.006,7)
    for(const z of [s*wing(0),s*wing(1)])
      skin(black,seq(11,t=>[lip(z,t),deck(z,mix(.735,1,t),-.009)]))
  }
}

function lighting(c){
  const {begin,skin,bead,tail,seal,black,graphite,prism,smoke,red,
    garnet,clear,bright,n}=c
  // Each horizontal light cell is recessed below the smoked carrier's
  // rim. Two of the cells are clear, just inboard of the lid gaps.
  const optic=(z,t,d=0)=>{
    const a=Math.abs(z),y=mix(slope(a),bridge(a),t)
    return tail(z,y,.007+.005*Math.sin(Math.PI*t)+d)
  }
  function strip(m,p,a,b,count){
    skin(m,p.map(([t,d])=>span(a,b,count).map(z=>optic(z,t,d))))
  }
  function bank(a,b,count){
    strip(black,[[0,-.009],[.029,-.004],[.09,0],[.765,0],[.929,.001],
      [.979,-.001],[1,-.009]],a,b,count)
    strip(smoke,[[.096,.002],[.16,.006],[.425,.007],[.711,.005],[.76,.002]],a,b,count)
    strip(garnet,[[.779,.002],[.821,.006],[.937,.006],[.957,0]],a,b,count)
    strip(red,[[.814,.007],[.87,.009],[.91,.007]],a,b,count)
    for(const z of [a,b])
      skin(seal,seq(12,t=>[optic(z,t,.006),optic(z,t,-.018)]))
  }
  function cell(a,b,reverse){
    const r=mix(a,b,.042),l=mix(a,b,.958)
    for(const [i,t] of [.136,.29,.445,.6].entries()){
      const white=reverse&&i===2
      const h=white?.122:.104
      strip(white?clear:prism,[[t,.007],[t+.021,.009],
        [t+h-.014,.009],[t+h,.007]],r,l,5)
      if(white){
        for(const z of span(r+.008,l-.008,9))
          skin(prism,[[z-.0007,z+.0007].map(u=>optic(u,t+.008,.01)),
            [z-.0007,z+.0007].map(u=>optic(u,t+h-.01,.01))])
      }
    }
    bead(graphite,[optic(a,.105,.008),optic(a,.431,.008),optic(a,.757,.008)],.0013,4)
  }
  begin('Trunk lamp and reversing lenses',[1.03,.415,0])
  bank(-cut+.003,cut-.003,4*n)
  const pitch=.657/6.5
  for(let i=-6;i<=6;i++)cell((i-.5)*pitch,(i+.5)*pitch,Math.abs(i)===5)

  for(const s of sides){
    begin(label(s)+' tail lamp',[.804,.419,s*.897])
    const start=cut+.003
    bank(s*start,s*.756,n)
    cell(s*(start+.002),s*.755,false)
    // The fixed quarter lens has an upright outer light guide below a
    // swept black cap, then folds to the pointed red flank marker.
    const tips=[[.789,.755,.766],[.804,.755,.786],[.832,.755,.842],
      [.865,.755,.881],[.897,.755,.907],[.919,.755,.917],[.928,.755,.914],
      [.948,.751,.879],[.971,.735,.835],[.995,.696,.782],[1.02,.672,.754]]
    const flank=([y,a,b],u,d)=>tail(s*mix(a,b,u),y,d)
    skin(black,tips.map(p=>seq(15,t=>flank(p,t,.008))))
    for(const u of [0,1])
      skin(seal,tips.map(p=>[flank(p,u,.008),flank(p,u,-.012)]))
    skin(black,seq(9,t=>[flank(tips.at(-1),t,.008),
      tail(s*mix(.67,.76,t),top(mix(.67,.76,t)),.006)]))
    const lens=(m,rows,d)=>skin(m,rows.map(p=>seq(11,t=>flank(p,t,d))))
    lens(garnet,[[.808,.757,.775],[.843,.757,.788],[.92,.757,.789],
      [.936,.76,.785]],.011)
    lens(red,[[.822,.762,.774],[.851,.763,.782],[.916,.763,.783],
      [.928,.764,.781]],.014)
    lens(garnet,[[.87,.799,.874],[.884,.797,.887],[.898,.794,.898],
      [.903,.814,.898]],.013)
    lens(red,[[.879,.807,.873],[.892,.804,.887],[.897,.808,.889]],.016)
  }

  begin('Rear badge and lettering',[1.14,.323,0])
  const badge=(u,v,d=0)=>optic(-u,.436+6.115*v,.013+d)
  // A shallow black disc under the flush H interrupts the gridded lamp.
  c.panel(black,seq(47,t=>[.088*Math.cos(t*2*Math.PI),.044*Math.sin(t*2*Math.PI)])
    .slice(0,-1),badge,.004)
  elantraEmblem(c,bright,(u,v,d=0)=>badge(u,v,d+.006),.169)
  const letters={
    S:[[1,1],[.131,1],[.039,.924],[0,.775],[0,.617],[.059,.502],
      [.139,.43],[.804,.403],[.853,.354],[.853,.249],[.804,.19],[0,.19],
      [0,0],[.855,0],[.947,.061],[1,.178],[1,.419],[.944,.529],[.856,.58],
      [.184,.614],[.146,.661],[.146,.754],[.189,.811],[1,.811]],
    O:[[0,.19],[0,.81],[.067,.956],[.21,1],[.79,1],[.933,.956],
      [1,.81],[1,.19],[.936,.052],[.788,0],[.212,0],[.064,.052]],
    N:[[0,0],[0,1],[.153,1],[.844,.29],[.844,1],[1,1],[1,0],
      [.849,0],[.153,.701],[.153,0]],
    A:[[0,0],[.427,1],[.566,1],[1,0],[.816,0],[.5,.759],[.184,0]],
    T:[[0,1],[1,1],[1,.79],[.579,.79],[.579,0],[.421,0],[.421,.79],[0,.79]]
  }
  const hole=[[.153,.289],[.153,.71],[.209,.795],[.79,.795],
    [.849,.71],[.849,.289],[.787,.205],[.216,.205]]
  for(const [i,key] of Array.from('SONATA').entries()){
    const z=.2875-.115*i
    const place=(u,v,d)=>tail(z-.044*(u-.5),.702+.022*v+.004*z*z,d)
    const holes=key==='O'?[hole]:[]
    c.panel(graphite,letters[key],(u,v,d)=>place(1.05*u-.025,1.1*v-.05,d-.001),.0036,holes)
    c.panel(bright,letters[key],(u,v,d)=>place(u,v,d+.0026),.0024,holes)
  }
}

function bumper(c){
  const {begin,skin,bead,rod,panel,side,tail,sill,rx,paint,seal,
    black,trim,graphite,silver,garnet,red,bright,n}=c
  begin('Rear bumper and diffuser',[.876,-.24,0])
  const cols=both([...span(0,.331,n),.352,.368,.384,.394,.406,.42,.448,
    ...span(.476,.613,9),...span(.613,1,n+8).slice(1)])
  const grid=(m,t,fn)=>skin(m,t.map(v=>cols.map(z=>fn(z,Math.abs(z),v))))
  // Split just above the black registration panel. Preserve the center
  // at the actual rear limit even where the corner contours taper away.
  grid(paint,[0,.132,.366,.597,.804,.924,1],(z,a,t)=>tail(z,mix(lower(a),.545,t)))
  grid(paint,[0,.185,.39,.576,.793,.951,1],(z,a,t)=>tail(z,mix(.545,hem(a),t)))
  const rim=cols.map(z=>tail(z,hem(Math.abs(z))))
  skin(seal,[rim,rim.map(([x,y,z])=>[x-.032,y+.002,z])])
  for(const s of sides){
    // Ascending corner line from the arch into the tip of the rear light.
    const line=span(1.741,rx,14).map(x=>{
      const y=mix(.55,hem(1),(x-1.741)/(rx-1.741))
      const z=side(1,x,y,.0018)[2]
      return [x,y,s*Math.min(z,.9276)]
    })
    bead(seal,[...line,...span(1,.768,27).slice(1).map(a=>tail(s*a,hem(a),.004)),
      tail(s*.751,.795,.003)],.0023)
    const blade=(t,u,d)=>{
      const z=.979-.144*t+(.02-.018*t)*u
      return tail(s*Math.min(1,z),mix(lower(z),.665,t),d)
    }
    skin(black,seq(16,t=>[-1,-.858,0,.874,1].map(u=>
      blade(t,u,.004+.003*(1-u*u)))))
    skin(graphite,seq(16,t=>[blade(t,.834,.0054),blade(t,1,.0054)]))
    const xs=span(1.82,rx,12)
    skin(black,seq(8,t=>xs.map(x=>side(s,x,
      mix(sill(x),mix(.362,.385,(x-1.82)/(rx-1.82)),t),.003*curve(rx,1.92,x)))))
    bead(trim,xs.map(x=>side(s,x,sill(x),.003)),.002)
  }
  const floor=a=>.222+.01*curve(.381,.676,a)+.073*curve(.702,1,a)
  const face=(z,y,d=0)=>{
    const a=Math.abs(z)
    // The two diagonal side walls of the plate well narrow at the base.
    const edge=.419+.101*curve(.303,.472,y)
    const depth=curve(edge,.371,a)*curve(.505,.478,y)*curve(.247,.295,y)
    const lip=.046*curve(.443,.334,y)*curve(.214,.272,y)*curve(.873,.568,a)
    const bevel=.018*curve(.465,.351,y)*curve(.236,.31,y)
    const [x,h,w]=tail(z,y,d+lip+bevel*curve(.34,.439,a)*curve(.85,.631,a))
    const plate=2.443+.232*(y-.394)+d
    return [mix(x,plate,depth),h,w]
  }
  const at=(z,a,t)=>face(z,mix(floor(a),lower(a),t))
  grid(black,[0,.076,.117,.164,.193,.232,.266,.291,.346,.412,.487,
    .543,.61,.68,.749,.807,.876,.913,.935,.962,.992,1],at)
  const base=cols.map(z=>face(z,floor(Math.abs(z))))
  skin(trim,[base,base.map(([x,y,z])=>[x-.029,y+.004,z*.972])])
  bead(seal,cols.map(z=>face(z,lower(Math.abs(z)))),.0027)
  for(const s of sides){
    const edge=(t,d=0)=>face(s*(.393+.119*t),mix(.287,.502,t),d)
    bead(graphite,seq(16,t=>edge(t,.0014)),.0024,6)
    // A brushed blade turns outward above a slim, upswept red reflector.
    const turn=(t,d=0)=>face(s*mix(.383,.84,t),
      .267+.042*curve(0,.258,t)+.01*t-.005*curve(.784,1,t),d)
    const band=(m,l,r,profile)=>skin(m,profile.map(([h,d])=>
      span(l,r,n+7).map(t=>{
        const [x,y,z]=turn(t,d)
        return [x+.415*h,y+h,z]
      })))
    band(trim,0,1,[[-.04,-.018],[-.034,.011],[-.017,.018],[.009,.019],[.015,-.001]])
    band(silver,0,1,[[-.003,.016],[.001,.023],[.017,.025],[.023,.017],[.023,-.002]])
    band(garnet,.146,.871,[[-.038,.017],[-.03,.025],[-.008,.026],[0,.02]])
    band(red,.165,.852,[[-.03,.025],[-.025,.028],[-.01,.029],[-.006,.026]])
    for(const t of [0,1]){
      const [x,y,z]=turn(t)
      panel(trim,[[-.04,-.018],[-.034,.011],[-.017,.018],[.009,.019],[.015,-.001]],
        (h,d)=>[x+.415*h+d,y+h,z])
    }
  }
  // Four short strakes under the plate. No visible exhaust trim on SEL.
  const sillLine=span(-.39,.39,2*n)
  skin(graphite,[.231,.252,.268,.277].map(y=>sillLine.map(z=>face(z,y,.003))))
  for(const z of [-.29,-.107,.107,.29])
    panel(trim,[[2.369,.216],[2.397,.208],[2.419,.212],[2.435,.244],
      [2.431,.265],[2.394,.256]],(x,y,d)=>[x,y,z-.004+d],.008)
  begin('Rear license bracket',[1.133,-.084,0])
  const frame=(z,h,d=0)=>[2.456+.232*h+d,.392+h,z]
  const border=[[-.166,-.072],[-.155,-.083],[.155,-.083],[.166,-.072],
    [.166,.072],[.155,.083],[-.155,.083],[-.166,.072]]
  panel(trim,border,(u,v,d)=>frame(u,v,d-.022),.021)
  panel(graphite,border,frame,.002)
  panel(black,border.map(([u,v])=>[u*.922,v*.917]),(u,v,d)=>frame(u,v,d+.002),.002)
  for(const z of [-.0889,.0889]){
    for(const y of [-.0572,.0572])rod(bright,frame(z,y,.004),frame(z,y,.008),.0041,10)
    rod(silver,face(z-.019,.496,.004),face(z+.019,.496,.004),.0042,7)
  }
}
