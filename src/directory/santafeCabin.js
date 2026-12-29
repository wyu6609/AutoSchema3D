import {material,seq,mix,curve} from '../cars/bodyKit.js'

const sides=[1,-1],name=s=>s>0?'Left':'Right'
const run=(a,b,n)=>seq(n,t=>mix(a,b,t))
const bell=(x,w)=>Math.exp(-((x/w)**2))
const soft=x=>Math.sign(x)*Math.abs(x)**.54

function deck({cab,skin,rod,box,bead,black,trim,silver,seal,carpet}){
  cab('Carpet and footwells',[.055,.255,0])
  // Keep the spring towers clear of the low third-row footwell.
  const profile=[[-.813,.422,.77],[-.501,.422,.787],[.348,.422,.781],[.426,.455,.785],
    [.772,.491,.718],[.919,.556,.664],[1.123,.562,.552],[1.232,.602,.531],
    [1.427,.63,.532],[1.721,.653,.557],[1.812,.723,.563]]
  skin(carpet,profile.map(([x,y,w])=>[-1,-.85,-.36,-.191,-.14,0,.14,.191,.36,.85,1].map(u=>{
    const rise=.029*curve(.191,.139,Math.abs(u))*curve(.449,.297,x)
    return [x,y+rise+.017*curve(.85,1,Math.abs(u)),w*u]
  })))
  for(const s of sides)for(const x of [-.67,.254]){
    box(trim,x,.426,.421*s,.186,.008,.471)
    for(let k=-4;k<=4;k++)rod(seal,[x+.019*k,.431,.239*s],[x+.019*k,.431,.597*s],.0022)
  }
  cab('Cargo well and jack tray',[.771,.29,0])
  const tray=[[1.818,.551],[1.937,.603],[2.166,.622],[2.311,.63]]
  skin(trim,tray.map(([x,w])=>[[x,.723,-w],[x,.625,.032-w],[x,.622,0],[x,.625,w-.032],[x,.723,w]]))
  for(const x of [1.82,2.309])box(trim,x,.679,0,.016,.099,1.097,.006)
  for(const z of [-.321,.321])box(trim,2.064,.675,z,.466,.102,.013,.005)
  cab('Scissor jack and lug wrench',[.848,.47,.252])
  for(const y of [.636,.714]){
    box(black,2.064,y,.129,.123,.011,.063)
    for(const s of sides)rod(trim,[2.064+.033*s,y,.129],[2.064+.145*s,.675,.129],.012)
  }
  rod(silver,[1.889,.675,.129],[2.214,.675,.129],.007)
  bead(silver,[[1.896,.648,-.191],[2.196,.648,-.191],[2.202,.648,-.102]],.01)
  cab('Cargo floor and recessed pull',[.909,.612,0])
  skin(carpet,[[1.751,.539],[1.881,.563],[1.969,.677],[2.222,.681],[2.33,.644]].map(([x,w])=>
    [[x,.719,-w],[x,.734,-w],[x,.734,0],[x,.734,w],[x,.719,w]]))
  box(trim,2.175,.736,0,.062,.006,.139,.003)
  box(black,2.179,.74,0,.038,.006,.108,.003)
  for(const s of sides)bead(seal,[[1.854,.736,.513*s],[2.254,.736,.513*s],[2.256,.736,0]],.0026)
  cab('Liftgate threshold and striker',[1.054,.46,0])
  skin(trim,run(-1,1,66).map(t=>{
    const x=2.345-.071*t**6,z=t*.712
    return [[x-.032,.706,z],[x-.032,.743,z],[x+.051,.75,z],[x+.057,.721,z],[x+.047,.686,z]]
  }))
  for(const s of sides)for(let j=0;j<27;j++){
    const t=.101+.03*j,x=2.345-.071*t**6
    rod(black,[x-.022,.747,t*.712*s],[x+.039,.753,t*.712*s],.0033)
  }
  box(black,2.353,.754,0,.072,.013,.099,.006)
  bead(silver,[[2.357,.758,-.023],[2.357,.791,-.023],[2.357,.791,.023],[2.357,.758,.023]],.0056)
}

