import {BufferGeometry,Float32BufferAttribute} from 'three'
import {mix,seq} from '../cars/bodyKit.js'

// MY24 US SE. Approximate the alternating cast paddles and inset spokes
// from wheel photos. The chassis supplies the barrel, fasteners and hub.
export function palisadeWheel({wheel,B,lip,color,radial}){
  const positions=[],indices=[]
  function strip(rows){
    const n=rows[0].length
    let i=positions.length/3
    for(const row of rows)for(const point of row)positions.push(...point)
    for(let k=1;k<rows.length;k++,i+=n)for(let j=i;j<i+n-1;j++){
      indices.push(j,j+n,j+1,j+1,j+n,j+n+1)
    }
  }
  for(let i=0;i<10;i++){
    const a=i*Math.PI/5,wide=i%2
    // Radius, angular half width, face depth. Leave room for the caliper
    // behind the dish and roll the shoulders back into the outer lip.
    const sections=[[.071,.235,.068],[.099,wide?.183:.158,.086],
      [B-.025,wide?.151:.083,lip+.005],[B-.009,wide?.158:.122,lip]]
    const row=(f,d)=>sections.map(([r,w,z])=>radial(r,a+f*w,z-d))
    const left=row(-1,.005),right=row(1,.005),backL=row(-1,.018),backR=row(1,.018)
    const face=wide?[left,row(-.89,0),row(.89,0),right]
      :[left,row(-.8,0),row(-.49,0),row(-.36,.004),row(.36,.004),row(.49,0),row(.8,0),right]
    // Separate strips keep the cast sides sharp without a bevelled extrusion.
    for(const profile of [face,[backL,left],[right,backR],[backR,backL]]){
      strip(sections.map((_,k)=>profile.map(line=>line[k])))
    }
  }
  const g=new BufferGeometry()
  g.setAttribute('position',new Float32BufferAttribute(positions,3))
  g.setIndex(indices)
  g.computeVertexNormals()
  wheel.put(g,color)
}

// Photo-derived contours in the bumper's normalized width and height.
export function palisadeGrille({skin,at,metal,shadow,trim}){
  const face=(u,t,d)=>at(u*(.598+.087*Math.max(0,t-.62)/.38),mix(.314,.97,t),d)
  skin(shadow,seq(10,k=>seq(20,f=>face(2*f-1,k,.018))))
  // Fold the upper edge of each cell to catch the studio light.
  for(let i=0;i<8;i++)for(let j=0;j<7;j++){
    const t=i/8,u=(j-3)*2/7
    skin(metal,[[.17,.019],[.42,.03],[.85,.022]].map(([v,d])=>
      [-1,-.68,.68,1].map(h=>face(u+h*.14,t+(v+.13*Math.abs(h)**4)/8,d))))
  }
  for(let j=1;j<7;j++){
    const u=2*j/7-1
    skin(metal,seq(8,t=>[face(u-.012,t,.025),face(u+.012,t,.027)]))
  }
  // Satin lower surround steps up over a second, narrower intake.
  skin(trim,seq(24,k=>{
    const u=2*k-1,h=Math.max(0,Math.min(1,(Math.abs(u)-.62)*8))
    return [at(u,.08+.042*h,.025),at(u,.292-.099*h,.026)]
  }))
  skin(shadow,seq(4,t=>seq(16,k=>at((2*k-1)*(.64-.024*(1-t)**3),.101+.161*t,.031))))
  for(const t of [.151,.211])skin(metal,seq(16,k=>[at(1.24*k-.62,t,.034),at(1.24*k-.62,t+.015,.036)]))
}

export function palisadeRear({skin,at,metal,trim,seal,red,panel,mark}){
  const band=(mat,a,b,y,h,d)=>skin(mat,seq(16,k=>[at(mix(a,b,k),y,d),at(mix(a,b,k),y+h,d)]))
  band(seal,-.358,.358,.408,.248,.016)
  band(trim,-.187,.187,.437,.194,.024)
  band(metal,-.38,.38,.655,.024,.024)
  band(seal,-.997,.997,.095,.203,.022)
  skin(trim,seq(22,k=>{
    const u=k*2-1
    return [at(u*.728,-.013,.032),at(u*.792,.137,.034)]
  }))
  band(red,-.719,.719,.169,.038,.029)
  for(const q of [-1,1]){
    band(trim,q*.488,q*.564,.167,.042,.033)
    band(trim,q*.779,q*.985,.214,.032,.029)
  }
  const [x0,y0]=at(0,.866,.024),size=.174/2400
  const [outline,...holes]=mark.map(points=>points.slice(0,-1))
  panel(trim,outline,(u,h,d)=>[x0+d,y0+h*size,-u*size],.003,holes)
}

export function palisadeLamp({skin,at,q,head,x,belt,low,zSide,black,crystal,light,indicator,red,trim}){
  const front=(u,t,d)=>{
    const p=at(q*u,t,d)
    p[2]=q*u*zSide(x,.68)
    return p
  }
  const lens=(mat,a,b,y,h,d)=>skin(mat,seq(4,t=>[front(a,y+h*t,d),front(b,y+h*t,d)]))
  const wing=(f,t,d)=>{
    const X=x+(head?.34:-.223)*f
    return [X,mix(low,belt(X),t),q*(zSide(X,t)+d)]
  }
  if(head){
    // Thin segmented brow separate from the vertical running light and projectors.
    skin(black,seq(4,t=>[at(q*(.622+.06*t),.774+.19*t,.021),
      at(q,.823+.136*t,.021),...seq(8,f=>wing(f,.823+.129*f+.136*t*(1-.89*f),.007))]))
    for(let i=0;i<4;i++){
      const u=.679+i*.075,y=.801+.014*i
      skin(crystal,[[at(q*u,y,.029),at(q*(u+.063),y+.013,.029)],
        [at(q*u,y+.095,.029),at(q*(u+.063),y+.108,.029)]])
    }
    lens(black,.716,.917,.334,.368,.02)
    skin(light,seq(6,t=>{
      const u=.848-.023*(2*t-1)**6
      return [front(u,.347+.347*t,.03),front(u+.044,.347+.347*t,.03)]
    }))
    for(const y of [.366,.476,.586])lens(crystal,.732,.819,y,.086,.029)
    skin(indicator,seq(5,k=>[wing(.14+.45*k,.729,.012),wing(.14+.45*k,.756,.012)]))
  }else{
    skin(black,seq(7,t=>[front(.763,.37+.554*t,.021),at(q,.37+.554*t,.021),
      ...seq(6,f=>wing(f,.37+.554*t+.461*Math.max(0,(f-.33)/.67)*(1-t),.007))]))
    skin(trim,seq(8,t=>{
      const u=.72+.07*(2*t-1)**4
      return [front(u,.37+.554*t,.025),front(u+.044,.37+.554*t,.027)]
    }))
    // Rounded end caps follow the inboard satin surround.
    for(const [lo,hi,upper] of [[.393,.568,false],[.587,.903,true]]){
      skin(red,seq(upper?10:6,k=>{
        const t=mix(lo,hi,k),u=.778+.064*((t-.647)/.277)**4
        const d=upper?.031+.005*Math.sin(5*Math.PI*k)**2:.031
        return [front(u,t,d),front(.968,t,d)]
      }))
    }
    for(let k=0;k<4;k++)lens(trim,.829,.943,.411+.036*k,.028,.034)
    skin(red,seq(6,k=>[wing(k,.843+.035*k,.012),wing(k,.914,.012)]))
    skin(red,seq(5,k=>[wing(.279*k,.392+.063*k,.012),wing(.279*k,.855,.012)]))
  }
}
