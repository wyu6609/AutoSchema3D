import {curve,material,mix,seq} from '../cars/bodyKit.js'

const sides=[-1,1],label=s=>s>0?'Left':'Right'
const list=(a,b,n)=>seq(n,t=>mix(a,b,t))
const soft=v=>Math.sign(v)*Math.abs(v)**.53
const bell=(x,w)=>Math.exp(-((x/w)**2))

export function elantraCabin(c){
  const {begin,skin,bead,box,rod,black,trim,silver,short,seal,side,cloth,belt}=c
  const felt=material('Needle felt',0x282b30,.025,.844)
  const inset=material('SE woven panels',0xb6b9bb,.021,.845)
  const piped=material('Gray piping',0x6b7075,.052,.727)
  const webbing=material('Seat belt',0x313539,.046,.734)
  const red=material('Buckle release',0xb32024,.115,.429)
  const n=short?24:36
  begin('Cabin carpet and tunnel',[.113,.368,0],'cab')
  const levels=[[-.82,.296,.731],[-.608,.296,.754],[.342,.296,.748],[.424,.311,.734],
    [.46,.393,.718],[.864,.407,.647],[.959,.454,.598],[1.065,.502,.553]]
  for(const s of sides){
    skin(felt,levels.map(([x,y,w])=>{
      const h=Math.max(y,.327+.035*curve(.339,.104,x))
      return [[x,h,0],[x,h,.131*s],[x,h-.004,.151*s],[x,y,.178*s],
        [x,y,(w-.022)*s],[x,y+.048,w*s]]
    }))
    for(const x of [-.751,.15]){
      const len=x<0?.294:.225
      box(trim,x+len/2,.299,.426*s,len,.006,.431,.003)
      for(let j=0;j<8;j++)rod(seal,[x+.026+j*.024,.302,.248*s],[x+.026+j*.024,.302,.604*s],.002,6)
    }
  }
  begin('Trunk floor and spare access',[.807,.569,0],'cab')
  const well=[[1.064,.552],[1.294,.553],[1.541,.55],[1.767,.61],[1.919,.716],[2.145,.689],[2.268,.572]]
  skin(felt,well.map(([x,w])=>[[x,.502,-w],[x,.502,0],[x,.502,w]]))
  for(const s of sides){
    bead(seal,[[1.354,.504,.471*s],[2.19,.504,.471*s],[2.19,.504,0]],.0025)
    skin(felt,well.map(([x,w])=>[[x,.501,w*s],[Math.min(x,2.206),.782,w*s],
      [Math.min(x,2.182),.858,(w+.021)*s],[Math.min(x,2.159),.964,(w-.063)*s]]))
  }
  box(black,2.138,.505,0,.055,.007,.128,.003)
  rod(piped,[2.137,.509,-.043],[2.137,.509,.043],.006)
  begin('Parcel shelf and speaker grilles',[.711,.766,0],'cab')
  skin(trim,[[1.111,1.013,.636],[1.316,1.026,.699],[1.719,1.026,.732],[1.812,1.059,.757]]
    .map(([x,y,w])=>list(-1,1,46).map(u=>[x,y-.029*u*u,w*u])))
  for(const s of sides){
    const circle=r=>seq(46,t=>{
      const z=s*(.409+.104*r*Math.sin(t*2*Math.PI))
      return [1.461+.088*r*Math.cos(t*2*Math.PI),1.03-.029*(z/.711)**2,z]
    })
    skin(black,[circle(0),circle(1)])
    for(const r of [.29,.54,.781,.996])bead(trim,circle(r),.0018)
  }
  // Cloth cushions: rolled edges, thin welts and split diagonal inset seams.
  function pad(x,y,z,w,h,d,lean,front){
    const seat=lean===0,half=w/2
    const at=(u,v,k=0)=>{
      const u0=Math.abs(u),long=2*v-1
      const bolster=bell(u0-.794,.174)*(.71+.29*Math.sin(v*Math.PI))
      const rise=(front?.059:.037)*bolster+.012*Math.sin(Math.PI*v)-.023*long**6-.028*u0**12+k
      const edge=z+half*u*(1-.092*long**6-(seat?0:.106*v*v))
      return seat?[x+long*d/2,y+rise-.014*v,edge]:
        [x+lean*v-rise,y+h*v,edge]
    }
    const layers=seq(n,t=>t),grid=list(-1,1,n)
    for(const [a,b,mat] of [[-1,-.576,cloth],[-.576,.576,inset],[.576,1,cloth]]){
      skin(mat,layers.map(v=>list(a,b,14).map(u=>at(u,v))))
    }
    for(const s of sides){
      bead(piped,layers.map(v=>at(s*.579,v,.0012)),.0016)
      bead(inset,layers.map(v=>at(s*.636,v,.0014)),.001)
      for(const v of (seat?[.238,.668]:[.287,.64,.673])){
        bead(piped,seq(15,t=>at(.561*s*t,v+.063*t,.001)),.0016)
      }
    }
    const edge=[...grid.map(u=>at(u,0)),...layers.slice(1).map(t=>at(1,t)),
      ...grid.slice().reverse().slice(1).map(u=>at(u,1)),...layers.slice(0,-1).reverse().map(t=>at(-1,t))]
    const rim=(f,q)=>edge.map(([a,b,g])=>seat?
      [x+(a-x)*q,y-h*f,z+(g-z)*q]:
      [x+lean*(b-y)/h+d*f,y+h/2+(b-y-h/2)*q,z+(g-z)*q])
    skin(cloth,[edge,rim(.62,.986),rim(.925,.917),rim(1,.81),rim(1,0)])
  }
  function restraint(x,y,z,w,h,front){
    if(front)for(const s of sides)rod(silver,[x-.003,y-.06,z+s*.061],[x,y+.032,z+s*.061],.006)
    const ring=(k,r)=>seq(n,t=>[x-.027*k+.059*r*soft(Math.cos(2*Math.PI*t)),y+h*k,
      z+w*.5*r*soft(Math.sin(2*Math.PI*t))])
    skin(cloth,[[0,0],[.033,.741],[.172,.983],[.526,1],[.886,.903],[.995,.601],[1,0]].map(a=>ring(...a)))
    bead(piped,ring(.174,.989),.0015)
  }
  function buckle(x,y,z){
    box(black,x,y,z,.047,.061,.026,.008)
    box(red,x-.006,y+.033,z,.025,.007,.021,.003)
  }
  for(const s of sides){
    const z=s*.386
    begin('Row 1 seat '+(s>0?1:2),[-.197,.717,s*.683],'cab')
    for(const a of sides){
      box(black,-.152,.312,z+.169*a,.429,.023,.034,.005)
      box(trim,-.14,.369,z+.169*a,.339,.107,.04,.018)
    }
    pad(-.167,.496,z,.477,.113,.478,0,true)
    pad(.016,.48,z,.474,.534,.102,.154,true)
    restraint(.195,1.025,z,.226,.183,true)
    buckle(-.008,.498,z-s*.236)
    box(trim,-.119,.428,z+s*.235,.138,.033,.037,.014)
    rod(silver,[-.386,.363,z-.133],[-.386,.363,z+.133],.009)
  }
  begin('Full-width rear seatback frame and folding hinges',[.478,.648,0],'cab')
  skin(felt,[[.893,.531,.575],[1.055,.844,.604],[1.149,1.002,.589]]
    .map(([x,y,w])=>[[x,y,-w],[x,y,w]]))
  for(const s of sides)rod(black,[.904,.526,.452*s],[.904,.526,.551*s],.024)
  for(const s of [1,0,-1]){
    const z=s*.411,w=s?.439:.383
    begin('Row 2 seat '+(2-s),[.499,s?.762:.921,s*.699],'cab')
    pad(.663,.546,z,w,.117,.434,0,false)
    pad(.819,.539,z,w,.472,.088,.239,false)
    restraint(1.059,.988,z,s?.209:.167,s?.136:.083,false)
    buckle(.796,.55,z+(s?-.194*s:.157))
    if(s){
      skin(webbing,[[1.179,1.031,.571],[.991,.936,.576],[.854,.657,.564],[.802,.541,.558]]
        .map(([x,y,v])=>[[x,y,s*v],[x,y,s*(v+.038)]]))
    }
  }
  for(const s of sides)for(const front of [true,false]){
    const x0=front?-.793:.236,x1=front?.164:.898
    begin(label(s)+(front?' front':' rear')+' door card',[front?-.222:.344,.226,s*1.061],'cab')
    const trimAt=(x,t,d=0)=>{
      const y=mix(.306,belt(x)-.014,t)
      const w=Math.abs(side(s,x,y)[2])
      return [x,y,s*Math.min(w-.038-d,.763-.034*bell(t-.438,.098)-d)]
    }
    const stations=list(x0,x1,n)
    skin(trim,stations.map(x=>seq(36,t=>trimAt(x,t))))
    const insert=list(x0+.039,x1-.04,n).map(x=>list(.487,.768,16).map(t=>trimAt(x,t,.012)))
    skin(cloth,insert)
    bead(silver,insert.map(row=>row.at(-1)),.0041)
    box(black,x0+.212,.705,.718*s,.142,.056,.047,.021)
    rod(silver,[x0+.173,.699,.695*s],[x0+.26,.714,.695*s],.009)
    box(trim,x0+.366,.56,.703*s,.427,.059,.086,.029)
    box(black,x0+.243,.591,.703*s,.094,.011,.044,.004)
    for(let k=0;k<(front&&s>0?4:1);k++)box(piped,x0+.212+k*.019,.598,.703*s,.012,.005,.019)
  }
}
