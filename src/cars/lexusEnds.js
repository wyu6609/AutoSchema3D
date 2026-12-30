import {seq,mix,spline,material} from './bodyKit.js'
const sides=[-1,1]
const name=s=>s>0?'Left':'Right'
const lift=([x,y,z],d)=>[x,y+d,z]
const blend=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t))

export function lexusBadge({bead},mat,at,r){
  bead(mat,seq(36,t=>at(Math.cos(t*Math.PI*2)*r,.727*Math.sin(t*Math.PI*2)*r)),.059*r)
  bead(mat,[[.173,.724],[-.367,-.134],[-.397,-.25],[-.286,-.337],[.809,-.337]]
    .map(([u,v])=>at(u*r,v*r)),r*.086)
}

function spindle(b,m,face,uv,suv){
  const {skin,bead,rod,begin}=b
  const {optic,black,chrome,cladding}=m
  const alloy=material('Machined grille fins',suv?0x414853:0x5d626a,.618,.256)
  const width=spline(suv?[[0,.656],[.24,.529],[.517,.376],[.625,.34],[.898,.409],[1,.456]]:
    [[0,.643],[.283,.519],[.65,.352],[.73,.331],[.886,.368],[1,.444]])
  const at=(s,t,d=0)=>face(s*width(t),uv(t),.015+d)
  begin('Spindle grille and surround',[-.843,.117,0])
  skin(optic,seq(49,u=>seq(39,t=>at(2*u-1,t))))
  for(const s of sides)bead(suv?cladding:chrome,seq(32,t=>at(s,t,.009)),.009)
  for(const t of [0,1])bead(suv?black:chrome,seq(36,u=>at(2*u-1,t,.009)),.007)
  // Strips form paired arrows on NX and a woven hourglass pattern on LS.
  for(const s of sides){
    for(let j=0;j<(suv?10:17);j++){
      const line=(t,k)=>{
        const u=(j+.5)/(suv?10:17)
        const q=suv?.018*Math.sin(14*t):.013*Math.sin(33*t)
        return at(s*(u+q+k),t,.016)
      }
      skin(alloy,seq(47,t=>[line(t,.011),line(t,-.011)]))
    }
    for(let j=0;j<(suv?15:24);j++){
      const t=(j+1)/(suv?16:25)
      const cross=(u,d)=>at(u*s,t+(suv?.039:.022)*(Math.abs(Math.cos(u*(suv?10:17)*Math.PI))-.5)+d,.021)
      skin(alloy,seq(57,u=>[cross(u,0),cross(u,.012)]))
    }
  }
  const [x,y]=at(0,suv?.648:.695,.037),r=suv?.092:.081
  const enamel=material('Hybrid emblem backing',0x122e46,.44,.196)
  const oval=(u,t,d)=>[x+d,y+r*.757*Math.sin(6.283*t)*u,r*Math.cos(6.283*t)*u]
  skin(enamel,seq(41,t=>[oval(0,t,0),oval(1,t,0),oval(1,t,.031)]))
  lexusBadge(b,chrome,(u,v)=>[x-.007,y+v,u],r)
  rod(black,[x+.013,y-.092,0],[x+.003,y-.092,0],.014,16)
}

