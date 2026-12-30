import {mix,seq} from './bodyKit.js'

// The X6 and G90 stampings turn down from the deck to the number plate.
// Follow the measured shut lines and leave the bumper and outer shoulders
// on the shell. Each point is a half-width on the tail and road height.
export function splitBmwTail({skin,paint,trim,tail,onDoor},outline,base,span){
  const rows=[]
  for(let i=1;i<outline.length;i++){
    const [x,y]=outline[i-1],[u,h]=outline[i]
    const n=Math.ceil((h-y)/.02)
    for(let j=i===1?0:1;j<=n;j++)rows.push([mix(x,u,j/n),Math.min(1,(mix(y,h,j/n)-base)/span)])
  }
  const [foot,cut]=rows[0]
  const band=(a,b,v,n)=>seq(n,t=>tail(mix(a,b,t),v))
  skin(paint,seq(26,t=>{
    const v=mix(.083,cut,t)
    return [...band(-1,-foot,v,18),...band(-foot,foot,v,48).slice(1),...band(foot,1,v,18).slice(1)]
  }))
  for(const s of [-1,1]){
    skin(paint,rows.map(([w,v])=>s>0?band(w,1,v,18):band(-1,-w,v,18)))
    skin(trim,rows.map(([w,v])=>[tail(s*w,v),tail(s*w,v,-.045)]))
  }
  onDoor('hatch',()=>{
    skin(paint,rows.map(([w,v])=>band(-w,w,v,48)))
    skin(trim,seq(48,t=>{
      const u=foot*(2*t-1)
      return [tail(u,cut),tail(u,cut,-.037)]
    }))
  })
}
