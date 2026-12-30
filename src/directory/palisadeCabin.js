import {material,mix,seq,curve} from '../cars/bodyKit.js'

const sides=[1,-1],name=s=>s>0?'Left':'Right'
const line=(a,b,n)=>seq(n,t=>mix(a,b,t))
const bell=(x,w)=>Math.exp(-((x/w)**2))
const soft=x=>Math.sign(x)*Math.abs(x)**.54

export function palisadeCabin(c){
  const {begin,skin,box,bead,rod,short,cloth,trim,seal,black,silver,belt,width}=c
  const cab=(name,offset)=>begin(name,offset,'cab')
  const carpet=material('Charcoal carpet',0x292c32,.029,.884)
  const weave=material('SE woven insert',0xb3b4b2,.028,.802)
  const bolster=material('Graphite outer bolster',0x42454b,.018,.742)
  const piping=material('Seat welt',0x73767b,.051,.651)
  const tape=material('Belt webbing',0x303236,.05,.811)
  const red=material('Buckle tab',0xba121a,.173,.434)
  const n=short?22:34
  cab('Carpet and three footwells',[.083,.295,0])
  const floor=[[-.805,.453,.742],[-.639,.453,.811],[.445,.453,.805],
    [.657,.484,.786],[.913,.514,.695],[1.018,.529,.649],[1.182,.54,.545],
    [1.251,.605,.54],[1.411,.605,.54],[1.491,.626,.533],[1.706,.632,.539],[1.812,.668,.581]]
  skin(carpet,floor.map(([x,y,w])=>{
    const wheelhouse=x>=1.251&&x<=1.411?.717:y
    return [[x,wheelhouse+.012,-w],[x,wheelhouse,-w+.032],[x,wheelhouse,-w*.8],[x,y,-w*.726],
      [x,y,0],[x,y,w*.726],[x,wheelhouse,w*.8],[x,wheelhouse,w-.032],[x,wheelhouse+.012,w]]
  }))
  for(const s of sides){
    skin(carpet,line(-.8,.37,21).map(x=>{
      const d=.026*curve(.369,.133,x)
      return [[x,.453,.142*s],[x,.454+d,.106*s],[x,.454+d,0]]
    }))
    for(const x of [-.753,.232]){
      box(trim,x+.105,.458,.432*s,.211,.006,.48)
      for(let j=0;j<8;j++)rod(seal,[x+.018+j*.024,.461,.254*s],[x+.018+j*.024,.461,.614*s],.002)
    }
  }
  for(const s of sides){
    cab(name(s)+' rear quarter lining and cupholders',[.866,.402,.877*s])
    skin(trim,[[1.117,.572,.55],[1.234,.548,.716],[1.434,.548,.716],[1.699,.548,.638],
      [1.916,.591,.754],[2.066,.702,.756],[2.272,.706,.758],[2.345,.643,.758]].map(([x,z,y])=>{
      const rim=x>2?.744:.824
      return [[x,y,s*z],[x,.909,s*z],[x,.939,s*(z+.027)],[x,.939,s*rim],
        [x,1.114,s*rim],[x,1.232,s*(rim-.021)]]
    }))
    for(const x of [1.366,1.498]){
      const ring=(r,y)=>seq(32,t=>[x+r*Math.sin(2*Math.PI*t),y,s*(.646+r*Math.cos(2*Math.PI*t))])
      skin(black,[ring(.001,.941),ring(.041,.941),ring(.044,.946)])
      bead(piping,ring(.045,.946),.0036)
    }
    for(let j=0;j<9;j++)box(seal,1.723,.983+j*.014,s*.82,.159,.006,.014)
    for(const front of [true,false]){
      cab(name(s)+(front?' front':' rear')+' door card',[front?-.341:.394,.283,s*1.026])
      const a=front?-.828:.196,b=front?.112:1.177
      const at=(x,t,d=0)=>{
        if(!front)x-=.258*curve(.809,b,x)*curve(.653,.006,t)
        const y=mix(front?.467:.542,belt(x)-.024,t)
        return [x,y,s*(width(x,y)-.073-.024*bell(t-.424,.109)-d)]
      }
      // Preserve the sharp shoulder of the door card at every tier.
      const xvals=line(a,b,34)
      skin(trim,xvals.map(x=>seq(34,t=>at(x,t))))
      const pad=line(a+.053,b-.052,n).map(x=>line(.447,.761,17).map(t=>at(x,t,.011)))
      skin(cloth,pad)
      bead(silver,pad.map(r=>r.at(-1)),.007)
      bead(black,pad.map(r=>r[0]),.008)
      skin(bolster,line(a+.166,b-.091,n).map(x=>[at(x,.483,.016),at(x,.446,.092),at(x,.386,.081),at(x,.312,.009)]))
      const latch=[at(a+.144,.713,.029),at(a+.235,.686,.054),at(a+.284,.704,.042)]
      bead(silver,latch,.012)
      box(black,...at(a+.331,.469,.054),.068,.012,.039,.006)
      const cone=at(a+.142,.202,.007)
      rod(seal,cone,at(a+.142,.202,.019),.081,27)
      for(let j=0;j<7;j++)box(trim,cone[0],cone[1]+.017*(j-3),cone[2]-.014*s,.096,.005,.006)
      if(!front)for(const x of [.687,.806]){
        const [u,y,z]=at(x,.478,.06)
        rod(seal,[u,y-.004,z],[u,y+.005,z],.043,22)
        bead(piping,seq(23,t=>[u+.044*Math.cos(t*2*Math.PI),y+.005,z+.044*Math.sin(t*2*Math.PI)]),.003)
      }
    }
  }

  cab('Cargo well and jack tray',[.781,.277,0])
  skin(trim,[[1.81,.563],[1.92,.582],[2.167,.623],[2.344,.631]].map(([x,w])=>
    [[x,.77,-w],[x,.642,-w+.038],[x,.637,0],[x,.642,w-.038],[x,.77,w]]))
  for(const x of [1.81,2.344])box(trim,x,.71,0,.018,.121,1.123,.009)
  for(const z of [-.327,.327])box(trim,2.074,.7,z,.473,.116,.016,.008)
  cab('Scissor jack and lug wrench',[.904,.468,.338])
  for(const y of [.662,.742]){
    box(black,2.063,y,.143,.116,.012,.064)
    for(const s of sides)rod(trim,[2.063+.035*s,y,.143],[2.063+.143*s,.702,.143],.013)
  }
  rod(silver,[1.887,.702,.143],[2.234,.702,.143],.007)
  bead(silver,[[1.907,.657,-.177],[2.212,.657,-.177],[2.214,.657,-.094]],.009)
  cab('Cargo deck and recessed pull',[.893,.649,0])
  const floorShape=[[1.786,.543],[1.918,.578],[2.037,.694],[2.305,.69],[2.371,.614]]
  skin(carpet,floorShape.map(([x,w])=>[[x,.755,-w],[x,.779,-w],[x,.779,0],[x,.779,w],[x,.755,w]]))
  box(trim,2.206,.781,0,.067,.006,.157,.003)
  box(black,2.211,.785,0,.036,.006,.126,.003)
  for(const s of sides){
    bead(seal,[[1.828,.78,.519*s],[2.294,.78,.519*s],[2.294,.78,0]],.0028)
    rod(silver,[2.325,.79,.487*s],[2.325,.79,.537*s],.005)
  }

  // Seat dimensions follow the three different cabin widths. Shape the
  // upholstery around each occupant while retaining the two mechanical
  // backrest sections in each bench and the center armrest on row two.
  const rows=[
    {x:-.037,y:.701,rail:.463,top:1.471,rake:.134,depth:.266,span:.652,seats:[[.415,.233],[-.415,.233]]},
    {x:.768,y:.735,rail:.523,top:1.492,rake:.103,depth:.238,span:.709,seats:[[.472,.236],[0,.23],[-.472,.236]]},
    {x:1.468,y:.801,rail:.641,top:1.422,rake:.076,depth:.206,span:.535,seats:[[.361,.174],[0,.18],[-.361,.174]]}
  ]
  for(const [i,r] of rows.entries()){
    const {x,y,top,rake,depth,span}=r
    const shift=[-.169,.289,.644][i],front=i===0,third=i===2
    const spine=t=>x+depth*.68+rake*t
    const head=top-(third?.159:.198)
    if(!front)for(const s of sides){
      const a=s>0?-.2*span:-span,b=s>0?span:-.2*span
      cab(name(s)+(s>0?' 60':' 40')+' percent row '+(i+1)+' seatback',[shift+.069,.456,.426*s])
      skin(carpet,seq(n,t=>line(a,b,n).map(z=>[spine(t)+.066,mix(y-.058,head,t),z])))
      for(const z of [a+.032,b-.032]){
        box(trim,x,r.rail+.014,z,depth*1.78,.028,.04,.011)
        rod(black,[x+.109,r.rail+.015,z],[x+.097,y-.064,z],.015)
      }
      if(!third){
        box(trim,x-.062,r.rail+.076,(a+b)/2,.199,.114,b-a-.058,.024)
        bead(silver,[[x-.14,r.rail+.019,a+.146],[x-.23,r.rail+.029,a+.146],[x-.23,r.rail+.029,a+.262]],.008)
      }
      bead(tape,[[spine(.867)+.069,head-.07,s*(span-.052)],[spine(.872)+.119,head-.13,s*(span-.052)],
        [spine(.85)+.069,head-.149,s*(span-.052)]],.012)
    }
    for(const [j,[z,w]] of r.seats.entries()){
      const center=z===0,s=Math.sign(z)
      cab('Row '+(i+1)+' seat '+(j+1),[shift,.368+(2-i)*.038,z*1.407])
      if(front){
        for(const a of [-.159,.159])box(black,x-.026,r.rail+.019,z+a,.462,.039,.042,.009)
        box(trim,x-.039,.54,z,.437,.111,.418,.036)
        const handle=z+s*.226
        rod(black,[x+.101,.557,handle],[x+.101,.557,handle+s*.021],.034,24)
        bead(trim,[[x+.108,.566,handle+s*.019],[x-.018,.554,handle+s*.023],[x-.061,.567,handle+s*.021]],.014)
        if(s>0)box(black,x-.145,.559,handle,.096,.028,.024,.012)
      }
      const cushion=(u,v)=>{
        const p=Math.abs(u)
        const lip=.029*bell(v+.651,.347)
        const support=(center?.011:.044)*bell(p-.815,.158)*bell(v+.041,.863)
        return [x+v*depth-.029+.027*u*u,y+lip+support-.039*v**6-.048*p**10,z+w*u*(1-.049*v*v)]
      }
      const grid=(a,b)=>line(-1,1,n).map(v=>line(a,b,n).map(u=>cushion(u,v)))
      skin(cloth,grid(-1,1))
      const boundary=[...line(-1,1,n).map(u=>cushion(u,-1)),...line(-1,1,n).slice(1).map(v=>cushion(1,v)),
        ...line(1,-1,n).slice(1).map(u=>cushion(u,1)),...line(1,-1,n).slice(1).map(v=>cushion(-1,v))]
      skin(bolster,[boundary,boundary.map(([a,,b])=>[a,y-(third?.071:.112),b]),boundary.map(([a,,b])=>[mix(a,x,.47),y-(third?.079:.119),mix(b,z,.47)])])
      const back=(u,t,h=0)=>{
        const a=Math.abs(u),neck=.16*curve(.702,1,t)
        const support=.036*bell(a-.807,.159)*bell(t-.456,.333)
        return [spine(t)-.041-.015*bell(t-.181,.16)-support+.039*a**8+.026*t**9+h,
          mix(y-.038,head,t)-.038*a**6*t*t,z+u*w*(1-neck)]
      }
      const face=line(0,1,n).map(t=>line(-1,1,n).map(u=>back(u,t)))
      skin(cloth,face)
      for(const a of sides){
        const seam=line(0,1,n).map(t=>back(a*(.574+.118*curve(.54,.727,t)),t,-.001))
        bead(piping,seam,.00165)
        bead(piping,line(-.981,.617,n).map(v=>cushion(.563*a,v)),.00155)
        skin(bolster,seq(n,t=>{
          const [u,v,h]=back(a,t)
          return [[u,v,h],[u+.028,v,h+a*.004],[spine(t)+.053,v,h-a*.017],[spine(t)+.064,v,h-a*.032]]
        }))
      }
      skin(bolster,[face.at(-1),face.at(-1).map(([,u,v])=>[spine(1)+.061,u,v])])
      if(front){
        skin(bolster,seq(n,t=>line(-.81,.81,n).map(a=>[spine(t)+.062,mix(y-.038,head,t),z+a*w])))
        box(trim,x+depth*.68+.116,y+.147,z,.027,.268,.327,.013)
        bead(tape,[[x+.305,y+.29,z-.149],[x+.32,y+.247,z],[x+.305,y+.29,z+.149]],.008)
      }
      if(!center){
        const inset=(u,v)=>back(u*.58,mix(.671+.119*u**4,.995,v),-.002)
        skin(weave,seq(12,v=>line(-1,1,n).map(u=>inset(u,v))))
        bead(piping,line(-1,1,n).map(u=>inset(u,0)),.002)
        for(let k=0;k<10;k++){
          const a=-.84+k*.18
          bead(cloth,seq(8,t=>inset(a+.064*Math.sin(Math.PI*2*t),t)),.00125)
        }
        const latch=z-s*(w-.027)
        box(black,x+.019,y+.014,latch,.047,.076,.034,.008)
        box(red,x+.019,y+.051,latch,.04,.008,.027,.003)
      }else if(!third){
        const arm=line(.179,.888,n).map(t=>line(-.714,.714,10).map(u=>back(u,t,-.018)))
        skin(weave,arm)
        bead(bolster,[...arm[0],...arm.map(row=>row.at(-1)),...arm.at(-1).slice().reverse(),...arm.map(row=>row[0]).reverse()],.004)
        box(black,...back(0,.845,-.023),.019,.016,.069,.008)
      }
      if(third){
        const base=spine(.625)+.07
        box(trim,base,head-.166,z,.016,.063,.069,.006)
        rod(silver,[base+.011,head-.164,z-.022],[base+.011,head-.164,z+.022],.005)
      }
      const wHead=center?.101:third?.104:.127
      for(const d of [-.061,.061])rod(silver,[spine(1),head-.009,z+d],[spine(1),head+.078,z+d],.009)
      const topY=center?top-.056:top
      const section=(t,k)=>seq(32,f=>{
        const a=soft(Math.cos(f*2*Math.PI)),b=soft(Math.sin(f*2*Math.PI))
        return [spine(1)+.014*t+a*k*.077-.028,mix(head+.025,topY,t),z+b*k*wHead]
      })
      skin(cloth,[[0,0],[.017,.779],[.123,.966],[.31,1],[.816,.92],[.958,.769],[1,0]].map(k=>section(...k)))
      bead(piping,section(.149,.981),.0018)
      if(!center){
        cab(name(s)+' row '+(i+1)+' belt and anchor',[shift+.083,.55,s*.893])
        const anchor=[.135,1.212,1.939][i],out=[.775,.774,.721][i]*s
        const mount=[anchor,top-.047,out]
        box(trim,...mount,.064,.056,.035,.015)
        const bottom=[x+.061,y-.063,z+s*(w+.037)]
        skin(tape,seq(12,t=>[-.022,.022].map(a=>{
          const [x,y,z]=[0,1,2].map(k=>mix(bottom[k],mount[k],t))
          return [x+a,y,z-.023*s*Math.sin(Math.PI*t)]
        })))
      }
    }
  }
}
