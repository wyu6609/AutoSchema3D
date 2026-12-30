import {forwardLook,lookAround} from './driverView.js'
import {home} from './catalog.js'

const clamp=(n,min,max)=>Math.min(max,Math.max(min,n))

export function createControls(canvas, state, paint, select, cancelSpin) {
  const touches=new Map()
  let drag=false, distance=0
  const span=()=>{
    const [a,b]=[...touches.values()]
    return Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)
  }
  function zoom(factor) {
    if(state.look)state.look.zoom=clamp(state.look.zoom*factor,.85,2.3)
    else state.orbit.zoom=clamp(state.orbit.zoom*factor,.45,5)
    paint()
  }
  function rotate(dx,dy) {
    if(state.look){
      lookAround(state.look,dx,dy)
      return paint()
    }
    state.orbit.yaw -= dx * .34
    state.orbit.pitch=clamp(state.orbit.pitch+dy*.26,-76,78)
    paint()
  }
  function reset() {
    if(state.look){
      state.look=forwardLook()
      return paint()
    }
    state.orbit=home(state.mode,state.film)
    select(null)
    cancelSpin()
    paint()
  }
  canvas.onpointerdown=e=>{
    if(!state.ready || e.button!==0)return
    canvas.dataset.orbit=''
    canvas.setPointerCapture(e.pointerId)
    touches.set(e.pointerId,e)
    if(touches.size===1)drag=false
    if(touches.size===2){distance=span();drag=true}
    if(!state.look)cancelSpin()
  }
  canvas.onpointermove=e=>{
    const last=touches.get(e.pointerId)
    if(!last)return
    const x=e.clientX-last.clientX,y=e.clientY-last.clientY
    if(!drag&&Math.hypot(x,y)<4)return
    drag=true
    touches.set(e.pointerId,e)
    if(touches.size===2){
      const next=span()
      if(distance&&next)zoom(next/distance)
      distance=next
    }else rotate(x,y)
  }
  canvas.onpointercancel=canvas.onlostpointercapture=e=>touches.delete(e.pointerId)
  canvas.onpointerup=e=>{
    if(!touches.delete(e.pointerId)||drag||state.look||state.film||!state.ready)return
    const bounds=canvas.getBoundingClientRect()
    const x=(e.clientX-bounds.left)/bounds.width*2-1
    const y=1-(e.clientY-bounds.top)/bounds.height*2
    select(state.viewer.pick(x,y,state.lang))
  }
  canvas.onwheel=e=>{
    e.preventDefault()
    zoom(Math.exp(-.0012*e.deltaY))
  }
  // A keyboard focus ring must not follow the user into a pointer drag.
  canvas.onblur=()=>{delete canvas.dataset.orbit}
  canvas.onkeydown=e=>{
    delete canvas.dataset.orbit
    const directions={ArrowLeft:[28,0],ArrowRight:[-28,0],ArrowUp:[0,30],ArrowDown:[0,-30]}
    if(directions[e.key])rotate(...directions[e.key])
    else if(e.key==='Home')reset()
    else if('+-='.includes(e.key))zoom(e.key==='-'?.8:1.25)
    else return
    e.preventDefault()
  }
  return {zoom,reset}
}