function furnishings(c,s){
  const {cab,skin,black,box,trim,bead,seal,rod,cloth,silver,belt,width}=c
  cab(name(s)+' rear quarter lining and cupholder',[.868,.435,.901*s])
  const inner=[[1.094,.566,.569],[1.187,.553,.73],[1.406,.551,.734],
    [1.694,.556,.713],[1.828,.564,.725],[1.998,.696,.73],[2.252,.699,.73],[2.326,.677,.734]]
  skin(trim,inner.map(([x,z,y])=>{
    const edge=x>1.871?.781:.795
    return [[x,y,s*z],[x,.878,s*z],[x,.931,s*(z+.032)],[x,.932,s*edge],
      [x,1.092,s*edge],[x,1.204,s*(edge-.009)]]
  }))
  const ring=(r,h)=>seq(34,t=>[1.483+r*Math.cos(t*2*Math.PI),h,s*(.647+r*Math.sin(t*2*Math.PI))])
  skin(black,[ring(.001,.934),ring(.043,.934),ring(.046,.938)])
  bead(seal,ring(.046,.938),.004)
  box(black,1.672,.933,.657*s,.192,.013,.089,.006)
  for(let i=0;i<12;i++)box(seal,1.936,1.021+i*.011,.778*s,.172,.004,.009)
  for(const fore of [true,false]){
    cab(name(s)+(fore?' front':' rear')+' door card',[fore?-.36:.332,.317,s*1.068])
    const a=fore?-.815:.177,b=fore?.084:1.203
    const at=(x,t,d=0)=>{
      if(!fore)x-=.361*curve(.723,b,x)*curve(.681,.167,t)
      const y=mix(fore?.438:.483,belt(x)-.019,t)
      return [x,y,s*(width(x,y)-.071-.018*bell(t-.413,.116)-d)]
    }
    skin(trim,run(a,b,44).map(x=>seq(36,t=>at(x,t))))
    const edge=run(a+.04,b-.047,42).map(x=>at(x,.76,.011))
    bead(black,edge,.011)
    bead(silver,edge.map(([x,y,z])=>[x,y+.004,z-.004*s]),.005)
    skin(cloth,seq(19,t=>run(a+(fore?.041:.321)-.126*(fore?0:t),b-.056,31)
      .map(x=>at(x,.423+.327*t,.013))))
    const arm=run(a+.092,b-.103,31).map(x=>
      [at(x,.469,.02),at(x,.457,.104),at(x,.404,.106),at(x,.351,.013)])
    skin(cloth,arm)
    bead(seal,arm.map(r=>r[2]),.0036)
    bead(silver,[at(a+.063,.704,.021),at(a+.107,.682,.043),at(a+.207,.682,.04)],.012)
    box(black,...at(a+.231,.467,.061),.068,.016,.053,.008)
    const cone=at(a+.125,.204,.009)
    rod(black,cone,at(a+.125,.204,.018),.075,30)
    for(let i=-4;i<5;i++)box(trim,cone[0],cone[1]+i*.014,cone[2]-.012*s,.085,.005,.007)
    skin(black,run(a+.29,b-.096,26).map(x=>[at(x,.201,.012),at(x,.201,.065),at(x,.112,.073),at(x,.051,.012)]))
  }
}

