import {useEffect,useLayoutEffect,useRef,useState} from 'react'
import {pageDirection,releaseDirection,wheelPixels,wheelSteps,railPosition,wrapIndex} from './carousel.js'

const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches
const translate=x=>'translate3d('+x+'px,0,0)'
const progress=(node,x)=>String(x/Math.max(1,node.clientWidth))
function placeTrack(node,x){
  node.style.transform=translate(x)
  node.style.setProperty('--slide-offset',progress(node,x))
}

// The track always ends at zero. React moves the selected car into the
// center slot, then we carry the pixel offset across that change of origin.
function stopTrack(node){
  const transform=getComputedStyle(node).transform
  const x=transform==='none'?0:new DOMMatrixReadOnly(transform).m41
  for(const a of node.getAnimations())a.cancel()
  node.style.transform=''
  node.style.removeProperty('--slide-offset')
  return x
}
function settle(node,x,rapid=false){
  if(reduced()||Math.abs(x)<1)return
  const fraction=Math.min(1,Math.abs(x)/node.clientWidth)
  node.animate([{transform:translate(x),'--slide-offset':progress(node,x)},
    {transform:translate(0),'--slide-offset':'0'}],
    {duration:rapid?115+95*fraction:185+245*fraction,easing:'cubic-bezier(.22,.78,.2,1)'})
}

export function useCarousel(index,setIndex,count){
  const track=useRef(null),rail=useRef(null),gesture=useRef(null),railWheel=useRef(null),selected=useRef(index)
  selected.current=index
  const [showLabels,setShowLabels]=useState(true),labelTimer=useRef(null)
  function waitForLabels(){
    clearTimeout(labelTimer.current)
    labelTimer.current=setTimeout(()=>{
      // The active slide is already selected, but its tags should wait until
      // wheel momentum, pointer tracking and the compositor have finished.
      if(gesture.current?.active||railWheel.current||track.current?.getAnimations().length){waitForLabels();return}
      setShowLabels(true)
    },95)
  }
  function hideLabels(){setShowLabels(false);waitForLabels()}
  const [page,remember]=useState({index,from:null})
  if(index!==page.index)remember({index,from:page.index})
  const {from}=page
  const direction=from===null?0:pageDirection(from,index,count)
  // Keep a distant outgoing car mounted until it leaves the viewport.
  const slots=[-1,0,1].map(offset=>({
    offset,at:direction&&offset===-direction?from:wrapIndex(index+offset,count)
  }))
  function stopRailWheel(){
    const session=railWheel.current
    if(!session)return
    clearTimeout(session.timer)
    railWheel.current=null
    if(rail.current)delete rail.current.dataset.wheeling
  }
  function select(next){
    stopRailWheel()
    setIndex(next)
  }
  function move(step){
    if(!gesture.current)stopRailWheel()
    setIndex(i=>wrapIndex(i+step,count))
  }
  useLayoutEffect(()=>{
    if(!direction)return
    hideLabels()
    const node=track.current,w=node.clientWidth
    const residual=stopTrack(node)
    const drag=gesture.current
    if(drag?.scrubbing){
      placeTrack(node,drag.offset)
    }else{
      const start=Math.max(-w,Math.min(w,direction*w+residual))
      settle(node,start,!!railWheel.current)
    }
    if(from===wrapIndex(index-direction,count))return
    const restore=()=>remember(p=>p.index===index?{index,from:null}:p)
    const animation=node.getAnimations()[0]
    if(!animation){restore();return}
    animation.onfinish=animation.oncancel=restore
    return ()=>{animation.onfinish=animation.oncancel=null}
  },[index,from,direction,count])

  useEffect(()=>{
    const viewport=track.current.parentElement,node=rail.current
    const advance=wheelSteps()
    function heroWheel(e){
      const delta=wheelPixels(e,track.current.clientWidth)
      if(!delta||gesture.current)return
      stopRailWheel()
      hideLabels()
      if(e.cancelable)e.preventDefault()
      const step=advance(delta,e.timeStamp)
      if(step)setIndex(i=>wrapIndex(i+step,count))
    }
    function centerAt(position,behavior='instant'){
      const cells=node.children,first=cells[0],unit=cells[1]?.offsetLeft-first.offsetLeft||first.offsetWidth
      node.scrollTo({left:first.offsetLeft+unit*position-(node.clientWidth-first.offsetWidth)/2,behavior})
    }
    function stripWheel(e){
      const delta=wheelPixels(e,node.clientWidth)
      if(!delta||gesture.current)return
      hideLabels()
      if(e.cancelable)e.preventDefault()
      const cells=node.children,unit=cells[1]?.offsetLeft-cells[0].offsetLeft||cells[0].offsetWidth
      let session=railWheel.current
      if(!session){
        session={position:selected.current,index:selected.current,timer:null}
        railWheel.current=session
        node.dataset.wheeling='true'
        // Cancel the last native smooth-scroll so it cannot fight the wheel.
        node.scrollTo({left:node.scrollLeft,behavior:'instant'})
      }
      session.position=railPosition(session.position,delta,unit,count)
      const next=Math.round(session.position)
      centerAt(session.position)
      if(next!==session.index){
        session.index=next
        setIndex(next)
      }
      clearTimeout(session.timer)
      session.timer=setTimeout(()=>{
        if(railWheel.current!==session)return
        stopRailWheel()
        centerAt(session.index,reduced()?'instant':'smooth')
      },160)
    }
    viewport.addEventListener('wheel',heroWheel,{passive:false})
    node.addEventListener('wheel',stripWheel,{passive:false})
    return ()=>{
      viewport.removeEventListener('wheel',heroWheel)
      node.removeEventListener('wheel',stripWheel)
      stopRailWheel()
      clearTimeout(labelTimer.current)
    }
  },[count,setIndex])

  function start(e){
    if(!e.isPrimary||e.button!==0)return
    stopRailWheel()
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
      hideLabels()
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
    placeTrack(track.current,d.offset)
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
    waitForLabels()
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
  return {rail,track,slots,handlers,move,select,showLabels}
}
