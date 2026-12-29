import {formBody} from './envelope.js'
import {builder,material,seq,mix,clamp,curve} from '../cars/bodyKit.js'
import {styleFor} from './styles.js'
import {fascia} from './fascia.js'
import {interior} from './interior.js'

// All geometry in metres. Front is -X, the left side is +Z. Body dimensions
// exclude mirrors. Tire apertures follow the measured axle stations.
export function exterior({part,id,vehicle:v,config,profile}){
  const panels=[]
  const kit=builder((...args)=>{
    const group=part(...args)
    panels.push(group)
    return group
  })
  const {begin,skin,box,bead,rod,finish}=kit
  const {axis,tire}=config
  // Set the panel datums behind the protruding optical and grille assemblies.
  const front=config.front+.039,rear=config.rear-.043
  const length=rear-front,H=v.height/1000,W=v.width/2000
  const st=styleFor(id),suv=v.kind==='suv'||v.kind==='wagon',coupe=v.kind==='coupe'
  const station=f=>front+f*length
  const base=station(st.cowl),top=station(st.header),end=station(st.end),deck=station(st.deck)
  const ground=(v.clearance??145)/1000,low=ground+(suv?.073:.052)
  const paint=material('Metallic pearl',st.color,.43,.217)
  const seal=material('Rubber molding',0x101319,.12,.46)
  const black=material('Black chrome',0x090e16,.39,.195)
  const liner=material('Wheel liner',0x26282b,.09,.83)
  const trim=material('Satin aluminum',0xa6afb9,.77,.263)
  const glass=material('Laminated glass',0x213649,.235,.105,0,.52)
  const tint=material('Privacy glass',0x101f30,.26,.12,0,.78)
  const colors={paint,seal,black,trim,glass,tint,liner}
  const short=profile?.tier==='Low', sideName=s=>s>0?'Left':'Right'
  const arc=t=>Math.sin(Math.PI*clamp(t))
  const arch=tire+(suv?.07:.048)
  const radiusX=tire+(suv?.071:.043)
  const gap=suv?.031:.018
  const squared=['pilot','telluride','palisade','explorer','forester'].includes(id)
  const slope=squared?.012:coupe?.021:st.face==='shield'?.039:.031
  const rake=squared?.041:st.face==='low'?.108:coupe?.091:suv?.078:.086
  const belt=x=>H*st.belt+slope*(x-base)+.033*curve(axis-.5,axis+.55,x)
    -rake*curve(base,front,x)-.038*curve(deck,rear,x)
  const width=x=>W-.026*arc((x+axis)/(2*axis))**2
    -.065*curve(front+.48,front,x)-.059*curve(rear-.41,rear,x)
  const zSide=(x,t)=>width(x)-.067*(1-t)**3-.053*t**6+.008*Math.sin(t*2*Math.PI)
    -.022*curve(.53,.77,t)*(1-curve(.77,.82,t))
  const side=(s,x,y,d=0)=>[x,y,s*(zSide(x,clamp((y-low)/(belt(x)-low)))+d)]
  const sill=(s,x)=>side(s,x,belt(x))
  const crown=x=>.044+.025*curve((front+base)/2,base,x)*(1-curve(deck,rear,x))
  const lid=(x,u)=>[x,belt(x)+crown(x)*(1-u*u)+.016*Math.sin(Math.PI*u)**2,
    sill(1,x)[2]*u]
  const shoulder=x=>H-.058-.012*(1-arc((x-top)/(end-top)))-.022*curve(top,end,x)
  const rail=x=>x<top?mix(belt(base),shoulder(top),(x-base)/(top-base))+(squared?.029:.062)*arc((x-base)/(top-base)):
    x>end?mix(shoulder(end),belt(deck),(x-end)/(deck-end))+(squared?.018:suv?.048:.071)*arc((x-end)/(deck-end)):shoulder(x)
  const cabinSide=(s,x,u,d=0)=>{
    const y=mix(belt(x),rail(x),u)
    const z=sill(1,x)[2]-(y-belt(x))*(squared?.213:suv?.284:coupe?.429:.37)-.024*u*curve(end,deck,x)*(1-curve((end+deck)/2,deck,x))
    return [x,y,s*(z+d)]
  }
  const cabinTop=(x,u)=>{
    const t=curve(base,top,x)*(1-curve(end,deck,x))
    return [x,rail(x)+mix(crown(x),H-shoulder(x)-.019*(1-arc((x-top)/(end-top))),t)*(1-u*u)
      +(1-t)*.016*Math.sin(Math.PI*u)**2,cabinSide(1,x,1)[2]*u]
  }
  // Ring samples include vertical tangents at the ends. Liners follow the
  // outer arch and roll inwards toward the shock towers.
  const lip=(s,cx,a,r=0,d=0)=>side(s,cx+(radiusX+r)*Math.cos(a),tire+(arch+r)*Math.sin(a),d)
  const leftArch=-axis+radiusX,rightArch=axis-radiusX
  const pillar=station(coupe?.646:.515)
  const doorStart=Math.max(leftArch+.008,base-.035)
  const rearCut=Math.min(rightArch-.006,axis-.2)
  for(const s of [-1,1]){
    for(const d of [-1,1]){
      const cx=d*axis
      begin(sideName(s)+(d<0?' front fender':' rear quarter panel'),[.51*d,.26,s*1.16])
      const boundary=[...seq(40,t=>[cx-radiusX*Math.cos(t*Math.PI),tire+arch*Math.sin(t*Math.PI)])]
      const run=(x,a,n)=>seq(n,t=>[mix(x,a,t),low])
      const path=d<0?[...run(front,cx-radiusX,16),...boundary,[leftArch,low],...run(leftArch,doorStart,4).slice(1)]:
        [...run(rearCut,rightArch,3),...boundary,...run(cx+radiusX,rear,16)]
      skin(paint,seq(short?9:18,t=>path.map(([x,h])=>side(s,x,mix(h,belt(x),t)))))
      const ring=(r,h)=>seq(44,t=>lip(s,cx,Math.PI*t,r,h))
      skin(suv?seal:paint,[ring(-.003,-.026),ring(0,.003),ring(.012,.005),ring(gap,.001)])
      skin(liner,[ring(.006,-.02),ring(.015,-.145),ring(.012,-.257),ring(-.018,-.316)])
      for(const a of [0,Math.PI]){
        const edge=ring(0,0)[a===0?0:44]
        const down=side(s,edge[0],low)
        skin(liner,[[edge,down],[edge,down].map(([x,y,z])=>[x,y,z-.29*s])])
        const x=edge[0]+Math.cos(a)*gap
        skin(suv?seal:paint,[[edge,down],[side(s,x,tire,.003),side(s,x,low,.003)]])
      }
    }
    const doors=[[doorStart,pillar],[pillar,rearCut]]
    for(const [index,[a,b]] of doors.entries()){
      const back=index===1,handleAt=b-.135
      begin(sideName(s)+(back?(coupe?' quarter extension':' rear door'):' front door'),[back?.24:-.24,.09,1.32*s])
      const flank=(x,t,h=0)=>side(s,x,mix(low,belt(x),t),h)
      skin(paint,seq(18,t=>seq(12,u=>flank(mix(a,b,u),t))))
      bead(seal,seq(18,t=>flank(a,t,.0008)),.0028)
      if(back&&!coupe)bead(seal,seq(18,t=>flank(b,t,.0008)),.0028)
      if(!coupe||!back){
        const [x,y,z]=flank(handleAt,.852,.009)
        box(black,x,y,z,.184,.031,.027,.012)
        box(paint,x,y+.007,z+s*.014,.169,.029,.034,.014)
      }
      bead(suv?trim:paint,seq(12,t=>flank(mix(a,b,t),.805,.004)),.004)
    }
    begin(sideName(s)+' rocker and scuff plate',[0,-.32,s*.7])
    skin(suv?seal:paint,[[-.027,-.012],[-.044,.016],[.027,.016],[.049,.003]].map(([y,d])=>
      seq(21,t=>side(s,mix(leftArch,rightArch,t),low+y,d))))
    bead(suv?trim:black,seq(24,t=>side(s,mix(leftArch,rightArch,t),low+.009,.018)),.006)
  }
  for(const tail of [false,true]){
    const a=tail?deck:front,b=tail?rear:base
    begin(tail?(suv?'Liftgate lower panel':'Trunk lid'):'Hood and pressed reinforcement', [tail?.77:-.65,1.12,0])
    skin(paint,seq(24,t=>seq(32,u=>lid(mix(a,b,t),2*u-1))))
    for(const s of [-1,1]){
      const seam=t=>lid(mix(a,b,t),s*mix(.74,.95,tail?1-t:t))
      bead(seal,seq(30,seam),.0024)
      if(!tail){
        const line=t=>lid(mix(front+.12,base-.055,t),s*(.56+.24*t))
        bead(paint,seq(20,line),.0053)
      }
    }
    bead(seal,seq(32,t=>lid(tail?a:b,2*t-1)),.004)
  }
  // Continuous side glass, black frit borders, formed rails and mirror stalks.
  for(const s of [-1,1]){
    const sideLabel=sideName(s)
    begin(sideLabel+' side glass and pillars',[0,.71,1.08*s])
    const ends=suv?[base,pillar,axis+.035,deck]:[base,pillar,deck]
    for(let i=1;i<ends.length;i++){
      const a=ends[i-1],b=ends[i]
      const X=(t,u)=>mix(a,b,t)+.076*u*((i===1?t:0)+(i===2?1-t:0))
      const pad=(t,u,d=0)=>cabinSide(s,X(t,u),u,d)
      const strip=(mat,j,k,lo,hi,d=0)=>skin(mat,seq(7,u=>seq(18,t=>pad(mix(j,k,t),mix(lo,hi,u),d))))
      const first=i===1,last=i===ends.length-1
      const cut=last?(squared?.818:suv?.693:coupe?.54:.71):.965
      strip(first?paint:black,0,first?.119:.039,0,1)
      strip(last?paint:black,cut,1,0,1)
      strip(!first&&suv?tint:glass,first?.119:.039,cut,.034,.918)
      strip(black,first?.119:.039,cut,0,.034)
      strip(paint,first?.119:.039,cut,.918,1)
      if(last&&!suv&&!coupe)bead(black,seq(9,u=>pad(.589,u,.005)),.016)
    }
    const span=seq(56,t=>mix(base,deck,t))
    bead(black,span.map(x=>sill(s,x)),.013)
    bead(trim,span.map(x=>cabinSide(s,x,.015,.013)),.005)
    bead(paint,span.map(x=>cabinSide(s,x,1)),.014)
    begin(sideLabel+' power mirror',[-.08,.56,1.67*s])
    const loc=base+.222,Y=belt(loc)
    rod(seal,[loc,Y,s*(W-.067)],[loc-.025,Y+.063,s*(W+.078)],.028)
    box(black,loc,Y+.09,s*(W+.064),.17,.108,.196,.045)
    box(paint,loc-.026,Y+.115,s*(W+.064),.135,.071,.195,.033)
    box(trim,loc+.083,Y+.094,s*(W+.065),.012,.082,.152,.006)
  }
  for(const [label,a,b,mat,offset] of [
    ['Laminated windshield',base,top,glass,[-.38,1.46,0]],['Roof outer pressing',top,end,paint,[0,1.85,0]],
    ['Rear glass',end,deck,tint,[.55,1.36,0]]]){
    begin(label,offset)
    skin(mat,seq(26,t=>seq(32,u=>cabinTop(mix(a,b,t),2*u-1))))
    if(mat!==paint){
      for(const x of [a,b])bead(seal,seq(32,t=>cabinTop(x,2*t-1)),.013)
      for(const s of [-1,1]){
        skin(paint,seq(16,t=>[cabinTop(mix(a,b,t),s),cabinTop(mix(a,b,t),s*(suv?.923:.901))].map(([x,y,z])=>[x,y+.002,z])))
        bead(black,seq(22,t=>cabinTop(mix(a,b,t),s*(suv?.923:.901))),.006)
      }
    }else{
      for(const s of [-1,1]){
        bead(seal,seq(28,t=>cabinTop(mix(top,end,t),s*.935)),.004)
        if(suv&&['outback','forester','cx50','explorer','highlander'].includes(id)){
          const path=seq(24,t=>cabinTop(mix(top+.088,end-.09,t),s*.87))
          bead(black,path.map(([x,y,z])=>[x,y+.023,z]),.022)
        }
      }
    }
  }
  if(suv){
    begin('Liftgate roof extension and stop light',[.79,1.02,0])
    const z=cabinSide(1,end,1)[2]
    const h=rail(end)
    box(paint,end+.054,h,0,.195,.04,z*1.99,.018)
    box(black,end+.114,h-.024,0,.066,.02,z*1.86,.01)
    box(material('Brake lens',0xa40917),end+.146,h-.019,0,.006,.02,.37)
  }
  const args={...kit,...colors,front,rear,axis,W,H,id,v,st,base,low,ground,deck,belt,width,zSide,suv,coupe,lid,short}
  fascia(args)
  interior(args)
  finish()
  formBody(panels,{...args,config,radiusX})
}
