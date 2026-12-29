import {useEffect,useLayoutEffect,useRef,useState} from 'react'
import {pageDirection,releaseDirection,wheelPixels,wheelSteps,wrapIndex} from './carousel.js'

const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches
const translate=x=>'translate3d('+x+'px,0,0)'

// The track always ends at zero. React moves the selected car into the
// center slot, then we carry the pixel offset across that change of origin.
function stopTrack(node){
  const transform=getComputedStyle(node).transform
  const x=transform==='none'?0:new DOMMatrixReadOnly(transform).m41
  for(const a of node.getAnimations())a.cancel()
  node.style.transform=''
  return x
}
function settle(node,x){
  if(reduced()||Math.abs(x)<1)return
  const fraction=Math.min(1,Math.abs(x)/node.clientWidth)
  node.animate([{transform:translate(x)},{transform:translate(0)}],
    {duration:185+245*fraction,easing:'cubic-bezier(.22,.78,.2,1)'})
}

export function useCarousel(index,setIndex,count){
  const track=useRef(null),rail=useRef(null),gesture=useRef(null)
  const [page,remember]=useState({index,from:null})
  if(index!==page.index)remember({index,from:page.index})
  const {from}=page
  const direction=from===null?0:pageDirection(from,index,count)
  // Keep a distant outgoing car mounted until it leaves the viewport.
  const slots=[-1,0,1].map(offset=>({
    offset,at:direction&&offset===-direction?from:wrapIndex(index+offset,count)
  }))
  function move(step){
    setIndex(i=>wrapIndex(i+step,count))
  }
  useLayoutEffect(()=>{
    if(!direction)return
    const node=track.current,w=node.clientWidth
    const residual=stopTrack(node)
    const drag=gesture.current
    if(drag?.scrubbing){
      node.style.transform=translate(drag.offset)
    }else{
      const start=Math.max(-w,Math.min(w,direction*w+residual))
      settle(node,start)
    }
    if(from===wrapIndex(index-direction,count))return
    const restore=()=>remember(p=>p.index===index?{index,from:null}:p)
    const animation=node.getAnimations()[0]
    if(!animation){restore();return}
    animation.onfinish=animation.oncancel=restore
    return ()=>{animation.onfinish=animation.oncancel=null}
  },[index,from,direction,count])

  useEffect(()=>{
    const targets=[track.current.parentElement,rail.current]
    const advance=wheelSteps()
    function wheel(e){
      const delta=wheelPixels(e,track.current.clientWidth)
      if(!delta||gesture.current)return
      if(e.cancelable)e.preventDefault()
      const step=advance(delta,e.timeStamp)
      if(step)setIndex(i=>wrapIndex(i+step,count))
    }
    for(const el of targets)el.addEventListener('wheel',wheel,{passive:false})
    return ()=>{for(const el of targets)el.removeEventListener('wheel',wheel)}
  },[count,setIndex])

  function start(e){
    if(!e.isPrimary||e.button!==0)return
    const strip=e.currentTarget===rail.current
    const width=track.current.clientWidth
    const cells=rail.current.children
    const unit=strip&&cells.length>1?cells[1].offsetLeft-cells[0].offsetLeft:width
    gesture.current={id:e.pointerId,x:e.clientX,y:e.clientY,last:e.clientX,time:e.timeStamp,
      width,strip,unit,offset:0,velocity:0,active:false}
  }
  function drag(e){
    const d=gesture.current
    if(!d||d.id!==e.pointerId)return
    let dx=e.clientX-d.x
    if(!d.active){
      if(Math.max(Math.abs(dx),Math.abs(e.clientY-d.y))<6)return
      if(Math.abs(dx)<=Math.abs(e.clientY-d.y)){gesture.current=null;return}
      e.currentTarget.setPointerCapture(e.pointerId)
      e.currentTarget.dataset.dragging='true'
      d.active=true
      d.base=stopTrack(track.current)
    }
    const dt=e.timeStamp-d.time
    if(dt>0)d.velocity=(e.clientX-d.last)/dt
    d.last=e.clientX
    d.time=e.timeStamp
    // Scrub through several thumbnails without remounting the entire fleet.
    if(d.strip&&Math.abs(dx)>=d.unit){
      const steps=Math.trunc(dx/d.unit)
      d.scrubbing=true
      d.x+=steps*d.unit
      dx-=steps*d.unit
      d.base=0
      move(-steps)
    }
    d.offset=reduced()?0:Math.max(-d.width,Math.min(d.width,d.base+dx*d.width/d.unit))
    track.current.style.transform=translate(d.offset)
  }
  function finish(e){
    // Touch initially captures the image or button. Its lost-capture event
    // bubbles when the gesture switches to the parent scroller.
    if(e.type==='lostpointercapture'&&e.target!==e.currentTarget)return
    const d=gesture.current
    if(!d||d.id!==e.pointerId)return
    gesture.current=null
    delete e.currentTarget.dataset.dragging
    if(!d.active)return
    const velocity=e.timeStamp-d.time>100?0:d.velocity
    const step=e.type==='pointerup'?releaseDirection(e.clientX-d.x,d.unit,velocity):0
    if(step)move(step)
    else settle(track.current,stopTrack(track.current))
  }
  function leave(){
    if(!gesture.current?.active)gesture.current=null
  }
  const handlers={onPointerDown:start,onPointerMove:drag,onPointerUp:finish,onPointerCancel:finish,
    onLostPointerCapture:finish,onPointerLeave:leave}
  return {rail,track,slots,handlers,move}
}
