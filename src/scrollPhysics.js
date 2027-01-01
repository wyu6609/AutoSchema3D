// All distances are in cars, velocity in cars/second. One value drives both surfaces.
export const clamp=(x,min,max)=>Math.max(min,Math.min(max,x))
const drag=4.35,limit=.42,stiffness=.55
export const bound=(p,last)=>clamp(p,0,last)
export function resist(p,last){
  const edge=bound(p,last),extra=p-edge
  return edge+extra*stiffness/(1+Math.abs(extra)*stiffness/limit)
}
// Invert resistance when the user catches a spring halfway back.
export function unresist(p,last){
  const edge=bound(p,last),extra=p-edge
  return edge+extra/(stiffness*Math.max(.03,1-Math.abs(extra)/limit))
}
export function release(p,v,last){
  const projected=Math.round(p+v/drag)
  if(last===undefined)return {p,v,target:projected,coast:Math.abs(v)>2.25}
  const target=bound(projected,last)
  return {p,v,target,coast:Math.abs(v)>2.25&&p>=0&&p<=last}
}
// Exact exponential decay followed by a damped spring. Integrate in small
// slices only to catch the instant we cross either end of the list.
export function advance(state,elapsed,last){
  let {p,v,target,coast}=state
  while(elapsed>0){
    const dt=Math.min(1/120,elapsed)
    elapsed-=dt
    if(coast){
      const decay=Math.exp(-drag*dt)
      p+=v*(1-decay)/drag
      v*=decay
      if(last!==undefined&&(p<=0||p>=last)){
        target=p<=0?0:last
        v=clamp(v*.48,-6,6)
        coast=false
      }else if(Math.abs(v)<2.25||v*(target-p)<=0)coast=false
    }else{
      const edge=last!==undefined&&(target===0||target===last)
      const w=edge?20:18, damping=edge ? .98 : .89
      const a=damping*w,b=Math.sqrt(w*w-a*a)
      const x=p-target,y=(v+a*x)/b
      const cos=Math.cos(b*dt),sin=Math.sin(b*dt),decay=Math.exp(-a*dt)
      const offset=decay*(x*cos+y*sin)
      v=decay*b*(y*cos-x*sin)-a*offset
      p=target+offset
    }
  }
  const done=!coast&&Math.abs(p-target)<.0007&&Math.abs(v)<.018
  return done?{p:target,v:0,target,coast:false,done}:{p,v,target,coast,done}
}
// Estimate the last 90 ms rather than trusting one pointer event. Holding a
// dragged car still before lifting cancels the flick.
export function sample(d,x,t){
  const points=d.samples
  if(t===points.at(-1)?.t)points.pop()
  points.push({x,t})
  while(points.length>2&&points[1].t<t-90)points.shift()
}
export function velocity(d){
  const a=d.samples[0],z=d.samples.at(-1)
  if(!a||z.t<=a.t||z.t-d.lastMotion>90)return 0
  const dt=Math.max(16,z.t-a.t)
  const rest=clamp(1-(z.t-d.lastMotion-24)/66,0,1)
  const v=(a.x-z.x)/d.unit*1000/dt*rest
  const max=d.strip?16:8.5
  return clamp(v,-max,max)
}
