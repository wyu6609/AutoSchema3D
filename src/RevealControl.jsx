import React,{useEffect,useRef} from 'react'
import {ChevronLeft,ChevronRight} from 'lucide-react'

// Cache geometry when a gesture starts, then paint fractional positions once
// per display frame. Vertical touch panning and pinch zoom stay native.
export function RevealControl({t}){
  const gesture=useRef(null),value=useRef(50),frame=useRef(0),pending=useRef(null)
  useEffect(()=>()=>cancelAnimationFrame(frame.current),[])
  function update(el,next){
    value.current=Math.max(0,Math.min(100,next))
    const root=el.closest('.displayCar')
    root.style.setProperty('--cut',value.current.toFixed(3)+'%')
    root.style.setProperty('--reveal-ratio',String(value.current/100))
    el.setAttribute('aria-valuenow',Number(value.current.toFixed(1)))
    el.setAttribute('aria-valuetext',t('{n}% exterior',{n:Math.round(100-value.current)}))
  }
  function paint(){
    frame.current=0
    if(pending.current){const {el,next}=pending.current;pending.current=null;update(el,next)}
  }
  function position(el,g,x,immediate=false){
    const next=(x-g.offset-g.left-g.radius)/Math.max(1,g.width-2*g.radius)*100
    pending.current={el,next}
    if(immediate){cancelAnimationFrame(frame.current);paint()}
    else if(!frame.current)frame.current=requestAnimationFrame(paint)
  }
  function finish(e){
    const g=gesture.current
    if(!g||g.id!==e.pointerId)return
    if(e.type==='pointerup'&&!g.vertical)position(e.currentTarget,g,e.clientX,true)
    else{cancelAnimationFrame(frame.current);frame.current=0;pending.current=null}
    gesture.current=null
  }
  return <>
    <span className="revealLabel exteriorLabel">{t('Exterior')}</span>
    <span className="revealLabel cutawayLabel">{t('Cutaway')}</span>
    <div className="revealControl" role="slider" tabIndex={0}
      aria-label={t('Reveal the vehicle interior')} aria-valuemin={0} aria-valuemax={100}
      aria-valuenow={Number(value.current.toFixed(1))} aria-valuetext={t('{n}% exterior',{n:Math.round(100-value.current)})}
      onPointerDown={e=>{
        if(!e.isPrimary||e.button!==0)return
        const box=e.currentTarget.getBoundingClientRect()
        const handle=e.currentTarget.querySelector('.revealHandle').getBoundingClientRect()
        const onHandle=e.clientX>=handle.left&&e.clientX<=handle.right&&e.clientY>=handle.top&&e.clientY<=handle.bottom
        gesture.current={id:e.pointerId,x:e.clientX,y:e.clientY,active:false,vertical:false,
          left:box.left,width:box.width,radius:handle.width/2+1,
          offset:onHandle?e.clientX-(handle.left+handle.width/2):0}
        if(e.pointerType==='mouse')e.currentTarget.focus({preventScroll:true})
      }}
      onPointerMove={e=>{
        const g=gesture.current
        if(!g||g.id!==e.pointerId||g.vertical)return
        if(!g.active){
          const dx=Math.abs(e.clientX-g.x),dy=Math.abs(e.clientY-g.y)
          if(Math.max(dx,dy)<6)return
          if(dy>=dx){g.vertical=true;return}
          g.active=true
          e.currentTarget.setPointerCapture(e.pointerId)
        }
        position(e.currentTarget,g,e.clientX)
      }} onPointerUp={finish} onPointerCancel={finish} onLostPointerCapture={finish}
      onKeyDown={e=>{
        const next={ArrowLeft:value.current-1,ArrowRight:value.current+1,
          ArrowDown:value.current-1,ArrowUp:value.current+1,PageDown:value.current-10,
          PageUp:value.current+10,Home:0,End:100}[e.key]
        if(next===undefined||e.altKey||e.ctrlKey||e.metaKey)return
        e.preventDefault();e.stopPropagation();update(e.currentTarget,next)
      }}>
      <span className="revealLine"/>
      <span className="revealHandle"><ChevronLeft/><ChevronRight/></span>
    </div>
  </>
}
