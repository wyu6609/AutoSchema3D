import {useLayoutEffect,useMemo,useRef} from 'react'
import {nearestIndex,wheelPixels} from './carousel.js'
import {pickerFeedback} from './pickerFeedback.js'

const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches

function controller(rail,track,initial,setIndex,count){
  const last=count-1,feedback=pickerFeedback(window)
  const surfaces=[rail,track],pitch=new Map()
  let current=initial,frame=0,source,command=null,mouse,ignoreClick=false
  let wheelDelta=0,lastWheel=0
  const spacing=el=>(el.scrollWidth-el.clientWidth)/last||1
  const position=el=>el.scrollLeft/pitch.get(el)
  function center(el,index,behavior='instant'){
    el.scrollTo({left:pitch.get(el)*index,behavior})
  }
  function measure(){
    // Average across the whole track to avoid accumulating subpixel rounding.
    for(const el of surfaces)pitch.set(el,spacing(el))
    command=null
    for(const el of surfaces)center(el,current)
  }
  function activate(next){
    if(next===current)return
    current=next
    setIndex(next)
    feedback.detent()
  }
  function sample(){
    frame=0
    // A resize can enqueue a scroll before ResizeObserver has run.
    if(spacing(source)!==pitch.get(source)){measure();return}
    const p=position(source),next=nearestIndex(p,last)
    if(command!==null&&Math.abs(p-command)<.02)command=null
    if(next===current)return
    activate(next)
    center(source===rail?track:rail,next)
  }
  function scroll(e){
    // The other surface echoes our center() write. Never let that rounded
    // position interrupt the user's native touch or trackpad momentum.
    const el=e.currentTarget
    if(el!==source&&Math.abs(position(el)-current)<.02)return
    source=el
    if(!frame)frame=requestAnimationFrame(sample)
  }
  function select(index){
    if(mouse?.dragging)return
    const next=nearestIndex(index,last)
    if(reduced()||Math.abs(next-current)>4){
      command=null
      for(const el of surfaces)center(el,next)
      activate(next)
      return
    }
    command=next
    source=rail
    center(track,current)
    center(rail,next,'smooth')
  }
  function move(by){select((command??current)+by)}
  function key(e){
    if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return
    if(e.defaultPrevented||e.isComposing||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||mouse)return
    if(e.target.isContentEditable||e.target.closest?.('input,textarea,select,dialog,[role="textbox"]'))return
    e.preventDefault()
    move(e.key==='ArrowLeft'?-1:1)
  }
  function wheel(e){
    const px=wheelPixels(e,e.currentTarget.clientWidth)
    if(!px){command=null;return}
    if(mouse)return
    if(e.timeStamp-lastWheel>150||px*wheelDelta<0)wheelDelta=0
    lastWheel=e.timeStamp
    wheelDelta+=px
    if(Math.abs(wheelDelta)>=50){
      move(Math.sign(wheelDelta))
      wheelDelta=0
    }
  }
  // Touch and pen panning stay native. Supply direct grab-to-scroll only
  // for a primary mouse drag, then give snap alignment back to the browser.
  function down(e){
    ignoreClick=false
    command=null
    if(e.pointerType!=='mouse'||e.button!==0||!e.isPrimary)return
    mouse={id:e.pointerId,node:e.currentTarget,x:e.clientX,y:e.clientY,left:e.currentTarget.scrollLeft}
  }
  function drag(e){
    if(!mouse||mouse.id!==e.pointerId)return
    const dx=mouse.x-e.clientX
    if(!mouse.dragging){
      if(Math.abs(dx)<5)return
      if(Math.abs(dx)<Math.abs(mouse.y-e.clientY)){mouse=null;return}
      mouse.node.setPointerCapture(e.pointerId)
      mouse.node.dataset.dragging='true'
      mouse.dragging=ignoreClick=true
    }
    mouse.node.scrollLeft=mouse.left+dx
  }
  function finish(e){
    if(!mouse||mouse.id!==e.pointerId)return
    if(mouse.dragging){
      const el=mouse.node,next=nearestIndex(position(el),last)
      delete el.dataset.dragging
      center(el,next,reduced()?'instant':'smooth')
    }
    mouse=null
  }
  function leave(e){if(!mouse?.dragging)finish(e)}
  function click(e){
    if(ignoreClick&&e.detail>0){e.preventDefault();e.stopPropagation()}
    ignoreClick=false
  }
  // On the unmute gesture the React click has not updated the setting yet.
  const prime=e=>feedback.prime(!!e.target.closest?.('[data-picker-sound][aria-pressed="false"]'))
  measure()
  const observer=new ResizeObserver(measure)
  observer.observe(rail)
  observer.observe(rail.firstElementChild)
  observer.observe(track)
  window.addEventListener('keydown',key)
  for(const event of ['pointerdown','touchstart'])window.addEventListener(event,prime,{passive:true,capture:true})
  for(const el of surfaces){
    el.addEventListener('scroll',scroll,{passive:true})
    el.addEventListener('wheel',wheel,{passive:true})
  }
  return {move,select,down,drag,finish,leave,click,setSound:feedback.setSound,destroy(){
    observer.disconnect()
    cancelAnimationFrame(frame)
    window.removeEventListener('keydown',key)
    for(const event of ['pointerdown','touchstart'])window.removeEventListener(event,prime,true)
    for(const el of surfaces){
      el.removeEventListener('scroll',scroll)
      el.removeEventListener('wheel',wheel)
    }
    feedback.destroy()
  }}
}

export function useCarousel(index,setIndex,count,sound){
  const rail=useRef(null),track=useRef(null),api=useRef(null),initial=useRef(index)
  useLayoutEffect(()=>{
    api.current=controller(rail.current,track.current,initial.current,setIndex,count)
    return ()=>api.current.destroy()
  },[count,setIndex])
  useLayoutEffect(()=>api.current.setSound(sound),[sound,count,setIndex])
  return useMemo(()=>{
    const call=method=>value=>api.current[method](value)
    const handlers={onPointerDown:call('down'),onPointerMove:call('drag'),onPointerUp:call('finish'),
      onLostPointerCapture:call('finish'),onPointerCancel:call('finish'),onPointerLeave:call('leave'),
      onClickCapture:call('click')}
    return {rail,track,handlers,move:call('move'),select:call('select')}
  },[])
}
