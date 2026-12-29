import {useEffect,useLayoutEffect,useRef,useState} from 'react'
import {pageDirection,releaseDirection,wheelPixels,wheelSteps,railPosition,wrapIndex} from './carousel.js'

const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches
const translate=x=>'translate3d('+x+'px,0,0)'
const progress=(node,x)=>String(x/Math.max(1,node.clientWidth))
const pitch=node=>node.children[1]?.getBoundingClientRect().left-node.children[0].getBoundingClientRect().left||node.children[0].getBoundingClientRect().width
function centerRail(node,position,behavior='instant'){
  const first=node.children[0].getBoundingClientRect(),box=node.getBoundingClientRect()
  node.scrollTo({left:node.scrollLeft+(first.left+first.right-box.left-box.right)/2+pitch(node)*position,behavior})
}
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
  const track=useRef(null),rail=useRef(null),gesture=useRef(null),railWheel=useRef(null),railTouch=useRef(null),selected=useRef(index)
  selected.current=index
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
  function stopRailTouch(){
    const session=railTouch.current
    if(!session)return
    clearTimeout(session.timer)
    if(session.frame)cancelAnimationFrame(session.frame)
    railTouch.current=null
    if(rail.current)delete rail.current.dataset.touchscroll
  }
  function select(next){
    stopRailTouch()
    stopRailWheel()
    setIndex(next)
  }
  function move(step){
    if(!gesture.current){stopRailTouch();stopRailWheel()}
    setIndex(i=>wrapIndex(i+step,count))
  }
  useLayoutEffect(()=>{
    if(!direction)return
    const node=track.current,w=node.clientWidth
    const residual=stopTrack(node)
    const drag=gesture.current
    if(drag?.scrubbing){
      placeTrack(node,drag.offset)
    }else{
      const start=Math.max(-w,Math.min(w,direction*w+residual))
      settle(node,start,!!railWheel.current||!!railTouch.current||!!drag?.strip)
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
    function showroomKey(e){
      if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return
      // The focused thumbnail handles its own keys and moves focus with the car.
      if(e.defaultPrevented||e.isComposing||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||gesture.current)return
      if(e.target.isContentEditable||e.target.closest?.('input,textarea,select,dialog,[role="textbox"]'))return
      e.preventDefault()
      move(e.key==='ArrowLeft'?-1:1)
    }
    function heroWheel(e){
      const delta=wheelPixels(e,track.current.clientWidth)
      if(!delta||gesture.current)return
      stopRailTouch()
      stopRailWheel()
      if(e.cancelable)e.preventDefault()
      const step=advance(delta,e.timeStamp)
      if(step)setIndex(i=>wrapIndex(i+step,count))
    }
    // Touch uses native horizontal momentum and snap; no programmatic
    // recenter while the browser owns the rail.
    function syncTouchIndex(session){
      const first=node.children[0].getBoundingClientRect(),box=node.getBoundingClientRect()
      const position=(box.left+box.right-first.left-first.right)/(2*pitch(node))
      const next=Math.max(0,Math.min(count-1,Math.round(position)))
      if(next!==session.index){session.index=next;setIndex(next)}
    }
    function finishTouch(session){
      if(railTouch.current!==session||session.finger)return
      if(session.moved)syncTouchIndex(session)
      const {moved,index}=session
      stopRailTouch()
      if(moved)centerRail(node,index,'instant')
    }
    function endTouchSoon(session){
      clearTimeout(session.timer)
      if(session.finger)return
      session.timer=setTimeout(()=>finishTouch(session),'onscrollend' in node?800:280)
    }
    function touchStart(e){
      if(e.touches.length!==1){stopRailTouch();return}
      stopRailWheel()
      stopRailTouch()
      railTouch.current={finger:true,index:selected.current,moved:false,timer:null,frame:null}
      node.dataset.touchscroll='true'
    }
    function touchEnd(e){
      const session=railTouch.current
      if(!session||e.touches.length)return
      session.finger=false
      if(session.moved)endTouchSoon(session)
      else stopRailTouch()
    }
    function stripScroll(){
      const session=railTouch.current
      if(!session)return
      session.moved=true
      if(!session.frame)session.frame=requestAnimationFrame(()=>{
        session.frame=null
        if(railTouch.current===session)syncTouchIndex(session)
      })
      endTouchSoon(session)
    }
    function stripScrollEnd(){
      if(railTouch.current)finishTouch(railTouch.current)
    }
    function stripWheel(e){
      const delta=wheelPixels(e,node.clientWidth)
      if(!delta||gesture.current)return
      stopRailTouch()
      if(e.cancelable)e.preventDefault()
      const unit=pitch(node)
      let session=railWheel.current
      if(!session){
        session={position:selected.current,index:selected.current,start:selected.current,scroll:node.scrollLeft,timer:null}
        railWheel.current=session
        node.dataset.wheeling='true'
        // Cancel the last native smooth-scroll so it cannot fight the wheel.
        node.scrollTo({left:node.scrollLeft,behavior:'instant'})
      }
      session.position=railPosition(session.position,delta,unit,count)
      const next=Math.round(session.position)
      node.scrollTo({left:session.scroll+(session.position-session.start)*unit,behavior:'instant'})
      if(next!==session.index){
        session.index=next
        setIndex(next)
      }
      clearTimeout(session.timer)
      session.timer=setTimeout(()=>{
        if(railWheel.current!==session)return
        stopRailWheel()
        node.scrollTo({left:session.scroll+(session.index-session.start)*unit,behavior:reduced()?'instant':'smooth'})
      },160)
    }
    window.addEventListener('keydown',showroomKey)
    viewport.addEventListener('wheel',heroWheel,{passive:false})
    node.addEventListener('wheel',stripWheel,{passive:false})
    node.addEventListener('touchstart',touchStart,{passive:true})
    node.addEventListener('touchend',touchEnd,{passive:true})
    node.addEventListener('touchcancel',touchEnd,{passive:true})
    node.addEventListener('scroll',stripScroll,{passive:true})
    node.addEventListener('scrollend',stripScrollEnd,{passive:true})
    return ()=>{
      window.removeEventListener('keydown',showroomKey)
      viewport.removeEventListener('wheel',heroWheel)
      node.removeEventListener('wheel',stripWheel)
      node.removeEventListener('touchstart',touchStart)
      node.removeEventListener('touchend',touchEnd)
      node.removeEventListener('touchcancel',touchEnd)
      node.removeEventListener('scroll',stripScroll)
      node.removeEventListener('scrollend',stripScrollEnd)
      stopRailTouch()
      stopRailWheel()
    }
  },[count,setIndex])

  function start(e){
    if(!e.isPrimary||e.button!==0)return
    const strip=e.currentTarget===rail.current
    if(strip&&e.pointerType==='touch')return
    stopRailTouch()
    stopRailWheel()
    const width=track.current.clientWidth
    const cells=rail.current.children
    const unit=strip&&cells.length>1?pitch(rail.current):width
    gesture.current={id:e.pointerId,x:e.clientX,y:e.clientY,last:e.clientX,time:e.timeStamp,
      width,strip,unit,offset:0,velocity:0,active:false,
      startIndex:selected.current,nextIndex:selected.current,startScroll:rail.current.scrollLeft}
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
      if(d.strip)rail.current.scrollTo({left:d.startScroll,behavior:'instant'})
    }
    const dt=e.timeStamp-d.time
    if(dt>0)d.velocity=(e.clientX-d.last)/dt
    d.last=e.clientX
    d.time=e.timeStamp
    // Mouse dragging the rail moves the actual thumbnail content instead of
    // repeatedly scrolling it back toward the selected car.
    if(d.strip){
      const node=rail.current,position=Math.max(0,Math.min(count-1,d.startIndex-dx/d.unit))
      node.scrollTo({left:d.startScroll+(position-d.startIndex)*d.unit,behavior:'instant'})
      const next=Math.round(position)
      if(next!==d.nextIndex){d.nextIndex=next;setIndex(next)}
      return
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
    if(d.strip){
      rail.current.scrollTo({left:d.startScroll+(d.nextIndex-d.startIndex)*d.unit,behavior:reduced()?'instant':'smooth'})
      return
    }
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
  return {rail,track,slots,handlers,move,select}
}
