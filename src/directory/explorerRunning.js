import {BufferGeometry,Float32BufferAttribute} from 'three'
import {X,Y,Z,add,circle,rot} from '../cars/castings.js'

// LB5Z-1007-A. Five narrow slots line up with the lug pockets. Each rail
// curves out of the dish and widens into the bead seat (US guide, p. 28).
export function explorerWheel({wheel,B,lip,color,edge,low}){
  // Radius, inner and outer tangent offsets, face depth.
  const stations=[
    [.049,.015,.024,.53*lip+.013],[.063,.016,.027,.53*lip+.019],
    [.078,.009,.028,.53*lip+.026],[.095,.008,.029,lip-.012],
    [.162,.011,.035,lip+.002],[.197,.013,.039,lip+.004],
    [B-.008,.013,.048,lip-.001],
  ]
  const profile=[[0,-.009],[.063,-.004],[.172,-.001],[.77,0],[.923,-.002],
    [1,-.007],[.97,-.023],[.08,-.023],[0,-.009]]
  for(const side of [-1,1]){
    const vertices=[],faces=[]
    for(const [r,inner,outer,z] of stations){
      const row=vertices.length/3
      for(const [u,d] of profile){
        const w=inner+(outer-inner)*u
        vertices.push(Math.sqrt(r*r-w*w),side*w,z+d)
      }
      if(!row)continue
      for(let j=0;j<profile.length-1;j++){
        const b=row+j,a=b-profile.length
        if(side>0)faces.push(a,b,b+1,a,b+1,a+1)
        else faces.push(a,b+1,b,a,a+1,b+1)
      }
    }
    const blade=new BufferGeometry()
    blade.setAttribute('position',new Float32BufferAttribute(vertices,3))
    blade.setIndex(faces)
    blade.computeVertexNormals()
    circle(5,angle=>{
      wheel.put(blade.clone(),color,null,rot(Z,angle))
      if(!low)wheel.path(edge,stations.slice(1).map(([r,inner,outer,z])=>{
        const w=side*(inner+.77*(outer-inner)),u=Math.sqrt(r*r-w*w)
        return [u*Math.cos(angle)-w*Math.sin(angle),u*Math.sin(angle)+w*Math.cos(angle),z]
      }),.0009,14,4)
    })
    blade.dispose()
  }
}

// Use the full exhaust hook so the pipes separate at the resonator, ahead
// of the saddle tank. See 2020-24 exhaust drawing, item 12. Routing and
// mount positions are estimates. The two outlets turn down behind the skirt.
export function explorerSilencer({item,motor,axis:a,running:r,clearance,low}){
  const steel=0x929ca3,silver=0xbac1c4,dark=0x26292b
  const [port]=motor.exhaust,[tx,ty,tz]=r.tip
  const y=clearance+.057,n=low?8:14
  const cat=item('Downpipe and catalytic converter','exhaust',[-.129,-.126,-.374])
  const head=[-1.01,y+.009,-.151],end=add(head,X,.396)
  cat.path(0xae7951,[port,add(port,X,.046),[-1.057,y+.017,-.184],head],.03,14,n)
  cat.disk(steel,port,X,.04,.017,n)
  cat.lathe(steel,head,X,[[.03,0],[.032,.052],[.054,.101],[.054,.263],[.031,.313],[.031,.396]],n*2)
  for(const x of [.1,.263])cat.disk(silver,add(head,X,x),X,.056,.009,n*2)
  for(let j=0;j<7;j++)cat.disk(silver,add(head,X,.323+j*.01),X,.035,.005,n)
  cat.disk(dark,add(add(head,X,.14),Y,.056),Y,.009,.048,6)

  const center=item('Centre pipe and resonator','exhaust',[.034,-.126,-.297])
  center.path(steel,[end,add(end,X,.09),[-.274,y,-.096],[-.133,y,-.065]],.03,18,n)
  center.box(steel,[.07,y,0],[.444,.114,.228],.044)
  for(const x of [-.122,.262])center.box(silver,[x,y,0],[.012,.113,.227],.005)
  for(const s of [-1,1]){
    const label=s>0?'Left ':'Right '
    const can=item(label+'Rear silencer and tailpipe','exhaust',[.36,-.117,s*.433])
    const cx=tx-.243,cy=ty+.054,cz=s*(tz-.065)
    const start=[.281,y,.064*s]
    const at=(x,v,z)=>[x,v,z*s]
    can.path(steel,[start,at(.407,y+.005,.097),at(.624,y+.013,.117),
      at(a-.469,y+.019,.118),at(a-.345,.33,.167),at(a-.214,.458,.211),
      at(a-.066,.49,.221),at(a+.197,.505,.222),at(a+.294,.482,.262),
      at(a+.409,.413,.336),[cx-.116,cy,cz-.115*s]],.027,low?34:54,n)
    can.disk(silver,at(.624,y+.013,.117),X,.032,.029,n)
    can.box(steel,[cx,cy,cz],[.275,.137,.436],.051)
    can.box(silver,[cx,cy,cz],[.281,.012,.442],.005)
    for(const k of [-1,0,1]){
      can.box(silver,[cx,cy-.068,cz+.082*k],[.165,.006,.015],.002)
      can.box(silver,[cx,cy+.068,cz+.082*k],[.165,.006,.015],.002)
    }
    const mount=[cx+.086,cy+.106,cz-.079*s]
    can.rod(steel,[cx+.086,cy+.038,cz-.133*s],mount,.007)
    can.disk(dark,mount,X,.022,.02)

    const tip=item(label+'Exhaust outlet trim','exhaust',[.549,-.052,s*.516])
    const end=[tx,ty,s*tz],out=[.6,-.8,0],radius=r.tipRadius
    tip.path(steel,[[cx+.109,cy,s*tz],[tx-.075,cy,s*tz],add(end,out,-.029)],radius,14,n)
    tip.lathe(steel,end,out,[[radius,-.031],[radius,0],[radius-.003,0],[radius-.003,-.019]],n*2)
    tip.disk(0x101315,add(end,out,-.017),out,radius-.003,.003,n*2)
  }
}
