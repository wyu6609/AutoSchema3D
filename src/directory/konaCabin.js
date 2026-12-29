import {curve,material,mix,seq} from '../cars/bodyKit.js'

const sides=[-1,1]
const list=(a,b,n)=>seq(n,t=>mix(a,b,t))
const soft=x=>Math.sign(x)*Math.abs(x)**.487
const bell=(x,w)=>Math.exp(-((x/w)**2))

export function konaCabin(c){
  const {short,begin,skin,box,bead,rod,seal,black,silver,cloth,trim,side,belt}=c
  const carpet=material('SX2 carpet',0x2c3035,.021,.838)
  const weave=material('SE woven insert',0x484b50,.021,.844)
  const pipe=material('Seat stitching',0x646870,.047,.687)
  const beltWeb=material('Belt webbing',0x1e2226,.035,.769)
  const red=material('Seat belt release',0xa91327,.101,.441)
  const n=short?23:33
  begin('Cabin carpet and tunnel',[.068,.341,0],'cab')
  for(const s of sides){
    skin(carpet,[[-.742,.405,.731],[-.38,.405,.744],[.289,.405,.751],
      [.419,.405,.728],[.475,.435,.708],[.797,.452,.669],[.934,.529,.584],[1.021,.652,.548]]
      .map(([x,y,w])=>{
        const h=Math.max(y,.449-.018*curve(.291,.444,x))
        return [[x,h,0],[x,h,.115*s],[x,h-.004,.135*s],[x,y,.168*s],
          [x,y,(w-.023)*s],[x,y+.057,w*s]]
      }))
    for(const [x0,x1] of [[-.704,-.205],[.283,.423]]){
      box(trim,(x0+x1)/2,.409,s*.413,x1-x0,.006,.426,.003)
      for(let i=1;i<9;i++){
        const x=mix(x0,x1,i/10)
        rod(seal,[x,.412,s*.237],[x,.412,s*.594],.002,7)
      }
    }
  }
  // A separate, removable board sits on the molded wheelhouse ledges.
  begin('Dual-level load floor and handle',[.796,.435,0],'cab')
  const bay=[[1.021,.552],[1.216,.553],[1.449,.559],[1.642,.578],[1.807,.648],[1.934,.605]]
  skin(carpet,bay.map(([x,w])=>[[x,.647,-w],[x,.661,-w],[x,.661,w],[x,.647,w],[x,.647,-w]]))
  for(const s of sides){
    bead(seal,bay.map(([x,w])=>[x,.663,s*(w-.018)]),.004)
    bead(trim,[[1.887,.667,.535*s],[1.915,.667,.491*s],[1.915,.667,0]],.012)
  }
  box(black,1.817,.663,0,.084,.01,.165,.005)
  box(trim,1.803,.672,0,.032,.015,.124,.007)
  for(const s of sides){
    const tag=s>0?'Left':'Right'
    begin(tag+' cargo side trim',[.732,.576,s*.719],'cab')
    skin(trim,bay.map(([x,w])=>{
      const edge=x>1.74?.693:.717
      return [[x,.609,w*s],[x,.686,w*s],[x,.779,(w+.019)*s],[x,.83,(w+.083)*s],
        [x,.92,s*edge],[x,1.131,s*edge],[x,1.138,s*(edge+.036)]]
    }))
    bead(silver,[[1.761,.694,.581*s],[1.761,.72,.574*s],[1.812,.72,.574*s],[1.812,.694,.581*s]],.004)
    box(black,1.609,.892,.662*s,.084,.042,.022,.01)
  }
  // Cushion and backrest use different bolster profiles. Center cloth
  // strips roll over the leading edge and taper at the shoulder.
  function cushion(x,y,z,w,depth,h,rake,front){
    const seat=rake===0
    const p=(u,t,d=0)=>{
      const v=2*t-1,a=Math.abs(u)
      const cheek=bell(a-.818,.179)*(front?.063:.04)*(.767+.233*Math.cos(v*Math.PI))
      const rise=cheek+.015*Math.sin(t*Math.PI)-.024*v**8-.027*a**12+d
      const g=z+w*.5*u*(1-.082*v**6-(seat?0:.148*t**3))
      return seat?[x+depth*v*.5,y+rise-.028*t,g]:[x+rake*t-rise,y+t*h,g]
    }
    const layers=seq(n,t=>t),cross=list(-1,1,n)
    for(const [a,b,m] of [[-1,-.638,cloth],[-.638,.638,weave],[.638,1,cloth]]){
      skin(m,layers.map(t=>list(a,b,16).map(u=>p(u,t))))
    }
    for(const s of sides){
      bead(pipe,layers.map(t=>p(s*.641,t,.001)),.0015)
      for(const t of seat?[.219,.758]:[.179,.549,.771])
        bead(cloth,seq(13,v=>p(v*s*.634,t+(seat?.031:-.066)*v,.001)),.0021)
    }
    const loop=[...cross.map(u=>p(u,0)),...layers.slice(1).map(t=>p(1,t)),
      ...cross.slice().reverse().slice(1).map(u=>p(u,1)),...layers.slice(0,-1).reverse().map(t=>p(-1,t))]
    const back=(f,k)=>loop.map(([a,b,g])=>seat?[x+(a-x)*k,y-h*f,z+(g-z)*k]:
      [x+rake*(b-y)/h+depth*f,y+h/2+(b-y-h/2)*k,z+(g-z)*k])
    skin(cloth,[loop,back(.531,.992),back(.916,.946),back(1,.816),back(1,0)])
  }
  const restraint=(x,y,z,w,h)=>{
    for(const s of sides)rod(silver,[x-.006,y-.071,z+.065*s],[x,y+.037,z+.065*s],.006)
    const ring=(t,k)=>seq(n,v=>[x-.024*t+k*.059*soft(Math.cos(v*2*Math.PI)),y+h*t,
      z+w*.5*k*soft(Math.sin(v*2*Math.PI))])
    skin(cloth,[[0,0],[.044,.778],[.193,1],[.689,.973],[.944,.83],[1,0]].map(a=>ring(...a)))
    bead(pipe,ring(.21,1.004),.0016)
  }
  const buckle=(x,y,z)=>{
    box(black,x,y,z,.052,.058,.028,.008)
    box(red,x-.008,y+.031,z,.029,.007,.021,.003)
  }
  for(const s of sides){
    const z=s*.373
    begin('Row 1 seat '+(s>0?1:2),[-.169,.773,s*.773],'cab')
    for(const a of sides){
      box(black,.074,.422,z+.176*a,.437,.022,.029,.004)
      box(trim,.067,.487,z+.176*a,.39,.119,.042,.013)
    }
    cushion(.076,.648,z,.489,.482,.119,0,true)
    cushion(.266,.634,z,.482,.099,.542,.15,true)
    restraint(.432,1.194,z,.218,.184)
    buckle(.19,.627,z-s*.234)
    rod(silver,[-.14,.485,z-.14],[-.14,.485,z+.14],.008)
    box(trim,.054,.569,z+s*.239,.151,.047,.032,.014)
    box(black,.201,.585,z+s*.236,.058,.047,.03,.014)
  }
  for(const s of [1,0,-1]){
    const z=.421*s
    begin('Row 2 seat '+(2-s),[.52,s?.739:.897,s*.676],'cab')
    cushion(.784,.682,z,s?.421:.399,.444,.124,0,false)
    if(s)cushion(.943,.658,z,.437,.078,.521,.178,false)
    restraint(1.141,s?1.17:1.153,z,s?.225:.188,s?.157:.101)
    buckle(.917,.661,z+(s?-.192*s:.146))
    if(s)skin(beltWeb,[[1.236,1.154,.591],[1.098,1.046,.593],[.933,.713,.567],[.878,.653,.554]]
      .map(([x,y,k])=>[[x,y,k*s],[x,y,(k+.043)*s]]))
  }
  for(const s of sides){
    begin(s>0?'Left 60 percent rear seatback':'Right 40 percent rear seatback',[.578,.631,.647*s],'cab')
    const z0=-.126,z1=.638*s
    skin(carpet,[[1.018,.655],[1.142,.958],[1.199,1.136],[1.195,1.173],[1.123,1.186]]
      .map(([x,y])=>[[x,y,z0],[x,y,z1]]))
    rod(black,[1.016,.657,s*.455],[1.016,.657,s*.547],.026)
    for(const z of (s>0?[.441,0]:[-.441])){
      box(trim,1.144,.932,z,.032,.058,.044,.009)
      rod(silver,[1.162,.929,z-.017],[1.162,.929,z+.017],.005)
    }
  }
  begin('Rear center seat and folding armrest',[.55,.861,0],'cab')
  cushion(.964,.658,0,.398,.068,.516,.158,false)
  const lid=(z,t)=>[.91+.115*t,.702+.366*t,z]
  skin(cloth,seq(24,t=>[lid(-.131,t),lid(.131,t)]))
  for(const s of sides)bead(seal,[lid(.13*s,0),lid(.13*s,1),lid(0,1)],.003)
  for(const s of sides)for(const front of [true,false]){
    const a=front?-.821:.239,b=front?.193:.892
    begin((s>0?'Left':'Right')+(front?' front':' rear')+' door card',[front?-.235:.323,.246,s*1.05],'cab')
    const pos=(x,t,d=0)=>{
      const y=mix(.387,belt(x)-.011,t)
      const w=Math.abs(side(s,x,y)[2])
      return [x,y,s*Math.min(w-.039-d,.754-.032*bell(t-.417,.093)-d)]
    }
    const stations=list(a,b,n)
    skin(trim,stations.map(x=>seq(25,t=>pos(x,t))))
    const stripe=stations.map(x=>list(.457,.747,12).map(t=>pos(x,t,.01)))
    skin(weave,stripe)
    bead(black,stripe.map(row=>row.at(-1)),.009)
    box(black,a+.181,.855,.719*s,.183,.055,.053,.022)
    rod(silver,[a+.123,.861,.686*s],[a+.231,.854,.686*s],.011)
    box(trim,a+.336,.689,.703*s,.423,.064,.088,.024)
    box(black,a+.209,.723,.701*s,.104,.011,.05,.004)
    for(let i=0;i<(front&&s>0?4:1);i++)box(pipe,a+.185+i*.019,.731,.701*s,.011,.005,.017,.002)
  }
}