export function lexusEnds(b,m,shape,{suv}){
  const {begin,box,bead,skin,rod}=b
  const {paint,black,cladding,gasket,chrome,led,optic,brake,red}=m
  const {f,r,fx,rx,base,end,deck,belt,roof,width,sill}=shape
  const roll=spline([[sill,.039],[sill+.05,.008],[.421,.064],[.559,.011],[.702,.026],[belt(fx),.104]])
  const edge=suv?.936:.769
  const face=(v,q,h=0)=>{
    const u=Math.abs(v),y=mix(sill,mix(edge,belt(fx),u*u),q)
    return [mix(f+roll(y),fx,u**2.66)-h*(1-u**3),y,Math.sign(v)*(width(fx,y)*(1.327*u-.327*u**3)+h*u)]
  }
  begin('Front bumper and intake ducts',[-.68,-.12,0])
  skin(paint,seq(75,u=>seq(41,t=>face(2*u-1,t))))
  skin(suv?cladding:paint,seq(72,u=>{
    const v=u*2-1
    return [face(v,.127,.011),face(v,0,.014),lift(face(v,0,.017),-.018),lift(face(v,0,-.055),-.046),[fx,sill-.031,0]]
  }))
  for(const s of sides){
    const vent=(t,u,h=.014)=>face(s*mix(.578-.066*t,.871+.069*t,u),.157+.448*t+.084*u,h)
    skin(gasket,seq(27,t=>seq(16,u=>vent(t,u))))
    for(let j=1;j<6;j++)bead(black,seq(18,u=>vent(j/6,u,.022)),.007)
    bead(suv?black:chrome,seq(23,t=>vent(t,.919,.023)),.01)
    bead(chrome,seq(23,t=>vent(.038,t,.023)),.01)
    if(suv)bead(led,seq(17,t=>vent(.328,t*.467+.247,.032)),.008)
  }
  spindle(b,m,face,t=>mix(.063,.997,t),suv)
  const hood=(t,v)=>{
    const p=blend(face(.852*v,1),roof(base,v),t)
    const rib=Math.exp(-(((Math.abs(v)-.553-.214*t)/.067)**2))
    return lift(p,Math.sin(Math.PI*t)*(.056+.03*rib))
  }
  begin('Hood and pressed reinforcement',[-.75,.912,0])
  skin(paint,seq(41,t=>seq(54,u=>hood(t,2*u-1))))
  skin(gasket,seq(29,t=>seq(28,u=>lift(hood(t,2*u-1),-.012))))
  for(const s of sides){
    skin(paint,seq(31,t=>[hood(t,s),lift(hood(t,s),-.012)]))
    bead(gasket,seq(26,t=>hood(t,s)),.003)
  }
  for(const s of sides){
    begin(name(s)+' front shoulder',[-.41,.377,s*.863])
    skin(paint,seq(34,t=>{
      const x=mix(fx,base,t),out=[x,belt(x),s*width(x,belt(x))]
      return seq(16,u=>{
        const edge=face(s*mix(.852,1,u),1),chord=blend(face(s*.852,1),face(s,1),u)
        return blend(hood(t,s),out,u).map((v,i)=>v+(edge[i]-chord[i])*(1-t))
      })
    }))
    skin(cladding,seq(22,t=>[lift(hood(t,s),-.021),[mix(fx,base,t),.358,s*.616]]))
    begin(name(s)+' triple beam LED headlight',[-.864,.379,s*.636])
    const lens=(t,q,h=.016)=>{
      if(t<=.732){
        const u=t/.732
        return face(s*mix(.38,1,u),.818-.081*Math.sin(u*3.142)+.071*u+q*(.044+.164*Math.sin(u*2.68)),h)
      }
      const u=(t-.732)/.268,x=mix(fx,suv?-1.628:-1.686,u)
      const y=mix(belt(fx)-.071+.069*q,suv?1.017:.912,u)
      return [x,y,s*(width(x,y)+h)]
    }
    skin(optic,seq(54,t=>seq(10,u=>lens(t,u))))
    for(const t of [.237,.352,.467]){
      rod(chrome,lens(t,.652,.016),lens(t,.652,.029),.027,16)
      rod(black,lens(t,.652,.029),lens(t,.652,.032),.022,16)
      rod(led,lens(t,.652,.032),lens(t,.652,.034),.013,14)
    }
    bead(chrome,seq(25,t=>lens(t,.973,.023)),.005)
    bead(led,seq(39,t=>lens(t,t<.204?.72-2.8*t:.15,.026)),.009)
  }

  const top=belt(rx),low=suv?.658:.706
  const back=(v,y,h=0)=>{
    const u=Math.abs(v)
    return [mix(r-.028-.036*(y-.54)**2,rx,u**2.89)+h*(1-u**3),y,Math.sign(v)*(width(rx,y)*(1.35*u-.35*u**3)+h*u)]
  }
  const band=(mat,l,h,y,z,d=0)=>skin(mat,seq(47,t=>seq(14,u=>back(mix(l,h,t),mix(y,z,u),d))))
  begin('Rear bumper and valance',[.632,-.104,0])
  band(suv?cladding:paint,-1,1,sill,.414)
  band(paint,-1,1,.414,low)
  band(gasket,-.69,.69,sill,.322,.009)
  for(const s of sides){
    band(paint,s*.61,s,low,top)
    skin(paint,seq(21,t=>[back(s*mix(.61,1,t),top),roof(deck,s),[deck,belt(deck),s*width(deck,belt(deck))]]))
    bead(red,seq(17,t=>back(s*(.566+.273*t),.458+.057*t,.015)),.011)
    if(!suv){
      band(black,s*.428,s*.677,.242,.318,.017)
      for(const y of [.242,.318])bead(chrome,seq(16,t=>back(s*mix(.428,.677,t),y,.026)),.006)
    }
  }
  if(suv){
    box(black,r-.015,.547,0,.033,.158,.408,.013)
    box(chrome,r+.003,.547,0,.006,.132,.391,.003)
  }
  const h=top-(suv?.073:.095)
  const lamp=(l,u)=>{
    band(optic,l,u,h-.077,h+.028,.008)
    band(red,l,u,h-.029,h+.022,.015)
    bead(brake,seq(31,t=>back(mix(l,u,t),h+.006,.022)),.007)
  }
  for(const s of sides){
    begin(name(s)+' rear lamp',[.657,.284,.631*s])
    lamp(.61*s,s)
    const wing=(t,q,k)=>{
      const x=mix(suv?1.611:1.91,rx,t),y=h+.025+.042*(1-t)-q*(.009+.091*t)
      return [x,y,s*(width(x,y)+k)]
    }
    skin(red,seq(34,t=>seq(9,q=>wing(t,q,.009))))
    bead(brake,seq(24,t=>wing(t,.149,.018)),.008)
    bead(brake,seq(14,t=>wing(.853+t*.147,.147+.743*t,.018)),.008)
  }
  begin(suv?'Liftgate panel':'Trunk lid',[.54,.628,0])
  band(paint,-.61,.61,low,top)
  skin(paint,seq(56,t=>seq(18,q=>{
    const u=2*t-1
    return lift(blend(roof(deck,u),back(.61*u,top),q),.021*Math.sin(Math.PI*q))
  })))
  bead(gasket,seq(37,t=>roof(deck,2*t-1)),.003)
  if(suv){
    const letters=[
      [[0,1],[0,-1],[1.4,-1]],[[1.4,1],[0,1],[0,0],[1.1,0],[0,0],[0,-1],[1.4,-1]],
      [[0,1],[1.4,-1],[.7,0],[1.4,1],[0,-1]],[[0,1],[0,-.7],[.3,-1],[1.1,-1],[1.4,-.7],[1.4,1]],
      [[1.4,1],[.2,1],[0,.8],[0,.23],[.25,0],[1.2,0],[1.4,-.22],[1.4,-.78],[1.19,-1],[0,-1]]]
    for(const [i,paths] of letters.entries())bead(chrome,paths.map(([u,v])=>back((2-i)*.126+(.7-u)*.022,.939+.021*v,.011)),.0034)
    begin('Roof antenna',[.37,.705,0])
    b.panel(black,[[.923,1.608],[1.043,1.66],[1.091,1.594]],(x,y,z)=>[x,y,z-.016],.032)
    begin('Roof spoiler',[.47,.887,0])
    skin(paint,seq(44,t=>{
      const [x,y,z]=roof(end,2*t-1)
      return [[x-.064,y-.018,z],[x,y+.02,z],[x+.238,y-.001,z],[x+.224,y-.051,z],[x,y-.059,z]]
    }))
    box(brake,end+.238,roof(end,0)[1]-.025,0,.012,.022,.449,.006)
    begin('Liftgate LED tail light',[.62,.586,0])
    lamp(-.61,.61)
  }else{
    const [x]=back(0,.93)
    lexusBadge(b,chrome,(u,v)=>[x+.016,.941+v,-u],.067)
    box(black,x+.013,.804,0,.028,.134,.315,.011)
    box(chrome,x+.028,.804,0,.004,.113,.294,.002)
    bead(chrome,seq(35,t=>back(1.19*t-.595,.881,.025)),.008)
    begin('Trunk lamp and LED tail light',[.62,.586,0])
    for(const s of sides)lamp(.294*s,.61*s)
  }
}
