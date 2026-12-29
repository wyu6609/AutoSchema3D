import {bodyKit} from './bodyKit.js'

// 2026 Sport Touring Hybrid AWD. 106.3-inch wheelbase, 235/55 R19,
// 184.8-inch overall length. Stations are in metres from the axle midpoint.
const belt=x=>x<-.913 ? 1.096+.105*(x+.913) : 1.096+.017*(x+.913)
const base=-.913,deck=2.095,roofFront=-.265,roofEnd=1.713
const roofCurve=x=>{
  if(x<roofFront)return 1.096+(x-base)*.733+.031*Math.sin(Math.PI*(x-base)/(roofFront-base))
  if(x>roofEnd)return 1.585-(x-roofEnd)*1.146
  const u=(x-roofFront)/(roofEnd-roofFront)
  return 1.571+.014*u+.039*Math.sin(Math.PI*u)**.72
}
const windowWidth=(x,y)=>.8745-.272*(y-belt(x))-.048*Math.max(0,x-1.49)
const roofWidth=x=>windowWidth(x,roofCurve(x))
const glassLine=x=>belt(x)+.016+.121*Math.max(x-1.225,0)
const windows=[
  [[base,1.114],[-.787,1.197],[-.622,1.323],[-.41,1.471],[-.318,1.515],[-.219,1.545],[.117,1.565]],
  [[.219,1.565],[.512,1.573],[.802,1.573],[1.069,1.57],[1.307,1.556],[1.49,1.531],
    [1.613,1.45],[1.715,1.304],[1.744,1.248]]
]
// The CR-V has a nearly horizontal shoulder over a wide recessed lower
// door. The raised lip ahead of the rear arch remains above the cladding.
function doorSection(x,y,sill){
  const t=(x+.912)/1.824
  const fold=sill+.141+.048*t+.045*t**4
  const relief=.01*Math.sin(Math.PI*t)**2
  return [[sill,-.037],[sill+.035,-.018],[fold-.04,-.005],[fold-.013,-.004],
    [fold,-.012],[fold+.029,-.025-relief],[fold+.108,-.023-relief],
    [y-.328,-.012-relief],[y-.204,-.005],[y-.132,0],[y-.094,.007],
    [y-.079,.009],[y-.058,-.004],[y-.016,-.035],[y,-.047]]
}
function hoodCrown(a,u){
  const edge=.741+.05*u
  return (1-a*a)*.03+.023*Math.exp(-(((a-edge)/.084)**2))-
    .009*Math.exp(-(((a-edge+.123)/.096)**2))
}
const spec={suv:true,color:0xf2f2ef,axis:1.35,tire:.371,arch:.428,front:-2.284,rear:2.372,
  doorSection,hoodCrown,height:1.689,
  roof:1.669,floor:.37,base,deck,belt,roofFront,roofEnd,roofCurve,windowWidth,roofWidth,glassLine,windows}

