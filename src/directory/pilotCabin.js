import {material,mix,seq,curve} from '../cars/bodyKit.js'

const both=[-1,1],tag=s=>s>0?'Left':'Right'
const run=(a,b,n)=>seq(n,t=>mix(a,b,t))
const bell=(x,w)=>Math.exp(-((x/w)**2))
const round=x=>Math.sign(x)*Math.abs(x)**.51

export function pilotCabin(c){
  const {begin,skin,bead,box,rod,trim,cloth,black,seal,silver,short,side,belt}=c
  const carpet=material('Pilot floor carpet',0x27292e,.016,.89)
  const woven=material('LX seat insert',0xa8abae,.018,.828)
  const welt=material('Gray welt',0x73777a,.036,.735)
  const red=material('Buckle button',0xad1321,.15,.391)
  const webbing=material('Seat belt webbing',0x34383b,.041,.858)
  const count=short?24:36
  begin('Three-row carpet and footwells',[.098,.443,0],'cab')
  const levels=[[-.8,.49,.743],[-.635,.49,.82],[.452,.49,.816],[.51,.554,.798],
    [.995,.554,.702],[1.024,.545,.631],[1.199,.545,.591],[1.225,.588,.567],
    [1.527,.616,.552],[1.775,.624,.568],[1.899,.669,.627]]
  skin(carpet,levels.map(([x,y,w])=>[ [x,y+.047,-w],[x,y,-w+.025],[x,y,0],[x,y,w-.025],[x,y+.047,w] ]))
  for(const s of both){
    skin(carpet,lineOfHump(s))
    for(const x of [-.742,.191]){
      box(trim,x+.122,.493,.436*s,.286,.005,.504)
      for(let j=0;j<9;j++)rod(seal,[x+j*.027,.497,.229*s],[x+j*.027,.497,.639*s],.002)
    }
  }
  function lineOfHump(s){
    return run(-.795,.506,28).map(x=>{
      const h=.057+.074*curve(.24,.028,x)
      return [[x,.49,.143*s],[x,.493+h,.114*s],[x,.497+h,0]]
    })
  }

  begin('Cargo deck and underfloor hoist access',[.874,.576,0],'cab')
  const floor=[[1.753,.569],[1.894,.627],[2.02,.696],[2.354,.711],[2.428,.641]]
  skin(carpet,floor.map(([x,w])=>[[x,.694,-w],[x,.694,0],[x,.694,w]]))
  box(trim,2.067,.695,0,.126,.007,.1,.003)
  box(black,2.089,.701,0,.038,.009,.06,.004)
  for(const s of both){
    bead(seal,[[1.798,.696,s*.541],[2.302,.696,s*.541],[2.302,.696,0]],.003)
    rod(silver,[2.334,.705,.457*s],[2.334,.705,.501*s],.006)
  }
  for(const s of both){
    begin(tag(s)+' rear quarter lining',[.811,.451,.887*s],'cab')
    const wall=[[1.131,.572],[1.262,.537],[1.633,.533],[1.823,.557],[2.028,.679],[2.33,.698],[2.394,.631]]
    skin(trim,wall.map(([x,z])=>{
      const bottom=x<1.237?.542:x<1.88?.598:.692
      const outer=x>2?.796:.837
      return [[x,bottom,z*s],[x,.851,z*s],[x,.886,(z+.044)*s],
        [x,.886,outer*s],[x,1.109,outer*s],[x,1.185,(outer-.018)*s]]
    }))
    for(const x of [1.348,1.509]){
      const ring=r=>seq(32,t=>[x+Math.cos(t*2*Math.PI)*r,.891,s*(.645+Math.sin(t*2*Math.PI)*r)])
      skin(black,[ring(0),ring(.046)])
      bead(welt,ring(.046),.004)
    }
    for(let j=0;j<7;j++)box(seal,1.671,.931+j*.012,s*.83,.137,.006,.015)
    for(const fore of [true,false]){
      begin(tag(s)+(fore?' front':' rear')+' door card',[fore?-.305:.41,.243,1.059*s],'cab')
      const x0=fore?-.797:.192,x1=fore?.131:1.126
      const surface=(x,t,d=0)=>{
        if(!fore)x-=.093*curve(.81,1.126,x)*curve(.407,.14,t)
        const y=mix(.495,belt(x)-.024,t)
        const w=Math.abs(side(s,x,y)[2])
        return [x,y,s*(w-.069-.031*bell(t-.41,.095)-d)]
      }
      const params=run(x0,x1,count)
      skin(trim,params.map(x=>seq(29,t=>surface(x,t))))
      const pad=run(x0+.056,x1-.049,count).map(x=>run(.439,.769,18).map(t=>surface(x,t,.018)))
      skin(cloth,pad)
      bead(silver,pad.map(a=>a.at(-1)),.004)
      box(black,x0+.289,.966,.807*s,.165,.047,.043,.019)
      rod(silver,[x0+.232,.958,.781*s],[x0+.331,.975,.781*s],.009)
      box(trim,x0+.472,.801,.801*s,.485,.059,.091,.024)
      box(black,x0+.313,.832,.801*s,.091,.009,.046,.004)
      for(let j=0;j<(fore&&s>0?4:1);j++)box(welt,x0+.281+j*.018,.839,.8*s,.013,.005,.02)
    }
  }
  // Sculpted cushions and backrests. Each row has its own bolster envelope.
  function pad(x,y,z,w,h,d,recline,bolster,back){
    const at=(u,v,bias=0)=>{
      const rim=bell(Math.abs(u)-.757,.173)
      const edge=curve(.806,1,Math.abs(u))
      const lobe=bolster*rim*(.54+.46*Math.sin(Math.PI*v))
      const profile=(back?.013:.019)*Math.sin(Math.PI*v)+lobe
        -.018*edge-.024*(2*v-1)**6+bias
      const lat=z+u*w*.5*(1-.087*(2*v-1)**6-(back?.097*v*v:0))
      if(back)return [x+recline*v-profile,y+h*v,lat]
      return [x+d*(v-.5),y+profile-.019*v,lat]
    }
    const ts=seq(count,t=>t)
    for(const [a,b,mat] of [[-1,-.54,cloth],[-.54,.54,woven],[.54,1,cloth]]){
      skin(mat,ts.map(v=>run(a,b,16).map(u=>at(u,v))))
    }
    for(const s of both){
      bead(welt,ts.map(v=>at(s*.541,v,.0012)),.0019)
      bead(woven,ts.map(v=>at(s*.584,v,.0013)),.0011)
    }
    for(const v of (back?[.205,.622,.65]:[.238,.644])){
      bead(welt,line(v),.0016)
    }
    function line(v){return run(-.533,.533,18).map(u=>at(u,v,.0008))}
    const sides=run(-1,1,count)
    const loop=[...sides.map(u=>at(u,0)),...ts.slice(1).map(v=>at(1,v)),
      ...sides.slice().reverse().slice(1).map(u=>at(u,1)),...ts.slice(0,-1).reverse().map(v=>at(-1,v))]
    const lip=(f,b)=>loop.map(([a,k,r])=>back?
      [x+(k-y)/h*recline+d*f,y+h*.5+(k-y-h*.5)*b,z+(r-z)*b]:
      [x+(a-x)*b,y-h*f,z+(r-z)*b])
    skin(cloth,[loop,lip(.49,.99),lip(.865,.926),lip(1,.84),lip(1,0)])
  }
  function restraint(x,y,z,w,h){
    for(const dir of both)rod(silver,[x-.013,y-.059,z+dir*w*.236],[x,y+.063,z+dir*w*.236],.007)
    const loop=(v,r)=>seq(count,t=>{
      const a=t*Math.PI*2
      return [x-.017*v+.062*r*round(Math.cos(a)),y+v*h,z+w*.5*r*round(Math.sin(a))]
    })
    skin(cloth,[[0,0],[.041,.802],[.14,.967],[.354,1],[.826,.964],[.978,.735],[1,0]].map(q=>loop(...q)))
    bead(welt,loop(.169,.982),.0018)
  }
  function latch(x,y,z){
    box(black,x,y,z,.044,.077,.031,.008)
    box(red,x-.005,y+.039,z,.028,.006,.024,.002)
  }
  for(const s of both){
    const z=s*.412
    begin('Row 1 seat · '+tag(s)+' manual front seat',[-.137,.812,s*.659],'cab')
    for(const a of both){
      box(black,-.145,.519,z+a*.177,.454,.035,.036,.007)
      box(trim,-.147,.575,z+a*.171,.394,.095,.049,.023)
    }
    rod(silver,[-.372,.555,z-.129],[-.372,.555,z+.129],.008)
    pad(-.17,.702,z,.507,.108,.497,0,.053,false)
    pad(.011,.686,z,.506,.628,.111,.117,.064,true)
    restraint(.137,1.313,z,.24,.186)
    latch(-.006,.715,z-s*.265)
    box(trim,-.232,.605,z+s*.244,.121,.035,.047,.016)
    if(s>0)box(black,-.072,.604,z+.247,.071,.028,.048,.011)
  }
  for(const s of [-1,0,1]){
    const outer=s!==0,z=s*.445,w=outer?.488:.394
    begin('Row 2 seat · '+(outer?tag(s)+' one-touch':'Fixed center'),[.37,outer?.921:1.077,s*.694],'cab')
    box(trim,.782,.611,z,.368,.097,w-.042,.022)
    pad(.739,.758,z,w,.107,.461,0,outer?.038:.016,false)
    pad(.897,.742,z,w,.589,.098,.116,outer?.047:.012,true)
    restraint(1.016,1.339,z,outer?.222:.193,outer?.164:.11)
    latch(.861,.776,z+(outer?-s*.208:.164))
    if(outer)box(black,.988,1.277,z+.186*s,.047,.063,.038,.009)
  }
  begin('Third-row shared seat cushion',[.695,.704,0],'cab')
  pad(1.52,.787,0,1.048,.111,.421,0,.035,false)
  for(const z of [-.157,.157])latch(1.644,.79,z)
  for(const s of both){
    const wide=s>0,w=wide?.611:.431,z=wide?.214:-.31
    begin((wide?'Left 60':'Right 40')+' percent third-row seat back',[.839,.894,s*.536],'cab')
    pad(1.68,.775,z,w,.51,.086,.101,.022,true)
    for(const a of (wide?[0,.35]:[-.35])){
      box(black,1.81,1.024,a,.018,.063,.056,.008)
      rod(silver,[1.824,1.04,a-.019],[1.824,1.04,a+.019],.005)
    }
    const strap=[[1.854,1.219],[1.853,1.191],[1.836,1.112],[1.827,1.085]]
    skin(webbing,strap.map(([x,y])=>[[x,y,z-.017],[x,y,z+.017]]))
  }
  for(const s of [-1,0,1]){
    begin('Row 3 seat · '+(s?tag(s):'Center')+' head restraint',[.884,1.046,s*.495],'cab')
    restraint(1.788,1.293,.35*s,s?.202:.167,s?.166:.087)
  }
  begin('Roof mounted center shoulder belt',[.895,1.017,-.322],'cab')
  skin(webbing,[[1.994,1.624,-.58],[1.968,1.59,-.555],[1.858,1.3,-.154],[1.763,1.131,-.133]]
    .map(([x,y,z])=>[[x-.018,y,z],[x+.018,y,z+.013]]))
}
