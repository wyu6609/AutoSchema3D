import {material,seq,mix,curve,spline} from '../cars/bodyKit.js'

const sides=[-1,1]
const soft=(v,p=.546)=>Math.sign(v)*Math.abs(v)**p
const run=(a,b,n)=>seq(n,t=>mix(a,b,t))
const bell=(x,w)=>Math.exp(-((x/w)**2))

// QX SE black interior. See cargo photo, trim and seat maps in 24-venue.md.
export function venueCabin(c){
  const {begin,box,rod,skin,bead,trim,seal,black,silver,cloth}=c
  const carpet=material('Black floor carpet',0x191b1e,.011,.884)
  const twill=material('SE pinstripe weave',0x34363a,.025,.88)
  const stitch=material('Heather thread',0x55575b,.016,.814)
  const belt=material('Belt webbing',0x353537,.062,.657)
  const red=material('Release button',0xb41b1c,.14,.456)
  const n=c.short?21:33
  begin('Cabin carpet and mats',[.076,.318,0],'cab')
  const rise=spline([[-.791,.339],[-.526,.339],[.339,.341],[.515,.344],[.598,.423],[.78,.469],
    [.873,.504],[.961,.583],[1.045,.664]])
  const floor=(x,u)=>{
    const w=.701-.193*curve(.828,1.046,x)
    const t=.054*curve(.178,.105,Math.abs(u)*w)*curve(.541,.462,x)
    return [x,rise(x)+t+.026*curve(.925,1,Math.abs(u)),u*w]
  }
  skin(carpet,run(-.791,1.045,94).map(x=>run(-1,1,70).map(u=>floor(x,u))))
  for(const s of sides){
    const path=run(-.752,.479,48).map(x=>floor(x,.971*s))
    skin(trim,[path,path.map(([x,y,z])=>[x,y+.023,z]),path.map(([x,y,z])=>[x,y+.031,z+.053*s])])
    box(carpet,-.528,.345,.393*s,.422,.011,.381,.005)
  }
  begin('Carpeted spare wheel cover',[.686,.48,0],'cab')
  const tub=x=>.657-.17*curve(1.636,1.439,x)
  const deck=(u,h)=>run(1.045,1.775,66).map(x=>[x,h,u*tub(x)])
  skin(carpet,[deck(-1,.664),deck(1,.664)])
  skin(trim,[deck(-1,.664),deck(-1,.648),deck(1,.648),deck(1,.664)])
  box(black,1.71,.666,0,.046,.007,.111,.003)
  for(const s of sides){
    begin((s>0?'Left':'Right')+' cargo side trim',[.634,.354,s*.752],'cab')
    const edge=(h,f)=>run(1.045,1.775,66).map(x=>[x,h,s*mix(tub(x),.702-.045*curve(1.636,1.775,x),f)])
    skin(trim,[edge(.663,0),edge(.786,.022),edge(.922,.154),edge(.98,.556),edge(1.019,.624),
      edge(1.025,.591),edge(1.047,.653),edge(1.11,1)])
    if(s>0){
      box(black,1.498,.935,.564,.091,.049,.026,.011)
      box(material('Cargo lamp lens',0xe5dac3,.161,.31,0x1d1302),1.498,.935,.55,.076,.036,.009,.004)
    }
    for(let i=0;i<5;i++)box(black,1.699,.759+.019*i,s*.655,.086,.007,.009,.002)
  }
  begin('Stowable five-rib parcel shelf',[.761,.866,0],'cab')
  const shelf=(t,u,h=0)=>{
    const depth=curve(.097,.157,t)*curve(.914,.818,t)
    const ribs=Array.from({length:5},(_,i)=>bell(u-.376*(i-2),.052)).reduce((a,b)=>a+b)
    return [1.13+t*.567-.033*u**6*t,1.032+h+.012*depth*ribs,.617*u]
  }
  for(const h of [0,-.014])skin(carpet,seq(31,t=>run(-1,1,98).map(u=>shelf(t,u,h))))
  for(const s of sides){
    skin(trim,[0,-.014].map(h=>seq(34,t=>shelf(t,s,h))))
    const hook=shelf(.908,s*.867)
    bead(black,[hook,[1.768,1.144,.556*s],[1.691,1.227,.592*s]],.003)
    box(trim,...hook,.023,.011,.016,.005)
  }
  for(const t of [0,1])skin(trim,[0,-.014].map(h=>run(-1,1,98).map(u=>shelf(t,u,h))))
  for(const [name,a,b] of [['60',-.611,.121],['40',.127,.615]]){
    begin(name+' percent rear seatback hinge frame',[.567,.615,a<0?-.422:.445],'cab')
    box(trim,1.016,.726,(a+b)/2,.05,.25,b-a,.023)
    rod(silver,[1.008,.629,a],[1.008,.629,b],.015)
  }
  for(const rear of [false,true])for(const s of rear?[1,0,-1]:sides){
    const mid=s===0,z=s*(rear?.409:.353),w=mid?.18:rear?.226:.237
    const x=rear?.602:-.311,y=rear?.614:.582
    const l=rear?.403:.476,h=rear?.538:.591,hip=x+l-.057
    begin('Row '+(rear?2:1)+' seat '+(rear?2-s:s>0?1:2),[rear?.413:-.162,mid?.893:.682,s*.678],'cab')
    function base(t,u,d=0){
      const v=Math.abs(u)
      const ridge=(mid?.008:rear?.033:.047)*bell(v-.759,.178)
      return [x+l*t+.047*v**4*(1-2*t),y+.031*(1-t)-.017*bell(t-.687,.232)
        +ridge*(.64+.36*Math.sin(Math.PI*t))-.024*v**16+d,z+w*u]
    }
    function back(t,u,d=0){
      const v=Math.abs(u),narrow=1-(rear?.046:.187)*t**3
      const lumbar=.024*bell(t-.34,.21)
      const sides=(mid?.008:rear?.043:.062)*bell(v-.789,.186)*(.42+.58*Math.sin(Math.PI*t))
      return [hip+(rear?.122:.163)*t-lumbar-sides+.035*v**12-d,
        y-.031+t*h-.064*v**4*t**5,z+w*narrow*u]
    }
    for(const [fn,upright] of [[base,false],[back,true]]){
      const row=(t,a,b,d=0)=>run(a,b,n).map(u=>fn(t,u,d))
      const edge=(u,d=0)=>seq(n,t=>fn(t,u,d))
      const depth=upright?-.097:-.103
      skin(cloth,seq(n,t=>row(t,-1,1)))
      if(!mid){
        const bottom=u=>upright?.091+.026*u**2:.067+.034*u**2
        const top=u=>upright?.792-.051*u**4:.921-.029*u**4
        const insert=(u,t,d)=>fn(mix(bottom(u),top(u),t),u*(upright?.547:.567),d)
        skin(twill,seq(n,t=>run(-1,1,n).map(u=>insert(u,t,.0024))))
        for(const t of [0,1])bead(stitch,run(-1,1,n).map(u=>insert(u,t,.003)),.00145,5)
        for(const u of sides)bead(stitch,seq(n,t=>insert(u,t,.003)),.0015,5)
        for(let i=-5;i<=5;i++){
          bead(stitch,seq(15,t=>insert(i*.176,t,.0035)),.0007,4)
        }
        const seam=upright?.181:.481
        bead(cloth,run(-1,1,n).map(u=>insert(u,seam,.0027)),.0026,6)
      }
      for(const a of sides){
        skin(cloth,[edge(a),edge(a,-.035),edge(a*.929,depth)])
        bead(stitch,edge(.937*a,.001),.0011,5)
      }
      for(const t of [0,1]){
        const path=row(t,-1,1)
        const fold=path.map(([p,q,r])=>[p+(upright?.029:.019*(2*t-1)),q+(upright?.014*(2*t-1):-.027),mix(r,z,.023)])
        skin(cloth,[path,fold,row(t,-.929,.929,depth)])
      }
      skin(upright?trim:cloth,seq(n,t=>row(t,-.929,.929,depth)))
    }
    const [hx,hy]=back(1,0)
    for(const a of sides)rod(silver,[hx+.039,hy-.016,z+.053*a],[hx+.046,hy+.086,z+.053*a],.0061)
    const H=mid?.098:rear?.155:.197,W=mid?.099:rear?.118:.133
    const shell=(t,r)=>seq(44,v=>{
      const angle=v*2*Math.PI
      return [hx+.048+.028*t+.071*r*soft(Math.cos(angle),.667),hy+.014+t*H,z+W*r*soft(Math.sin(angle))]
    })
    skin(cloth,[[0,0],[0,.79],[.064,.941],[.277,1],[.721,.932],[.926,.827],[1,.638],[1,0]].map(r=>shell(...r)))
    bead(stitch,shell(.721,.932),.0014)
    if(rear){
      const [x,y,z]=back(.484,0,-.105)
      box(black,x,y,z,.018,.051,.067,.007)
      box(trim,x+.011,y,z,.01,.027,.042,.004)
    }else{
      for(const a of sides){
        box(trim,-.081,.376,z+a*.149,.461,.036,.032,.012)
        box(trim,-.076,.432,z+a*.17,.388,.091,.041,.019)
      }
      const out=z+s*.211
      box(trim,-.072,.488,out,.438,.083,.042,.019)
      rod(trim,[-.295,.419,z-.131],[-.295,.419,z+.131],.012)
      rod(black,[.107,.496,out],[.107,.496,out+s*.033],.038,24)
      bead(trim,[[.111,.493,out+.037*s],[.047,.519,out+.038*s],[.011,.527,out+.036*s]],.017)
      if(s>0)box(black,-.153,.485,out+.029,.132,.026,.021,.009)
      else{
        for(let i=-7;i<=7;i++)bead(seal,run(.169,.563,14).map(t=>back(t,.092*i,-.154)),.0021,4)
        for(let i=0;i<=9;i++)bead(seal,run(-.642,.642,17).map(u=>back(.169+.044*i,u,-.154)),.0021,4)
        bead(trim,run(-.648,.648,22).map(u=>back(.563,u,-.154)),.006)
      }
    }
    const anchor=mid?[1.05,1.185,.155]:rear?[1.209,1.235,s*.671]:[.249,1.311,s*.711]
    const end=mid?[.856,.615,-.152]:rear?[.846,.578,s*.651]:[.083,.408,s*.634]
    skin(belt,[-.022,.022].map(k=>seq(36,t=>[mix(anchor[0],end[0],t)+(mid?0:k)-(mid?.074:.036)*Math.sin(Math.PI*t),
      mix(anchor[1],end[1],t),mix(anchor[2],end[2],t)+(mid?k:0)])))
    box(trim,...anchor,.048,.036,.026,.009)
    const latch=rear?s?z-.199*s:-.153:z-.217*s
    box(black,hip-.076,y+.012,latch,.048,.083,.031,.009)
    box(red,hip-.076,y+.057,latch,.036,.01,.022,.004)
  }
}
