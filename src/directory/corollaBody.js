import {corollaXse} from './corollaXse.js'
import {builder,material,mix,seq,curve,spline} from '../cars/bodyKit.js'
import {continuousTrim} from './continuousTrim.js'
import {interior} from './interior.js'
import {styleFor} from './styles.js'
import {corollaNose,corollaTail} from './corollaEnds.js'

// US 2024 E210. All sections in metres at the catalog axle stations.
// LE has a long deck behind a fast C-pillar. The SE's glass instead ends
// on the liftgate face, far behind the top of the quarter panel.
export function corollaBody({id,part,config,vehicle,profile}){
  const hatch=id==='corollahatch',kit=builder(part)
  const reduced=['Low','Medium'].includes(profile?.tier)
  if(reduced)kit.bead=continuousTrim(kit)
  const {begin,skin,box,bead,rod,onDoor}=kit
  const {axis,tire,height:H,front,rear,clearance:ground}=config
  const W=config.width/2,low=ground+.053,r=tire+.043
  const F=front+.382,R=rear-(hatch?.267:.335)
  const base=-1.113,top=-.328,pillar=.146,cut=axis-.219
  const end=hatch?1.442:.687,deck=hatch?R:1.626
  const paint=material('Metallic pearl',styleFor(id,vehicle).color,.43,.217)
  const seal=material('Rubber molding',0x11141a,.1,.49)
  const black=material('Black chrome',0x0b1017,.36,.21)
  const trim=material('Satin aluminum',0xb4bdc8,.72,.24)
  const liner=material('Wheel liner',0x212429,.09,.83)
  const glass=material('Laminated glass',0x203548,.24,.108,0,.58)
  const tint=material('Privacy glass',0x152637,.24,.115,0,.71)
  const label=s=>s>0?'Left':'Right'
  const belt=spline([[F,.812],[-axis,.868],[base,.894],[-.72,.906],[.05,.932],
    [.77,.963],[axis,hatch?1.016:.992],[R,hatch?.985:.942]])
  const rail=spline([[base,belt(base)],[-.914,.979],[-.545,1.209],[top,1.307],
    [-.097,1.359],[.27,H-.067],...(hatch?
      [[.97,1.366],[end,1.328],[1.57,1.251],[1.739,1.09]]:
      [[end,1.341],[1.019,1.23],[1.406,1.066]]),[deck,belt(deck)]])
  // Roll under the rocker, then hollow the door beneath the shoulder.
  // Two separate highlight lines fade as they enter the wheel housings.
  const waist=spline([[.16,-.071],[.225,-.041],[.298,-.021],[.393,-.026],
    [.556,-.016],[.685,-.009],[.77,-.013],[.86,-.038],[.98,-.073]])
  const width=(x,y)=>{
    const axle=Math.abs(Math.abs(x)-axis),haunch=1-curve(.18,.69,axle)
    const roll=curve(.77,.92,y)
    const crease=belt(x)-.09
    const flute=.011*curve(.033,0,Math.abs(y-crease))
    const kick=.018*curve(.084,0,Math.abs(y-(.286+.131*curve(-1.45,1.56,x))))
    const back=curve(.45,1.47,x)
    return Math.min(W-.01,W+waist(y-roll*back*.09)-.026+haunch*(.027-.011*roll)
      +flute+kick*(1-haunch)*curve(F,-1.68,x)*curve(R,1.63,x)
      -.029*curve(-1.39,F,x)-.034*curve(axis+.093,R,x))
  }
  const side=(s,x,y,d=0)=>[x,y,s*(width(x,y)+d)]
  const sill=(s,x)=>side(s,x,belt(x))
  const arc=(center,a,b,n,gap=0)=>seq(n,t=>{
    const angle=mix(a,b,t)
    return [center+(r+gap)*Math.cos(angle),tire+(r+gap)*Math.sin(angle)]
  })
  const run=(a,b,n)=>seq(n,t=>[mix(a,b,t),low])
  const first=-axis+r,last=axis-r,door=first+.037,alpha=Math.acos((cut-axis)/r)
  for(const s of [-1,1]){
    const surface=path=>{
      // Preserve the arch tangent and shoulder crease when tessellation drops.
      skin(paint,seq(reduced?20:32,t=>path.map(([x,y])=>side(s,x,mix(y,belt(x),t)))))
    }
    for(const d of [-1,1]){
      const c=d*axis
      begin(label(s)+(d<0?' front fender':' rear quarter panel'),[.51*d,.26,s*1.16])
      // Back the bumper joint with a painted flange. Its inner return
      // closes the panel gap at the wheel liner during rotation.
      const edgeX=d<0?F:R
      skin(paint,[-.022,0,.022].map(dx=>seq(24,t=>{
        const x=edgeX+dx
        return side(s,x,mix(low,belt(x),t),-.003)
      })))
      const leading=arc(c,d<0?Math.PI:alpha,0,40)
      surface(d<0?[...run(F,c-r,11),...leading,...run(first,door,3)]:
        [...leading,...run(c+r,R,10)])
      const edge=(g,dz)=>arc(c,Math.PI,0,48,g).map(([x,y])=>side(s,x,y,dz))
      const lip=edge(.013,.012).map(([x,y,z])=>[x,y,s*Math.min(W,Math.abs(z))])
      skin(paint,[edge(0,-.027),edge(0,.006),lip,edge(.042,.001)])
      const inside=edge(.006,-.279)
      skin(liner,[edge(0,-.019),edge(.018,-.112),inside])
      skin(liner,[inside,inside.map(([x,y,z])=>[mix(c,x,.51),mix(tire,y,.51),z-s*.008])])
      for(const sign of [-1,1]){
        const leg=(gap,dz)=>seq(6,t=>side(s,c+sign*(r+gap),mix(low,tire,t),dz))
        skin(paint,[leg(0,-.024),leg(0,.006),leg(.013,.012),leg(.04,0)])
        skin(liner,[leg(0,-.023),leg(.006,-.279)])
        skin(liner,[leg(.006,-.279),leg(-.132,-.279)])
      }
    }
    for(const back of [false,true]){
      const a=back?pillar:door,b=back?cut:pillar
      begin(label(s)+(back?' rear door':' front door'),[back?.24:-.24,.09,1.32*s])
      const arcPath=arc(axis,Math.PI,alpha,16)
      surface(back?[...run(a,last,22),...arcPath]:run(a,b,28))
      const seam=(x,y)=>bead(seal,seq(16,t=>side(s,x,mix(y,belt(x),t),.001)),.0024)
      seam(a,low)
      if(back)seam(b,arcPath.at(-1)[1])
      const x=b-.144,h=belt(x)-.123
      const handle=(t,d)=>side(s,x+.17*(t-.5),h+.008*t,d)
      bead(black,seq(10,t=>handle(t,-.003)),.015,8)
      bead(paint,seq(10,t=>handle(t,.003+.011*Math.sin(Math.PI*t))),.014,8)
    }
    begin(label(s)+' rocker and scuff plate',[0,-.32,s*.7])
    skin(paint,[[-.027,-.029],[-.023,.013],[.013,.016],[.044,.005],[.074,0]].map(([dy,d])=>
      seq(28,t=>side(s,mix(first,last,t),low+dy,d))))
    if(hatch)bead(paint,seq(30,t=>side(s,mix(first,last,t),low+.013,.017)),.008)
  }

  const common={...kit,paint,trim,black,seal,hatch,front,rear,F,R,W,low,belt,width,side,label,reduced,deck}
  const nose=corollaNose(common),tail=corollaTail(common)
  // A common transverse lattice closes the hood, rear deck and roof.
  // The hatch glass inherits the curved liftgate boundary instead of
  // leaving a horizontal strip at the bottom of the glass.
  const cabinSide=(s,x,u,d=0)=>{
    const y=mix(belt(x),rail(x),u)
    return [x,y,s*(sill(1,x)[2]-(y-belt(x))*.413+.019*Math.sin(Math.PI*u)+d)]
  }
  const roof=(x,u)=>{
    const z=cabinSide(1,x,1)[2]*u
    const crown=.051+.014*curve(top,base,x)
    const p=[x,rail(x)+crown*(1-u*u),z]
    if(hatch&&x>end){
      const edge=tail(u),t=curve(end,deck,x)
      p[0]+=t*(edge[0]-deck)
      p[1]+=t*(edge[1]-belt(deck)-crown*(1-u*u))
      p[2]+=t*(edge[2]-sill(1,deck)[2]*u)
    }
    return p
  }
  for(const back of [false,true]){
    if(back&&hatch)continue
    const edge=back?tail:nose,x=back?deck:base
    if(!back)begin('Hood and pressed reinforcement',[-.65,1.12,0])
    else begin('Trunk lid',[.77,1.12,0]).userData.door='hatch'
    const lid=(u,t)=>{
      const [a,y,z]=edge(u),[b,h,w]=roof(x,u)
      const crease=Math.abs(u)-mix(.57,.795,t)
      const rise=back?.014:.018+.024*Math.exp(-((crease/.065)**2))-.013*Math.exp(-(((crease+.092)/.073)**2))
      const X=mix(a,b,t),outer=belt(mix(back?R:F,x,t))
      const shoulder=curve(.65,1,Math.abs(u))
      return [X,mix(y,h,t)+(outer-mix(belt(back?R:F),belt(x),t))*shoulder+
          rise*Math.sin(Math.PI*t)*(1-u*u),mix(z,w,t)+
          (sill(1,mix(back?R:F,x,t))[2]-mix(sill(1,back?R:F)[2],sill(1,x)[2],t))*u]
    }
    skin(paint,seq(reduced?16:24,t=>seq(48,u=>lid(2*u-1,t))))
    for(const s of [-1,1])bead(seal,seq(26,t=>lid(s*mix(back?.695:.974,back?.788:.946,t),t)),.0026)
    bead(seal,seq(40,t=>lid((2*t-1)*(back?.698:.978),0)),.0027)
  }

  for(const s of [-1,1]){
    begin(label(s)+' side glass and pillars',[0,.71,1.08*s])
    const A=u=>base+.087+.076*u,B=u=>pillar+.067*u
    const C=u=>cut-.105*u,D=u=>(hatch?1.441:1.342)-.282*u**1.85
    const shift=(f,d)=>u=>f(u)+d
    const panel=(a,b,mat,row,last=false)=>{
      const shape=(t,u,d=0)=>{
        const h=last?mix(.37*curve(.02,1,t),1,u):u
        return cabinSide(s,mix(a(h),b(h),t),h,d)
      }
      if(mat!==glass){
        skin(mat,seq(12,u=>seq(18,t=>shape(t,u))))
        return
      }
      onDoor(row,()=>{
        for(const [m,l,h] of [[black,0,.036],[mat,.036,.893],[seal,.893,.927]]){
          skin(m,seq(m===mat?9:2,u=>seq(24,t=>shape(t,mix(l,h,u)))))
        }
      })
      skin(paint,seq(2,u=>seq(24,t=>shape(t,mix(.927,1,u)))))
      if(last){
        skin(paint,seq(6,u=>seq(24,t=>{
          const h=.37*curve(.02,1,t)*u
          return cabinSide(s,mix(a(h),b(h),t),h)
        })))
        bead(black,seq(14,t=>shape(t,.025,.003)),.008)
        bead(seal,seq(12,u=>shape(1,u*.92,.003)),.006)
      }
    }
    panel(()=>base,A,paint)
    panel(A,shift(B,-.056),glass,'front')
    panel(shift(B,-.056),shift(B,.056),black)
    panel(shift(B,.056),shift(C,-.014),glass,'rear')
    panel(shift(C,-.014),shift(C,.014),seal)
    panel(shift(C,.014),D,glass,null,true)
    panel(D,()=>deck,paint)
    onDoor('front',()=>bead(black,seq(20,t=>sill(s,mix(A(0),B(0),t))),.01))
    onDoor('rear',()=>bead(black,seq(20,t=>sill(s,mix(B(0),C(0),t))),.01))
    bead(paint,seq(54,t=>cabinSide(s,mix(base,deck,t),1)),.009)
    begin(label(s)+' power mirror',[-.08,.56,1.67*s])
    const loc=base+.321,Y=belt(loc)
    rod(seal,[loc,Y,s*(W-.077)],[loc-.025,Y+.063,s*(W+.066)],.028)
    box(black,loc,Y+.09,s*(W+.053),.16,.101,.202,.045)
    box(paint,loc-.021,Y+.11,s*(W+.053),.136,.08,.201,.036)
    box(trim,loc+.08,Y+.095,s*(W+.057),.012,.076,.163,.006)
  }
  for(const [name,a,b,m,offset] of [
    ['Laminated windshield',base,top,glass,[-.38,1.46,0]],
    ['Roof outer pressing',top,end,paint,[0,1.85,0]],
    ['Rear glass',end,deck,tint,[.55,1.36,0]]]){
    begin(name,offset)
    skin(m,seq(reduced?18:30,t=>seq(48,u=>roof(mix(a,b,t),2*u-1))))
    if(m!==paint){
      for(const x of [a,b])bead(seal,seq(40,u=>roof(x,2*u-1)),.009)
    }
    for(const s of [-1,1]){
      const limit=m===tint?(hatch?.823:.788):.921
      const line=(t,u)=>roof(mix(a,b,t),s*u)
      if(m!==paint){
        skin(paint,seq(25,t=>seq(6,u=>{
          const [x,y,z]=line(t,mix(limit,1,u))
          return [x,y+.002,z]
        })))
      }
      bead(seal,seq(26,t=>line(t,limit)),m===paint?.004:.007)
    }
  }
  begin('Roof antenna',[.031,1.85,0])
  const pos=hatch?1.178:.575
  for(const s of [-1,1])skin(paint,[[0,.024],[.45,.017],[1,0]].map(([f,d])=>
    seq(16,t=>{
      const x=pos+mix(-.102+.047*f,.054,t)
      return [x,mix(roof(x,0)[1]-.008,H,f*Math.sin(Math.PI*t)**.77),s*d*Math.sin(Math.PI*t)]
    })))
  if(hatch){
    begin('Liftgate roof extension and stop light',[1.04,1.49,0])
    const spoiler=(u,t,dy)=>[end-.049+.278*t-.044*t*u*u,roof(end,u)[1]-.016*t*t+dy,.628*u]
    skin(paint,[[0,-.016],[0,.008],[.38,.012],[1,.005],[1,-.026],[0,-.016]].map(([t,dy])=>
      seq(36,u=>spoiler(2*u-1,t,dy))))
    for(const s of [-1,1]){
      const tip=[[0,-.016],[0,.008],[.38,.012],[1,.005],[1,-.026],[0,-.016]]
      skin(paint,tip.map(([t,dy])=>[spoiler(s,t,dy),spoiler(s,.46,-.009)]))
    }
    bead(material('Stop light',0xa81218,.22,.18,0x450409),seq(16,t=>spoiler((2*t-1)*.32,1,-.008)),.01)
    begin('Rear wiper',[.96,1.12,0])
    const glassAt=(x,u)=>{
      const [a,y,z]=roof(x,u)
      return [a+.018,y+.011,z]
    }
    rod(black,glassAt(deck-.039,0),glassAt(deck-.068,.525),.012)
    bead(seal,seq(18,t=>glassAt(deck-.073,.155+.62*t)),.009)
  }
  // The head restraints clear the hatch hinge and the inward curved C-pillar.
  const headroom=x=>rail(x)-(hatch?.122:.015)*curve(.81,1.25,x)
  if(hatch)interior({...kit,black,seal,trim,ground,base,axis,deck,belt,rail:headroom,v:vehicle,suv:false,coupe:false,W,H})
  else corollaXse({...kit,black,seal,trim,reduced})
  kit.finish()
}
