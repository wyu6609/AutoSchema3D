import {X,Y,Z,circle,add,rot} from './castings.js'
export {fuelTank} from './4runnerChassis.js'
export {suvTransfer as transfer} from './suvTransfer.js'

const silver=0xb1bac5,graphite=0x424950,black=0x1f2427,sides=[1,-1]

// Split six-spoke 18-inch alloys over the common 265/70 all-terrain tire.
// The facets bridge the raised hub and the machined outer lip.
export function wheel({wheel:w,hub,lip,B,color,edge}){
  circle(6,a=>{
    const angle=a+Math.PI/6
    const at=(r,v,h)=>[r*Math.cos(angle)-v*Math.sin(angle),r*Math.sin(angle)+v*Math.cos(angle),h]
    for(const s of sides){
      const root=at(.069,.014*s,hub+.005),joint=at(.126,.033*s,lip-.011),tip=at(B-.011,.056*s,lip-.016)
      w.bar(color,root,joint,.036,.031)
      w.bar(color,joint,tip,.035,.032)
      w.rod(edge,add(root,Z,.017),add(joint,Z,.016),.004)
      w.rod(edge,add(joint,Z,.016),add(tip,Z,.016),.004)
    }
    w.box(graphite,at(.084,0,hub+.014),[.044,.046,.023],0,rot(Z,angle))
    w.box(color,at(B-.019,0,lip-.017),[.02,.108,.027],0,rot(Z,angle))
  })
  const point=(x,y)=>[x,y,hub+.034]
  circle(24,(a,i)=>{
    const oval=t=>point(.024*Math.cos(t),.017*Math.sin(t))
    w.rod(silver,oval(a),oval((i+1)*Math.PI/12),.0015,.0015,5)
  })
  w.rod(silver,point(.005,.016),point(-.009,-.005),.002)
  w.rod(silver,point(-.009,-.005),point(.02,-.005),.002)
}

export function auxiliaries({item,axis,tire}){
  const carrier=[axis,tire,.119]
  const dog=item('Rear differential locking sleeve','drive',[.33,.199,.241],{pivot:carrier,dir:Z})
  dog.disk(graphite,carrier,Z,.054,.032,24)
  circle(12,a=>dog.box(silver,add(add(carrier,X,.056*Math.cos(a)),Y,.056*Math.sin(a)),[.014,.012,.025],0,rot(Z,a)))
  const lock=item('Rear differential lock actuator','drive',[.221,.314,.119])
  lock.disk(black,[axis-.071,tire+.085,.122],Z,.037,.119)
  lock.bar(silver,[axis-.071,tire+.085,.122],carrier,.023,.016)
  const torsen=item('Torsen center differential gears','drive',[.152,.317,-.22],{pivot:[-.374,.637,0],dir:X,speed:3.307})
  torsen.disk(graphite,[-.374,.637,0],X,.037,.064,16)
  circle(6,a=>{
    const p=[-.374,.637+.051*Math.cos(a),.051*Math.sin(a)]
    torsen.disk(silver,p,X,.016,.048,14)
    for(let i=-2;i<=2;i++)torsen.disk(graphite,add(p,X,.009*i),X,.017,.003)
  })
  const hydraulic=item('E-KDSS hydraulic cylinders and valve block','suspension',[.088,.38,.081])
  hydraulic.box(graphite,[0,.476,.526],[.173,.095,.101],.013)
  for(const s of sides){
    const x=s*(axis+.253)
    hydraulic.disk(silver,[x,.515,.47],Y,.029,.121,16)
    hydraulic.disk(black,[x,.491,.47],Y,.036,.049,16)
    hydraulic.path(black,[[x,.55,.47],[x-.149*s,.561,.495],[s*.92,.483,.531],[s*.079,.476,.531]],.009)
  }
  const spare=item('Underfloor spare tire and winch','wheels',[.594,-.554,0])
  const p=[2.08,.391,0]
  spare.lathe(black,p,Y,[[.224,-.099],[.327,-.132],[.388,-.119],[tire,-.095],[tire,.095],
    [.388,.119],[.327,.132],[.224,.099],[.224,-.099]],48)
  spare.lathe(graphite,p,Y,[[.044,.05],[.185,.03],[.218,-.102],[.23,-.102],[.224,.098],[.044,.057]],32)
  spare.disk(silver,p,Y,.013,.254)
  spare.box(graphite,p,[.18,.026,.032])
  const skid=item('Aluminium front skid plate','frame',[-.411,-.253,0])
  skid.box(silver,[-1.47,.238,0],[.811,.007,.773])
  skid.box(silver,[-2.059,.335,0],[.42,.008,.774],0,rot(Z,-.474))
  for(const s of sides){
    skid.bar(graphite,[-1.509,.241,s*.34],[-1.51,.459,s*.47],.022,.031)
    for(const x of [-1.148,-1.754])skid.disk(black,[x,.236,s*.327],Y,.012,.011,6)
  }
}
