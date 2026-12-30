import {tellurideGrille,tellurideLamp,tellurideRear} from './tellurideFascia.js'
import {material,seq,mix,clamp} from '../cars/bodyKit.js'
import {frontDesign} from './lampSignatures.js'
import {lexusCover} from './lexusFront.js'
import {lexusRear} from './lexusRear.js'
import emblems from './emblems.json' with {type:'json'}

const grilleCuts={
  inset:[.687,.925,.98,.924,.817],hex:[.342,.922,.872,.992,.73],low:[.119,.627,.578,.864,.981],
  vee:[.087,.903,.99,.79,.52],diamond:[.185,.852,1,.894,.66],shield:[.165,.873,1,.93,.37],
  tiger:[.25,.944,.91,1,.85],six:[.27,.952,.79,1,.735],square:[.125,.94,.91,1,.954],
  gt:[.35,.876,.885,.976,.815],
}
export function fascia({begin,onDoor,skin,rod,bead,panel,paint,seal,black,trim,front,rear,axis,opening,low,belt,zSide,st,id,suv,short,v}){
  const red=material('Laminated red optic',0x9f0a18,.148,.184,0x530007)
  const light=material('Opal light guide',0xe6f5ff,.16,.143,0x93a3c2)
  const crystal=material('Projection optic',0x6d8398,.57,.12)
  const shadow=material('Air guides',0x06090d,.09,.6)
  const metal=material('Matrix grille',0x303740,.54,.31)
  const indicator=material('Amber reflector',0xc94809,.4,.27)
  const lamp=st.lamp
  for(const s of [-1,1]){
    const head=s===-1,x=head?front:rear,Y=belt(x)
    const isFrontIS=head&&(id==='is350'||id==='is500')
    const at=(u,t,offset=0)=>[x+s*(offset-.018*(1-t)**2-.007*(1-u*u)),mix(low,Y,t),u*zSide(x,t)]
    const patch=(mat,a,b,min,max,offset=0,n=10)=>skin(mat,seq(n,i=>seq(18,j=>at(mix(a,b,j),mix(min,max,i),offset))))
    begin(head?'Front bumper cover':'Rear bumper and diffuser',[1.07*s,.12,0])
    if(!head&&(id==='is500'||id==='is350')){
      lexusRear({id,begin,skin,bead,panel,paint,seal,black,trim,red,metal,shadow,
        mark:emblems.Lexus,x,Y,low,zSide,belt,short,wheelArch:opening(axis,.43,.007)})
      continue
    }
    // Blend back from the outermost bumper datum at the middle rubbing strip.
    const gate=!head&&(suv||v.kind==='hatchback')
    const edge=id==='telluride'?.79:.72
    const sill=.23
    const line=(mat,a,b,t,h,r)=>bead(mat,seq(20,k=>at(mix(a,b,k),t,h)),r)
    const cover=(a,b,lo,hi,n,rows)=>skin(paint,seq(rows,f=>seq(n,k=>{
      const u=mix(a,b,k),t=mix(lo,hi,f),p=at(u,t)
      p[0]=x-s*.028*(1-u*u)*(2*t-1)**2
      return p
    })))
    const crown=(a,b,n)=>skin(paint,seq(10,t=>seq(n,k=>{
      const u=mix(a,b,k),rise=isFrontIS?-.002:.029
      return [x-s*rise*(1-u*u)*(1-t),Y+(.044*(1-u*u)+.016*Math.sin(Math.PI*u)**2)*t,u*zSide(x,1)]
    })))
    if(gate){
      // The fixed bumper ends below the plate. Split the painted face
      // and upper lip at the same shut lines as the inboard optics.
      for(const [a,b] of [[-1,-edge],[edge,1]]){
        cover(a,b,0,sill,8,6)
        cover(a,b,sill,1,8,20)
        crown(a,b,8)
      }
      cover(-edge,edge,0,sill,32,6)
      onDoor('hatch',()=>{
        cover(-edge,edge,sill,1,32,20)
        crown(-edge,edge,32)
      })
    }else{
      if(isFrontIS)lexusCover({skin,paint,at,black,bead,id,seal})
      else cover(-1,1,0,1,40,26)
      crown(-1,1,32)
    }
    const across=(mat,width,t,h,r)=>{
      if(!gate)return line(mat,-width,width,t,h,r)
      for(const sign of [-1,1])line(mat,sign*edge,sign*width,t,h,r)
      onDoor('hatch',()=>line(mat,-edge,edge,t,h,r))
    }
    if(isFrontIS){
      // Painted chin on the 2026 refresh. The splitter and its return
      // move with the bumper when the intake is pulled out.
      const lip=(t,d)=>seq(46,i=>{
        const u=i*2-1
        return at(u,t+.058*Math.abs(u)**2,d*(1-u**6))
      })
      skin(black,[lip(-.046,-.094),lip(-.041,.022),lip(.007,.031),lip(.023,.012)])
      skin(id==='is350'?paint:black,[lip(.006,.029),lip(.053,.028),lip(.075,.002)])
    }else{
      across(black,.97,.991,.008,.003)
      patch(suv?seal:black,-.998,.998,-.036,.117,.019)
      if(id!=='telluride')line(suv?trim:metal,-.815,.815,.028,.028,.011)
    }
    const badge=head?material('Bright grille lettering',0xdce1e6,.51,.21):null
    const shoulder=(q,f,t,d)=>{
      const X=x+.284*f-.008*(1-f)
      return [X,mix(low,belt(X),t),q*(zSide(X,t)+d-.014)]
    }
    const design=head&&frontDesign({id,st,shoulder,black,shadow,trim,metal,light,crystal,indicator,skin,bead,rod,at,short,badge})
    if(head){
      begin('Upper grille and lower cooling intake',[-1.49,.22,0])
      if(id==='telluride')tellurideGrille({at,skin,trim,metal,shadow,short})
      else if(design)design.grille()
      else{
        const [bottom,top,w1,w2,w3]=grilleCuts[st.face]
        const w=st.grille*.957
        const edge=t=>w*(t>.44?mix(w2,w1,(t-.44)/.56):mix(w3,w2,t/.44))
        const face=(u,t,d)=>at(u*edge(t),mix(bottom,top,t),d)
        skin(shadow,seq(22,t=>seq(24,u=>face(2*u-1,t,.018))))
        const diamond=['hex','low','diamond','gt','shield'].includes(st.face)
        const cols=short?18:34,rows=st.face==='inset'?4:9
        for(let i=0;i<rows;i++){
          const t=(i+.5)/rows
          if(!diamond||short)bead(metal,seq(16,k=>face(k*2-1,t,.022)),.006)
          else for(let k=0;k<cols;k++){
            const u=(k+.5)/cols*2-1
            bead(metal,[[u-1/cols,t],[u,t+.49/rows],[u+1/cols,t]].map(([z,y])=>face(z,y,.023)),.0035,4)
            bead(metal,[[u-1/cols,t],[u,t-.49/rows],[u+1/cols,t]].map(([z,y])=>face(z,y,.023)),.0035,4)
          }
        }
        for(const q of [-1,1]){
          bead(['vee','shield','tiger','square'].includes(st.face)?trim:black,seq(18,k=>face(q,k,.029)),.014)
          const inner=st.face==='low'?.793:.726
          skin(black,seq(6,t=>seq(6,f=>at(q*mix(inner+.062*t,.949-.046*t,f),mix(.114,.413,t),.019))))
          for(const j of [.21,.26,.31])line(metal,q*.837,q*.907,j,.023,.004)
        }
        for(const t of [0,1])bead(black,seq(22,k=>face(2*k-1,t,.027)),.011)
        if(bottom>.18){
          patch(shadow,-.624,.624,.111,bottom-.059,.026)
          for(let t=.155;t<bottom-.082;t+=.068)line(metal,-.611,.611,t,.03,.006)
        }
      }
      const y=id==='telluride'?.73:design?.badgeY??(st.face==='low'?.812:st.face==='inset'?.792:st.face==='tiger'?.918:.667)
      const [x0,y0]=at(0,y,id==='is350'?.032:.035)
      // Tiny raised outlines from the same local marks as the manufacturer picker.
      const size=(isFrontIS?id==='is350'?.117:.147:suv?.18:.159)/2400
      const pos=(u,h,d)=>[x0-d,y0+h*size*(id==='is350'?.83:1),u*size]
      // The triangulator omits repeated closing vertices. Use the same
      // open rings in the panel's caps or the cutouts lose registration.
      const ring=points=>points[0][0]===points.at(-1)[0]&&points[0][1]===points.at(-1)[1]
        ?points.slice(0,-1):points
      for(const [outer,...holes] of emblems[v.make])panel(badge,ring(outer),pos,short?0:.003,holes.map(ring))
    }else{
      onDoor(gate?'hatch':null,()=>{
        patch(seal,-.38,.38,.249,.562,.014)
        patch(trim,-.203,.203,.287,.512,.023)
        line(metal,-.37,.37,.579,.022,.013)
      })
      if(id==='telluride'){
        tellurideRear({at,skin,trim,seal,red})
        const [x0,y0]=at(0,.814,.029),size=.183/2400
        const [mark]=emblems.Kia[0]
        onDoor('hatch',()=>panel(trim,mark,(u,h,d)=>[x0+d,y0+h*size,-u*size],short?0:.003))
      }else for(const q of [-1,1])line(red,q*.755,q*.931,.196,.023,.013)
      if(['elantra','sportage','tucson'].includes(id))across(red,.771,.816,.012,.012)
      if(['sonata','k4','kona'].includes(id))line(red,-.99,.99,.872,.023,.011)
    }
    for(const q of [-1,1]){
      begin((q===1?'Left':'Right')+(head?' headlamp':' tail lamp'),[1.45*s,.52,.675*q])
      if(id==='telluride'){
        tellurideLamp({at,skin,q,head,onDoor,edge,black,crystal,red,x,belt,low,zSide})
        continue
      }
      if(design){
        design.lamp(q)
        if(!design.side)continue
        const [span,bottom,top]=design.side
        const wing=(u,t,d=.004)=>{
          const X=x+u*span,y=mix(low,belt(X),t)
          return [X,y,q*(zSide(X,t)+d)]
        }
        // Return the lens over the same corner as the bumper and wing.
        // The rolled edge closes the gap between the face and the side.
        skin(black,seq(6,k=>{
          const t=mix(bottom,top,k)
          return [
            ...seq(4,f=>at(q*mix(.943,1,f),t,.027)),
            at(q*1.003,t,.016),
            ...seq(14,f=>wing(f,mix(t,Math.min(.98,top+.046),f)))
          ]
        }))
        bead(indicator,seq(8,f=>wing(.11+.56*f,mix(bottom,top,.52+.42*f))),.005)
        continue
      }
      if(!head&&id==='santafe'){
        patch(black,q*.47,q*.976,.249,.443,.021)
        for(const u of [.521,.717,.91])patch(red,q*(u-.022),q*(u+.022),.27,.417,.029)
        line(red,q*.52,q*.91,.343,.031,.01)
      }else{
        const upright=(lamp==='upright'||(!head&&['tucson','pilot'].includes(id)))
        const separate=head&&['wing','split','arrow'].includes(lamp)
        const bottom=upright?.379:separate?.756:head?({blade:.768,round:.727,triple:.69,strip:.834,swept:.705,hook:.738}[lamp]??.71):.614
        const top=head?.958:.926
        const start=upright?.774:head?Math.min(.702,st.grille-(lamp==='round'?.035:.078)):.48
        const lens=(t,k,d)=>{
          const brow=lamp==='blade'?.037*t:lamp==='round'?.105*(1-Math.sin(t*Math.PI)):lamp==='triple'?.035:.081-.069*Math.sin(t*Math.PI)
          const y=mix(bottom,top,k)+(upright?0:(1-k)*brow)+.02*t
          return at(q*mix(start+.043*(1-k),.993,t),y,d)
        }
        const optic=head?light:red,split=gate&&start<edge
        const cut=k=>1-(.993-edge)/(.993-start-.043*(1-k))
        const section=(lo,hi,n)=>{
          skin(black,seq(12,k=>seq(n,t=>lens(mix(lo(k),hi(k),t),k,.018))))
          for(const k of [.11,.91])bead(head&&k===.11?metal:optic,
            seq(n,t=>lens(mix(Math.max(.03,lo(k)),Math.min(.97,hi(k)),t),k,.027)),head?.009:.014)
        }
        if(split){
          onDoor('hatch',()=>section(()=>0,cut,8))
          section(cut,()=>1,9)
        }else section(()=>0,()=>1,16)
        if(head&&lamp==='round'){
          rod(crystal,lens(.59,.54,.023),lens(.59,.54,.033),.043,24)
          bead(light,seq(22,f=>lens(.59+.14*Math.cos(f*5.6),.54+.32*Math.sin(f*5.6),.036)),.006)
        }else if(lamp==='triple'||upright){
          for(let i=0;i<3;i++)onDoor(split&&i===0?'hatch':null,()=>
            bead(optic,[lens(.19+i*.29,.19,.026),lens(.24+i*.29,.799,.026)],head?.012:.021))
        }else{
          for(const f of [.33,.58,.793])onDoor(split&&f<cut(.49)?'hatch':null,()=>
            rod(head?crystal:red,lens(f,.49,.02),lens(f,.49,.028),head?.022:.025,16))
        }
        if(separate){
          patch(black,q*.812,q*.974,.284,.708,.014)
          for(const f of [.374,.574])rod(crystal,at(.897*q,f,.017),at(.897*q,f,.029),.039,14)
          bead(light,[[.915,.84],[lamp==='arrow'?.774:.935,.641],[.882,.341]].map(([u,t])=>at(q*u,t,.026)),.013)
        }
        if(head){
          bead(indicator,[lens(.91,.27,.027),lens(.966,.725,.027)],.009)
          if(lamp==='hook')bead(light,[lens(.98,.86,.026),lens(.9,.237,.026),lens(.72,.171,.026)],.009)
        }
        if(head&&lamp==='strip')line(light,-.66,.66,.938,.021,.007)
      }
      if(head)bead(light,seq(15,u=>{
        const X=x-s*u*.266,y=belt(X)-.034
        return [X,y,q*(zSide(X,(y-low)/(belt(X)-low))+.008)]
      }),.005)
      // The optical side return sits on the same contour as the wing.
      const span=(head?.339:.356),h=head?.091:.115
      skin(head?black:red,seq(7,t=>seq(15,u=>{
        const X=x-s*u*span,y=belt(X)-.027-h*(1-u)*t
        return [X,y,q*(zSide(X,clamp((y-low)/(belt(X)-low)))+.005)]
      })))
    }
  }
}
