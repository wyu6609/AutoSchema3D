import {material,curve,mix,seq} from '../cars/bodyKit.js'
import {blend} from './passportSections.js'

const run=(a,b,n)=>seq(n,t=>mix(a,b,t))
const bell=(x,w)=>Math.exp(-((x/w)**2))
const round=x=>Math.sign(x)*Math.abs(x)**.602
const signs=[-1,1]

export function passportCabin(c){
  const {begin,skin,box,bead,rod,side,belt,trim,silver,seal,leather,black,short}=c
  const carpet=material('Graphite carpet',0x242629,.013,.89)
  const panel=material('Pebbled insert',0x46494e,.067,.647)
  const thread=material('Lockstitch',0x898b90,.049,.743)
  const red=material('Buckle release',0xb31723,.102,.413)
  begin('Two-row cabin floor',[.061,.456,0],'cab')
  for(const s of signs){
    const path=[[-.8,.515,.734],[-.681,.515,.817],[.24,.515,.817],[.528,.515,.773],
      [.609,.643,.734],[.779,.644,.723],[.981,.672,.581],[1.092,.778,.492],[1.19,.833,.495]]
    skin(carpet,path.map(([x,y,z])=>[[x,y,0],[x,y,.154*s],[x,y,s*z],[x,y+.029,s*(z+.015)]]))
    skin(carpet,run(-.786,.268,36).map(x=>{
      const h=.515+.076*curve(.29,.121,x)
      return [[x,.514,.132*s],[x,h,.101*s],[x,h,0]]
    }))
    const mat=run(-.762,-.377,17).map(x=>run(.177,.73,13).map(z=>[x,.519,z*s]))
    skin(trim,mat)
    for(const x of run(-.727,-.411,11))rod(seal,[x,.52,.208*s],[x,.52,.694*s],.0024,6)
  }
  begin('Cargo deck and spare wheel access',[.818,.669,0],'cab')
  const well=[[1.154,.475],[1.341,.511],[1.715,.526],[1.881,.626],[2.055,.751],[2.218,.766]]
  skin(carpet,well.map(([x,w])=>run(-w,w,30).map(z=>[x,.833,z])))
  for(const s of signs){
    box(black,2.058,.834,.373*s,.079,.006,.046,.003)
    rod(silver,[2.057,.842,.354*s],[2.057,.842,.39*s],.0055)
    bead(seal,[[1.236,.835,.463*s],[2.133,.835,.463*s],[2.133,.835,0]],.003)
  }
  for(const s of signs){
    const name=s>0?'Left':'Right'
    begin(name+' cargo lining and tie downs',[.602,.414,.973*s],'cab')
    skin(trim,well.map(([x,w])=>[[x,.832,w*s],[x,.94,w*s],[x,.985,(w+.041)*s],
      [x,1.032,.779*s],[x,1.188,.774*s],[x,1.201,.818*s]]))
    for(const x of [1.443,2.088]){
      const z=(x<2?.512:.76)*s
      box(seal,x,.883,z,.084,.047,.019,.007)
      bead(silver,[[x-.026,.89,z],[x-.026,.871,z-.024*s],[x+.026,.871,z-.024*s],
        [x+.026,.89,z]],.0048)
    }
    begin(name+' B pillar and shoulder belt',[.093,.586,s*.955],'cab')
    skin(trim,[[.144,.517,.836],[.117,.939,.854],[.146,1.196,.858],[.202,1.689,.746]]
      .map(([x,y,z])=>[[-.058,.034],[-.046,-.023],[.051,-.023],[.063,.037]]
        .map(([a,b])=>[x+a,y,(z+b)*s])))
    box(black,.189,1.49,s*.77,.075,.112,.039,.019)
    skin(seal,[[.185,1.479,.752],[.117,1.179,.72],[.09,.793,.707],[.079,.525,.688]]
      .map(([x,y,z])=>[[x-.023,y,z*s],[x+.023,y,z*s]]))
    for(const front of [true,false]){
      const a=front?-.782:.238,b=front?.066:.946
      const u=front?-.29:.594
      begin(name+(front?' front':' rear')+' interior door card',[front?-.264:.36,.213,s*1.003],'cab')
      const line=run(a,b,42).map(x=>[side(s,x,belt(x)-.022,-.015),
        [x,belt(x)-.04,.841*s],[x,1.061,.835*s],[x,.937,.862*s],
        [x,.79,.826*s],[x,.763,.78*s],[x,.709,.823*s],[x,.548,.778*s],[x,.514,.813*s]])
      skin(trim,line)
      bead(silver,line.map(r=>r[2]),.0062)
      box(leather,u,.931,.811*s,front?.467:.384,.058,.16,.023)
      box(black,u-.108,.963,.791*s,.126,.009,.073,.004)
      for(const x of [-.144,-.098])box(trim,u+x,.969,.787*s,.021,.008,.039,.003)
      box(seal,u-.111,1.023,.833*s,.178,.067,.023,.011)
      bead(silver,[[u-.18,1.011,.81*s],[u-.084,1.012,.806*s],[u-.065,1.036,.821*s]],.009)
      const x=a+.117
      rod(black,[x,.667,.768*s],[x,.667,.81*s],.083,32)
      for(const i of run(-.066,.066,12)){
        const dx=Math.sqrt(.075**2-i*i)
        rod(trim,[x-dx,.667+i,.767*s],[x+dx,.667+i,.767*s],.0027,6)
      }
    }
  }
  // Front buckets have projecting thigh supports and deeper shoulder wings.
  // The center section sits against the wider half of the folding rear bench.
  for(const front of [true,false]){
    const layout=front?[[-.413,.51],[.413,.51]]:[[-.465,.46],[0,.458],[.465,.46]]
    layout.forEach(([z,w],i)=>{
      const x=front?-.206:.866,y=front?.761:.821,center=!front&&i===1
      const h=front?.6:center?.535:.606
      begin('Row '+(front?1:2)+' seat '+(i+1),[front?-.188:.293,front?.927:1.085,z*1.817],'cab')
      const head=y+h+(center?.067:.106)
      for(const s of signs){
        if(front){
          box(black,x,.548,z+s*.189,.473,.066,.043,.012)
          box(trim,x,.606,z+s*.177,.377,.083,.042,.017)
        }
        rod(silver,[x+.31,y+h-.064,z+.061*s],[x+.334,head,z+.061*s],.007,12)
      }
      box(trim,x,y-.113,z,.434,front?.108:.104,w*.935,.041)
      const section=(k,d,b)=>seq(36,t=>{
        const a=2*Math.PI*t
        return [x+.304+.018*k+round(Math.cos(a))*b,head+.106*k,z+d*round(Math.sin(a))]
      })
      const width=center?.111:.139
      skin(leather,[[1,.001,.001],[.965,.61,.048],[.841,.88,.064],[.68,.969,.073],
        [-.34,1,.085],[-.781,.975,.081],[-.94,.874,.068],[-1,.42,.041],[-1,.001,.001]]
        .map(([k,d,b])=>section(k,d*width,b)))
      bead(panel,section(-.767,width*.977,.082),.0021)
      for(const back of [false,true]){
        const n=short?19:31
        const tuck=u=>back?.638-.16*u**3:.65-.024*u
        const face=(u,v)=>{
          const a=Math.abs(v),corner=curve(.743,1,a)
          const bolster=(front?.058:center?.008:.038)*bell(a-.834,.143)
          const channel=.006*bell(a-tuck(u),.035)
          if(back)return [x+.199+.118*u-.037*bell(u-.211,.208)
              -bolster*(.63+.347*Math.sin(Math.PI*u))+channel+.017*u**4,
            y+h*u-.048*corner*u**5,z+.491*w*v*(1-.046*u-.188*u**6)]
          return [x-.253+.48*u+.029*(1-u)**6*corner,
            y+.031*bell(u-.16,.21)-.016*bell(u-.743,.22)+bolster*.718
              -.021*corner-.028*(1-u)**12-channel,
            z+.491*w*v*(1-.045*(1-u)**6)]
        }
        const base=(u,v)=>{
          const [a,b,q]=face(u,v),inset=z+(q-z)*.947
          return back?[x+.283+.126*u-.024*v*v,b-.029*u,inset]:
            [a+.022*(1-u),y-.094,inset]
        }
        skin(panel,seq(n,u=>run(-tuck(u),tuck(u),22).map(v=>face(u,v))))
        skin(leather,seq(n,u=>run(-1,1,36).map(v=>base(u,v))))
        for(const s of signs){
          skin(leather,seq(n,u=>run(tuck(u),1,13).map(v=>face(u,s*v))))
          skin(leather,seq(n,u=>seq(7,t=>{
            const row=blend(face(u,s),base(u,s),t)
            row[2]+=.005*s*Math.sin(Math.PI*t)
            return row
          })))
          const end=s===1?1:0
          skin(leather,run(-1,1,42).map(v=>seq(10,t=>{
            const row=blend(face(end,v),base(end,v),t)
            row[back?1:0]+=s*.024*Math.sin(Math.PI*t)
            return row
          })))
          for(const k of [.012,.039])bead(thread,seq(n,u=>face(u,s*(tuck(u)+k))),.001,5)
        }
        for(const u of back?[.318,.732]:[.245,.745])
          bead(leather,run(-tuck(u),tuck(u),18).map(v=>face(u,v)),.0024)
      }
      if(!front&&!center)box(black,x+.317,1.342,z+Math.sign(z)*.116,.061,.032,.074,.006)
      const k=z+(z>0?-1:1)*w*.468
      box(black,x+.105,y+.033,k,.063,.087,.033,.007)
      box(red,x+.099,y+.077,k,.041,.007,.023,.002)
    })
  }
}