function seating(c){
  const {cab,skin,bead,box,rod,black,trim,seal,cloth,silver,carpet,short}=c
  const weave=material('Ivory center insert',0xd6d3cc,.028,.863)
  const stitch=material('Seat seam',0x96938c,.04,.716)
  const web=material('Belt webbing',0x292c33,.068,.876)
  const red=material('Buckle release',0xc8121d,.153,.481)
  const n=short?25:37
  // Separate cushion centers and independent hinges. On row two the
  // short middle restraint and folding armrest ride on the left frame.
  const rows=[
    {x:-.118,y:.675,depth:.244,rake:.128,rail:.435,top:1.449,seats:[[.391,.227],[-.391,.227]]},
    {x:.713,y:.728,depth:.246,rake:.107,rail:.509,top:1.466,span:.683,seats:[[.44,.241],[0,.193],[-.44,.241]]},
    {x:1.461,y:.812,depth:.204,rake:.074,rail:.663,top:1.415,span:.528,seats:[[.265,.258],[-.265,.258]]}
  ]
  for(const [i,r] of rows.entries()){
    const {x,y,depth,rake,rail,top,span}=r
    const fore=i===0,third=i===2
    const shift=[-.173,.263,.679][i],head=top-(third?.169:.194)
    const spine=t=>x+.711*depth+rake*t
    if(!fore)for(const s of sides){
      const split=third?0:-.2*span,a=s>0?split:-span,b=s>0?span:split
      const percent=third?50:s>0?60:40
      cab(name(s)+' '+percent+' percent row '+(i+1)+' seatback',[shift+.062,.432,.457*s])
      const rear=(z,t,d=0)=>[spine(t)+.066+d,mix(y-.076,head,t),z*(1-.031*t**5)]
      const rows=seq(n,t=>run(a,b,n).map(z=>rear(z,t)))
      skin(carpet,rows)
      bead(seal,rows.map(row=>row[s>0?0:row.length-1]),.002)
      for(const z of [a+.043,b-.043]){
        box(trim,x-.028,rail+.013,z,depth*1.55,.027,.038,.011)
        rod(black,[x+.109,rail+.014,z],[x+.108,y-.071,z],.013)
        rod(black,[spine(0),y-.056,z-.023],[spine(0),y-.056,z+.023],.037,20)
      }
      if(third){
        const hook=.243*s
        box(trim,...rear(hook,.614,.005),.016,.088,.091,.006)
        rod(silver,rear(hook-.029,.611,.018),rear(hook+.029,.611,.018),.005)
        const tab=.401*s
        box(black,...rear(tab,.653,.004),.021,.038,.058,.008)
        skin(web,seq(17,t=>[-.021,.021].map(u=>rear(tab+u,.653-t*.512,.011+.081*Math.sin(t*Math.PI)))))
        bead(web,[rear(tab-.023,.142,.011),rear(tab,.119,.014),rear(tab+.023,.142,.011)],.008)
      }else{
        box(trim,x-.047,rail+.066,(a+b)/2,.272,.103,b-a-.048,.017)
        bead(silver,[[x-.144,rail+.024,a+.144],[x-.246,rail+.033,a+.144],[x-.246,rail+.031,a+.273]],.008)
      }
    }
    for(const [j,[z,w]] of r.seats.entries()){
      const center=z===0,s=Math.sign(z)
      cab('Row '+(i+1)+' seat '+(j+1),[shift,.353+(2-i)*.044,z*1.517])
      if(fore){
        for(const k of sides)box(black,x-.018,rail+.018,z+.153*k,.439,.037,.041,.008)
        box(trim,x-.023,.521,z,.435,.104,.421,.032)
        const edge=z+.216*s
        rod(black,[x+.111,.534,edge],[x+.111,.534,edge+.024*s],.036,23)
        bead(trim,[[x+.115,.537,edge+.022*s],[x-.025,.53,edge+.024*s],[x-.083,.554,edge+.022*s]],.015)
        if(s>0)box(black,x-.139,.534,edge,.089,.031,.025,.012)
      }
      const pad=(u,v,d=0)=>{
        const a=Math.abs(u),b=Math.abs(v)
        const knee=.029*bell(v+.714,.397)
        const wing=(center?.009:.031)*bell(a-.824,.17)*bell(v+.104,.893)
        return [x+v*depth*(1-.073*u**8)-.019,y+knee+wing-.043*a**10-.042*b**10+d,z+w*u*(1-.039*b**7)]
      }
      const cushion=run(-1,1,n).map(v=>run(-1,1,n).map(u=>pad(u,v)))
      skin(cloth,cushion)
      const ring=[...cushion[0],...cushion.slice(1).map(r=>r.at(-1)),
        ...cushion.at(-1).slice(0,-1).reverse(),...cushion.slice(0,-1).reverse().map(r=>r[0])]
      skin(cloth,[ring,ring.map(([p,,q])=>[p,y-.086,q]),ring.map(([p,,q])=>[mix(p,x,.103),y-.109,mix(q,z,.104)])])
      skin(weave,run(-.781,.764,16).map(v=>run(-.634,.634,n).map(u=>pad(u,v,.001))))
      const back=(u,t,d=0)=>{
        const a=Math.abs(u),support=bell(a-.813,.155)*bell(t-.516,.314)
        const taper=.056*t**6+(!fore&&!center?.057*curve(.321,.164,t):0)
        return [spine(t)-.046-.019*bell(t-.196,.117)-.042*support+.047*a**9+.012*t**7+d,
          mix(y-.039,head,t)-.026*a**7*t**2,z+w*u*(1-taper)]
      }
      const front=seq(n,t=>run(-1,1,n).map(u=>back(u,t)))
      skin(cloth,front)
      for(const k of sides){
        bead(stitch,run(-.921,.734,n).map(v=>pad(k*.635,v,.001)),.0016)
        bead(stitch,run(.131,.815,n).map(t=>back(k*.647,t,-.002)),.0016)
        skin(cloth,seq(n,t=>{
          const [p,q,h]=back(k,t)
          return [[p,q,h],[p+.017,q,h+.003*k],[spine(t)+.041,q,h-.009*k],[spine(t)+.066,q,h-.027*k]]
        }))
      }
      skin(cloth,[front.at(-1),front.at(-1).map(([,p,q])=>[spine(1)+.066,p,q])])
      if(fore){
        skin(trim,seq(n,t=>run(-.838,.838,21).map(u=>[spine(t)+.066,mix(y-.039,head,t),z+u*w])))
        box(trim,x+depth*.711+.108,y+.156,z,.021,.217,.317,.01)
        bead(web,[[x+.264,y+.272,z-.15],[x+.29,y+.233,z],[x+.264,y+.272,z+.15]],.009)
      }
      if(center){
        const arm=run(.169,.87,n).map(t=>run(-.722,.722,12).map(u=>back(u,t,-.024)))
        skin(weave,arm)
        bead(stitch,[...arm[0],...arm.map(r=>r.at(-1)),...arm.at(-1).slice().reverse(),...arm.map(r=>r[0]).reverse()],.004)
        box(trim,...back(0,.861,-.033),.012,.016,.065,.005)
      }else{
        const insert=run(.153,.807,n).map(t=>run(-.65,.65,n).map(u=>back(u,t,-.002)))
        skin(weave,insert)
        for(const t of [.153,.807])bead(stitch,run(-.939,.939,n).map(u=>back(u,t-.047*u**6,-.003)),.002)
        const buckle=z-s*(w-.021)
        box(black,x+.044,y+.025,buckle,.049,.078,.036,.009)
        box(red,x+.044,y+.064,buckle,.038,.008,.026,.004)
      }
      const spanHead=third?.112:center?.103:.134
      for(const k of sides)rod(silver,[spine(1),head-.009,z+.061*k],[spine(1),head+.069,z+.061*k],.008)
      const pillow=(t,r)=>seq(36,p=>{
        const u=soft(Math.sin(p*2*Math.PI)),v=soft(Math.cos(p*2*Math.PI))
        return [spine(1)-.031+.019*t+.076*u*r,mix(head+.027,center?top-.093:top,t)-.019*t*v**6,z+spanHead*v*r]
      })
      skin(cloth,[[0,0],[.017,.789],[.096,.972],[.314,1],[.718,.944],[.927,.761],[1,0]].map(r=>pillow(...r)))
      bead(stitch,pillow(.096,.976),.0015)
      if(!center){
        cab(name(s)+' row '+(i+1)+' belt and anchor',[shift+.098,.52,.912*s])
        const mount=[[.159,1.409,.74*s],[1.319,1.445,.739*s],[2.032,1.419,.704*s]][i]
        const foot=[x+.041,y-.039,z+s*(w+.026)]
        box(trim,...mount,.05,.059,.032,.011)
        skin(web,seq(22,t=>[-.023,.023].map(p=>[
          mix(foot[0],mount[0],t)+p,mix(foot[1],mount[1],t),mix(foot[2],mount[2],t)-.016*s*Math.sin(Math.PI*t)])))
      }
    }
  }
}

export function santafeCabin(c){
  const kit={...c,cab:(n,o)=>c.begin(n,o,'cab'),carpet:material('Charcoal carpet',0x28292f,.027,.891)}
  deck(kit)
  for(const s of sides)furnishings(kit,s)
  seating(kit)
}