export function body({part,profile}){
  const {begin,finish,panel,wrap,honey,box,rod,bead,skin,line,loop,seq,sides,label,nose,tail,
    sidePoint,paint,trim,black,dark,satin,gun,alloy,lens,red,led,amber,white}=bodyKit({part,profile},spec)
  function emblem(at,y,w){
    const face=(z,h,d=0)=>at(z,y+h,.039+d)
    const b=w*.377
    panel(black,[[-w*.5,b],[w*.5,b],[w*.425,-b],[-w*.425,-b]],face,.003)
    loop(alloy,(z,h)=>face(z,h,.004),0,0,w*.495,b,.005,.49)
    for(const s of sides)line(alloy,[[s*w*.282,b*.87],[s*w*.208,-.003],[s*w*.215,-b*.884]],face,.006,.007)
    line(alloy,[[-.187*w,0],[.187*w,0]],face,.008,.008)
  }

  begin('Hybrid sport mesh grille',[-1.102,.218,0])
  const grille=[[-.537,.957],[-.463,.665],[-.412,.639],[.412,.639],[.463,.665],[.537,.957]]
  wrap(dark,grille,nose,.013,.026)
  // Three staggered courses of bevelled open links with raised diagonal facets.
  for(let row=0;row<3;row++){
    const y=.707+.098*row
    for(let j=-2;j<=2;j++){
      const z=(j+(row===1?.5:0))*.191
      if(Math.abs(z)>.41)continue
      const link=[[-.115,0],[-.057,.053],[.05,.053],[.115,0],[.057,-.053],[-.05,-.053],[-.115,0]]
      skin(black,[[1,.016],[1,.027],[.84,.033],[.71,.018]].map(([r,d])=>
        link.map(([u,v])=>nose(z+r*u,y+r*v,d))))
      for(const sign of sides){
        const facet=(u,v,d)=>nose(z+sign*u,y+sign*v,d)
        wrap(trim,[[-.094,.002],[-.047,.043],[.044,.043],[-.009,.031]],facet,.034,.01,2)
        line(gun,[[-.094,.002],[-.047,.043],[.044,.043]],facet,.035,.0025)
      }
    }
  }
  line(black,[...grille,grille[0]],nose,.024,.015)
  line(black,[[-.83,.976],[-.55,.965],[0,.964],[.55,.965],[.83,.976]],nose,.019,.014)
  emblem(nose,.814,.179)
  rod(lens,nose(0,.693,.026),nose(0,.693,.034),.014)

  begin('Sport bumper and lower intake',[-1.191,-.286,0])
  wrap(dark,[[-.464,.502],[.464,.502],[.587,.315],[-.587,.315]],nose,.021,.026)
  honey(nose,.348,.475,.497,.423,.028,.055)
  line(trim,[[-.735,.324],[-.564,.301],[0,.297],[.564,.301],[.735,.324]],nose,.021,.024)
  for(const s of sides){
    const face=(z,y,d)=>nose(z*s,y,d)
    const port=[[.425,.494],[.61,.497],[.712,.355],[.68,.326],[.499,.327],[.464,.353],[.425,.494]]
    wrap(black,port.slice(1),face,.023)
    line(alloy,port,face,.027,.012)
    for(let i=0;i<5;i++){
      const y=.36+i*.025
      line(gun,[[.506-i*.014,y],[.635-i*.016,y]],face,.025,.005)
    }
    wrap(black,[[.705,.392],[.799,.425],[.822,.608],[.845,.676],[.855,.657],
      [.856,.355],[.711,.334]],face,.024,.027)
    line(trim,[[.708,.392],[.814,.423],[.824,.536],[.84,.636]],face,.028,.008)
    line(trim,[[.682,.403],[.814,.424]],face,.027,.019)
    wrap(paint,[[.431,.63],[.711,.651],[.822,.625],[.739,.606],[.395,.59]],face,.018,.033)
  }
  // Roll the lower corner into the side trim instead of terminating
  // abruptly on the front plane below the marker.
  for(const s of sides){
    const face=(x,y,d)=>sidePoint(s,x,y,d)
    wrap(trim,[[-2.036,.312],[-2.031,.539],[-1.991,.416],[-1.927,.376],
      [-1.779,.365],[-1.78,.293]],face,.011,.022)
    line(black,[[-2.029,.401],[-1.997,.383],[-1.91,.361],[-1.798,.353]],face,.014,.006)
  }
  for(const s of sides){
    begin(label(s)+' LED headlamp',[-.982,.369,.673*s])
    const face=(z,y,d)=>nose(z*s,y,d)
    const wing=(x,y,d)=>sidePoint(s,x,y,d)
    wrap(black,[[.494,.962],[.857,.972],[.857,.874],[.515,.831],[.473,.906]],face,.022,.025)
    for(let i=0;i<4;i++){
      const u=.529+i*.078,v=.869+i*.007
      wrap(gun,[[u,v],[u+.067,v+.009],[u+.069,.929],[u+.006,.931]],face,.027)
      line(lens,[[u+.013,.92],[u+.056,.914]],face,.03,.014)
      line(white,[[u+.021,.918],[u+.049,.914]],face,.033,.005)
    }
    line(white,[[.519,.949],[.702,.95],[.855,.958]],face,.032,.009)
    wrap(black,[[-2.081,.966],[-1.734,1.008],[-1.809,.925],[-2.078,.865]],wing,.011,.026)
    line(white,[[-2.075,.953],[-1.77,.996]],wing,.017,.007)
    line(amber,[[-1.841,.964],[-1.773,.975]],wing,.016,.009)
  }

  begin('Liftgate garnish and hybrid badge',[1.094,.452,0])
  const garnish=[[-.801,1.125],[0,1.102],[.801,1.125]]
  line(paint,garnish,tail,.015,.019)
  emblem(tail,1.094,.132)
  wrap(trim,[[-.205,.846],[.205,.846],[.178,.664],[-.178,.664]],tail,.012)
  box(satin,2.358,.753,0,.018,.144,.294,.008)
  box(black,2.363,.848,0,.021,.028,.151,.011)
  for(const s of sides){
    line(trim,[[.752*s,.547],[.671*s,.675],[.668*s,.969]],tail,.014,.004)
    for(let i=0;i<4;i++)line(satin,[[(.374+i*.042)*s,.694],[(.396+i*.042)*s,.694]],tail,.017,.009)
  }
  for(const s of sides){
    begin(label(s)+' vertical tail lamp',[.855,.46,s*.685])
    const face=(u,v,d)=>tail(u*s,v,d)
    const side=(x,y,d)=>sidePoint(s,x,y,d)
    const path=[[.274,1.062],[.856,1.108],[.856,.96],[.384,.96],[.338,.979]]
    wrap(black,path,face,.017)
    wrap(red,[[.322,1.054],[.856,1.097],[.856,.969],[.389,.969]],face,.023)
    line(led,[[.363,1.034],[.651,1.059],[.85,1.08]],face,.026,.011)
    for(let i=0;i<3;i++){
      const u=.392+i*.067
      line(led,[[u,.99],[u+.036,1.025]],face,.028,.011)
    }
    line(alloy,[[.694,1.007],[.806,1.017]],face,.029,.013)
    wrap(red,[[1.788,1.115],[2.18,1.124],[2.18,.957],[1.941,1.003]],side,.012,.027)
    line(led,[[1.848,1.102],[2.173,1.086]],side,.021,.011)
    // The three rising blades end in a point below the spoiler.
    const blade=(u,t,d=0)=>{
      const x=1.739+.356*t,w=.034+.057*t
      return [x+u*w+d,roofCurve(x),s*(roofWidth(x)+.029+.011*t-u*w*.53+d)]
    }
    const ribbon=(m,u,v,t0,t1,d)=>skin(m,seq(15,f=>{
      const t=t0+f*(t1-t0)
      return [blade(u,t,d),blade(v,t,d)]
    }))
    ribbon(black,-1,1.18,0,1,.001)
    ribbon(red,-.62,.88,.06,1,.006)
    for(let i=0;i<3;i++)ribbon(led,-.5+i*.49,-.32+i*.49,.1+i*.07,.965,.011)
    for(const edge of [-1,1.18])skin(black,seq(12,t=>[blade(edge,t),blade(edge,t,-.065)]))
  }
  begin('Rear spoiler and high brake light',[.711,.97,0])
  skin(paint,[[1.645,1.59],[1.743,1.612],[1.873,1.606],[1.882,1.572],[1.767,1.552]]
    .map(([x,y])=>seq(22,t=>[x,y+.039*(1-(2*t-1)**2),.734*(2*t-1)])))
  box(led,1.885,1.609,0,.016,.022,.381,.009)
  begin('Rear valance and finishers',[1.221,-.332,0])
  wrap(trim,[[-.85,.535],[.85,.535],[.85,.305],[-.85,.305]],tail,.015,.021)
  wrap(satin,[[-.746,.453],[.746,.453],[.806,.307],[-.806,.307]],tail,.018)
  for(const s of sides){
    const face=(u,v,d)=>tail(u*s,v,d)
    const outline=[[.523,.363],[.735,.363],[.776,.283],[.551,.283],[.523,.363]]
    wrap(black,outline.slice(1),face,.027)
    line(alloy,outline,face,.031,.009)
    line(red,[[.534,.505],[.694,.516]],face,.031,.012)
  }
  finish()
}
