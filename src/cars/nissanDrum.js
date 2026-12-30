import {ExtrudeGeometry,Shape} from 'three'
import {X,Z,circle,rot,mountingFace} from './castings.js'

// Nissan BR, rear brake assembly, SEC.441. Dimensions in metres.
// The friction diameter, lining arc, width and thickness come from the
// rear-drum service data. The springs and hardware envelopes are schematic.
const iron=0x4b515c,steel=0xb7c0c9,carbon=0x2b333d,lining=0x92634a,brass=0xd0a364
const signs=[-1,1]
export const nissanDrums={
  sentra:{diameter:.2286,length:.1832,width:.04,thickness:.0049},
  kicks:{diameter:.2032,length:.1767,width:.03,thickness:.0039},
  versa:{diameter:.2032,length:.1767,width:.03,thickness:.0039},
}

export function rearDrum({id,item,running,low},{x,z,radius:y},s,label){
  const {diameter,length,width,thickness}=nissanDrums[id],r=diameter/2
  const p=(a=0,b=0,d=0)=>[x+a,y+b,s*(z+d)]
  const axis=[0,0,s],n=low?36:60
  const ring=(g,color,inner,outer,lo,hi)=>g.lathe(color,p(),axis,
    [[inner,lo],[outer,lo],[outer,hi],[inner,hi],[inner,lo]],n)
  const shell=item(label+'brake drum','brakes',[.44,.12,s*.73],{pivot:p(),dir:Z,housing:true})
  const face=width/2+.004
  ring(shell,iron,r,r+.008,-face,face+.007)
  const d=running.lugRadius??.056
  ring(shell,iron,.068,r+.004,face,face+.007)
  shell.put(mountingFace(.069,.032,running.lugs,d,.038-face,low),steel,p(0,0,s>0?face:.038))
  for(const h of [-face,face-.007,face])ring(shell,carbon,r+.007,r+.011,h,h+.004)
  const flange=item(label+'hub flange and wheel studs','suspension',[.085,-.061,.526*s],{pivot:p(),dir:Z})
  flange.disk(steel,p(0,0,-.012),Z,.031,.106,22)
  flange.disk(iron,p(0,0,face-.006),Z,d+.01,.012,28)
  circle(running.lugs,a=>{
    const u=d*Math.cos(a),v=d*Math.sin(a)
    flange.disk(iron,p(u,v,.016),Z,.006,.116,8)
  })
  const plate=item(label+'backing plate and anchors','brakes',[.045,-.07,s*.19])
  ring(plate,carbon,.032,r+.008,-face-.009,-face-.005)
  ring(plate,iron,r+.002,r+.009,-face-.01,-face-.002)
  plate.box(iron,p(0,-r*.774,-.005),[.081,.016,.029],.003)
  for(const u of signs)for(const v of signs)plate.disk(steel,p(.035*u,.035*v,-face-.003),Z,.007,.01,6)

  // Each shoe has an arc of friction material, a steel table and a web.
  for(const u of signs){
    const shoe=item(label+(u<0?'leading':'trailing')+' brake shoe','brakes',[u*.205,.018,s*.38])
    shoe.userData.shoeTravel=u*.0007
    const sector=(color,inside,outside,half,depth)=>{
      const a=u>0?0:Math.PI
      const shape=new Shape()
      shape.absarc(0,0,outside,a-half,a+half,false)
      shape.absarc(0,0,inside,a+half,a-half,true)
      shape.closePath()
      shoe.put(new ExtrudeGeometry(shape,{depth,bevelEnabled:false,curveSegments:low?8:14}),color,[x,y,s*z-depth/2])
    }
    const outer=r-.0007,table=outer-thickness
    sector(lining,table,outer,length/(2*outer),width)
    sector(iron,table-.003,table,1.124,width-.002)
    sector(steel,table-.023,table-.003,1.197,.004)
    for(const t of signs)shoe.bar(steel,p(u*.051,t*r*.79),p(u*.029,t*r*.78),.012,.005)
    const back=-face-.007,retainer=.0145
    const anchor=p(u*(table-.013),0,(back+retainer)/2)
    shoe.disk(iron,anchor,Z,.003,retainer-back,10)
    shoe.disk(brass,p(u*(table-.013),0,.007),Z,.008,.009,10)
    shoe.box(steel,p(u*(table-.013),0,.013),[.012,.018,.003])
    if(u>0){
      shoe.bar(iron,p(.046,r*.774,-.009),p(.054,-r*.68,-.009),.012,.005)
      shoe.disk(brass,p(.046,r*.774,-.009),Z,.005,.014,10)
    }
  }
  const height=r*.774
  const cylinder=item(label+'wheel cylinder and bleeder','brakes',[0,.175,s*.29],{hydraulicPort:p(0,height,-.036)})
  cylinder.disk(iron,p(0,height),X,.014,.05,20)
  cylinder.disk(steel,p(0,height),X,.009525,.073,14)
  for(const u of signs){
    for(let i=0;i<3;i++)cylinder.disk(carbon,p(u*(.022+.004*i),height),X,.014-.001*i,.003,14)
    cylinder.disk(brass,p(.015*u,height,-face+.002),Z,.005,.035,6)
  }
  cylinder.disk(steel,p(0,height,-.024),Z,.007,.031,10)
  const adjust=item(label+'star wheel and automatic adjuster','brakes',[.06,.111,s*.47])
  adjust.disk(steel,p(0,r*.574,.006),X,.005,r*1.41,12)
  adjust.disk(iron,p(-.028,r*.574,.006),X,.007,.055,12)
  circle(12,t=>adjust.box(brass,p(.016,r*.574+.008*Math.cos(t),.006+.008*Math.sin(t)),[.008,.004,.003],0,rot(X,s*t)))
  adjust.bar(iron,p(.017,r*.52,.012),p(.054,r*.74,.012),.005,.003)
  const springs=item(label+'shoe return springs','brakes',[0,-.075,s*.51])
  for(const u of signs){
    const length=r*(u>0?.62:.54)
    const path=Array.from({length:65},(_,i)=>p((i/32-1)*length*.72,u*r*.65+.004*Math.sin(i*Math.PI/4),.013+.004*Math.cos(i*Math.PI/4)))
    path.unshift(p(-length,u*r*.65,.002))
    path.push(p(length,u*r*.65,.002))
    springs.path(u<0?brass:steel,path,.0013,72,5)
  }
}
