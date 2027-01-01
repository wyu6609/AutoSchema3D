import {useLayoutEffect,useRef,useMemo} from 'react'
import {wheelPixels,wheelGoal,wrap,near} from './carousel.js'
import {advance,clamp,release,sample,velocity} from './scrollPhysics.js'

// The controller owns a continuous position, selection only changes at half
// steps. Per-frame paint never renders the catalog or rebuilds the carousel.
function controller(rail,track,initial,setIndex,count){
  const preference=matchMedia('(prefers-reduced-motion: reduce)')
  const reduced=()=>preference.matches
  const viewport=track.parentElement
  const split=Math.floor(count/2)
  const select=index=>snap(near(index,p,count))
  const label=viewport.parentElement.querySelector('.modelLabel')
  let current=initial,p=initial,metrics,gesture,wheel,motion,raf=0,time=0
  let ignoreClick=false,command=null
  function measure(){
    const a=rail.children[0].getBoundingClientRect(),b=rail.children[1].getBoundingClientRect()
    const box=rail.getBoundingClientRect()
    const first=rail.hasAttribute('data-loop')?rail.children[split].getBoundingClientRect():a
    metrics={pitch:b.left-a.left,width:track.getBoundingClientRect().width,
      start:rail.scrollLeft+(first.left+first.right-box.left-box.right)/2}
    render(p)
  }
  // Read the live destination when the image debounce expires. A finger can
  // catch a fling before the car at the center changes again.
  const destination=()=>wrap(motion?.target??Math.round(wheel?.goal??current),count)
  function render(value){
    p=value
    const nearest=Math.round(p),index=wrap(nearest,count)
    // Rotate the flex order half a lap away from the visible cars. Keep
    // one real button per vehicle, including during a continuous drag.
    const rotated=index<count/4||index>=count*3/4
    rail.toggleAttribute('data-loop',rotated)
    const slot=rotated?wrap(index-split,count):index
    rail.scrollLeft=metrics.start+metrics.pitch*(slot+p-nearest)
    if(nearest!==current){
      current=nearest
      // Commit the three adjacent artwork slots before changing origin.
      setIndex(index,destination,!!gesture||!!wheel)
    }
    const still=reduced(),offset=still?0:nearest-p
    track.style.setProperty('--slide-offset',String(offset))
    // One stationary edge fade replaces three moving masks. Keep the same
    // scale and depth curve while avoiding inherited style changes per frame.
    const fade=Math.min(13,Math.abs(offset)*100)
    viewport.style.maskImage=fade?'linear-gradient(to right, transparent, #000 '+fade+'%, #000 '+(100-fade)+'%, transparent)':''
    for(const node of track.children){
      const relative=still?0:clamp(offset+Number(node.dataset.offset),-1,1)
      const d=Math.abs(relative)
      const art=node.firstElementChild
      // Keep the selected image fully opaque all the way to the midpoint.
      art.style.opacity=1-Math.max(0,d-.5)*.68
      art.style.transform=d?'perspective(1300px) translateY('+d*2+'%) rotateY('+relative*-7+'deg) scale('+(1-d*.09)+')':''
    }
  }
  function busy(value){
    for(const el of [rail,viewport])el.toggleAttribute('data-motion',value)
    label.setAttribute('aria-busy',String(value))
  }
  function halt(){
    cancelAnimationFrame(raf)
    raf=0
    wheel=motion=command=null
    busy(false)
  }
  function animate(){
    if(raf)return
    time=performance.now()
    busy(true)
    raf=requestAnimationFrame(tick)
  }
  function tick(now){
    raf=0
    const dt=clamp((now-time)/1000,0,.06)
    time=now
    if(wheel){
      // A trackpad already sends a decaying stream. Follow that stream,
      // then spring the remaining fraction without applying inertia twice.
      const goal=wheel.goal
      const next=p+(goal-p)*(1-Math.exp(-dt*wheel.response))
      render(next)
      if(now-wheel.last>=78){
        const target=Math.round(wheel.goal)
        motion={p,v:clamp((goal-p)*wheel.response,-11,11),target,coast:false}
        wheel=null
      }
    }else if(motion){
      motion=advance(motion,dt)
      render(motion.p)
      if(motion.done){halt();return}
    }
    if(motion||wheel)raf=requestAnimationFrame(tick)
  }
  function finishAt(dest){
    halt()
    render(dest)
  }
  function snap(dest){
    if(gesture?.active)return
    const target=dest
    if(reduced()||Math.abs(target-p)>4.6||p===target){finishAt(target);return}
    const v=motion?.v||0
    halt()
    command=target
    motion={p,target,v:v*(target-p)>0?clamp(v,-9,9):0,coast:false}
    animate()
  }
  function move(by){snap((command??current)+by)}
  function key(e){
    if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return
    if(e.defaultPrevented||e.isComposing||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||gesture)return
    if(e.target.isContentEditable||e.target.closest?.('input,textarea,select,dialog,[role="textbox"]'))return
    e.preventDefault()
    move(e.key==='ArrowLeft'?-1:1)
  }
  function scroll(e){
    const px=wheelPixels(e,e.currentTarget.clientWidth)
    if(!px||gesture)return
    if(e.cancelable)e.preventDefault()
    const horizontal=Math.abs(e.deltaX)>Math.abs(e.deltaY)
    const unit=horizontal?(e.currentTarget===rail?metrics.pitch:Math.max(210,metrics.width*.57)):100
    const amount=clamp(px/unit,-2.2,2.2)
    if(!wheel||(reduced()&&performance.now()-wheel.last>150)){
      halt()
      wheel={goal:p,last:0,dir:0,response:0}
    }
    wheel.goal=wheelGoal(wheel,amount,p)
    wheel.dir=Math.sign(amount)
    wheel.last=performance.now()
    wheel.response=horizontal?32:14
    if(reduced()){
      render(Math.round(wheel.goal))
      return
    }
    animate()
  }
  function down(e){
    if(!e.isPrimary||e.button!==0||gesture)return
    const strip=e.currentTarget===rail
    const tap=strip&&e.pointerType==='touch'?Array.prototype.indexOf.call(rail.children,e.target.closest('button')):-1
    ignoreClick=!!raf&&Math.abs((motion?.target??wheel?.goal??p)-p)>.075
    halt()
    gesture={id:e.pointerId,node:e.currentTarget,strip,tap,unit:strip?metrics.pitch:metrics.width,
      base:p,x:e.clientX,y:e.clientY,last:e.clientX,lastMotion:e.timeStamp,
      samples:[],active:false}
    sample(gesture,e.clientX,e.timeStamp)
  }
  function drag(e){
    const d=gesture
    if(!d||d.id!==e.pointerId)return
    const dx=d.x-e.clientX,dy=d.y-e.clientY
    if(!d.active){
      if(Math.max(Math.abs(dx),Math.abs(dy))<5)return
      if(Math.abs(dx)<=Math.abs(dy)){ignoreClick=true;finish(e);return}
      d.node.setPointerCapture(e.pointerId)
      d.node.dataset.dragging='true'
      d.active=ignoreClick=true
      busy(true)
    }
    if(e.clientX!==d.last){d.lastMotion=e.timeStamp;d.last=e.clientX}
    sample(d,e.clientX,e.timeStamp)
    const raw=d.base+dx/d.unit
    render(raw)
  }
  function finish(e){
    if(e.type==='lostpointercapture'&&e.target!==e.currentTarget)return
    const d=gesture
    if(!d||d.id!==e.pointerId)return
    gesture=null
    delete d.node.dataset.dragging
    const up=e.type==='pointerup'
    if(!up||Math.hypot(e.clientX-d.x,e.clientY-d.y)>=6)ignoreClick=true
    // A flick can suppress the next compatibility click. Activate the
    // actual link on a stationary touch and consume its duplicate click.
    if(up&&!d.active&&!ignoreClick&&e.pointerType==='touch'){
      if(!d.strip)d.node.click()
      else if(d.tap>=0)select(d.tap)
      ignoreClick=true
      return
    }
    if(!d.active&&!ignoreClick&&p===current){halt();return}
    if(d.active&&up)sample(d,e.clientX,e.timeStamp)
    const v=d.active&&up?velocity(d):0
    if(reduced()){finishAt(current);return}
    motion=release(p,v)
    animate()
  }
  function leave(e){if(gesture&&!gesture.active)finish(e)}
  function click(e){
    if(ignoreClick&&e.detail>0){e.preventDefault();e.stopPropagation()}
    ignoreClick=false
  }
  measure()
  const observer=new ResizeObserver(measure)
  observer.observe(rail)
  observer.observe(rail.children[0])
  observer.observe(track)
  window.addEventListener('keydown',key)
  const wheelTargets=viewport.dataset.reveal?[rail]:[rail,viewport]
  for(const el of wheelTargets)el.addEventListener('wheel',scroll,{passive:false})
  return {move,select,down,drag,finish,leave,click,destroy(){
    observer.disconnect()
    window.removeEventListener('keydown',key)
    for(const el of wheelTargets)el.removeEventListener('wheel',scroll)
    halt()
  }}
}

export function useCarousel(index,setIndex,count){
  const rail=useRef(null),track=useRef(null),api=useRef(null),initial=useRef(index)
  useLayoutEffect(()=>{
    api.current=controller(rail.current,track.current,initial.current,setIndex,count)
    return ()=>api.current.destroy()
  },[count,setIndex])
  return useMemo(()=>{
    const call=method=>value=>api.current[method](value)
    const handlers={onPointerDown:call('down'),onPointerMove:call('drag'),onPointerUp:call('finish'),
      onLostPointerCapture:call('finish'),onPointerCancel:call('finish'),onPointerLeave:call('leave'),
      onClickCapture:call('click')}
    return {rail,track,handlers,move:call('move'),select:call('select')}
  },[])
}
