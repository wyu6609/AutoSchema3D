// A molded cover sits over the steel rim. The five swept black inserts
// alternate with silver turbine faces around the five fasteners.
export function altimaCover({wheel,B,lip,radial,color,Z}){
 const dark=0x1a1b21
 wheel.disk(dark,[0,0,.035],Z,B-.016,.009,50)
 for(let i=0;i<5;i++){
   const a=(i+.5)*2*Math.PI/5
   for(let j=-2;j<=2;j++){
     const base=radial(.067,a+.056*j,.052)
     const bend=radial(.118,a+.061*j+.071,lip-.009)
     const end=radial(B-.005,a+.058*j+.137,lip)
     wheel.bar(color,base,bend,.017,.013)
     wheel.bar(color,bend,end,.023,.014)
   }
   for(let j=0;j<3;j++)wheel.bar(dark,radial(.079,a-.194+.068*j,.061),
     radial(B-.006,a-.218+j*.071,lip+.002),.017,.012)
 }
 wheel.disk(color,[0,0,.065],Z,.026,.005,24)
 wheel.bar(dark,[-.021,0,.069],[.021,0,.069],.006,.004)
}
