import React,{useRef} from 'react'
import {ChevronLeft,ChevronRight} from 'lucide-react'

// Pointer capture begins only after horizontal intent. Native vertical touch
// panning (and pinch zoom) stays available across the whole illustration.
export function RevealControl({t}){
  const gesture=useRef(null),value=useRef(50)
  function update(el,next){
    value.current=Math.round(Math.max(0,Math.min(100,next)))
    el.closest('.displayCar').style.setProperty('--cut',value.current+'%')
    el.setAttribute('aria-valuenow',value.current)
    el.setAttribute('aria-valuetext',t('{n}% exterior',{n:value.current}))
  }
  function position(el,x){
    const box=el.getBoundingClientRect()
    update(el,(x-box.left)/box.width*100)
  }
  function finish(e){
    const g=gesture.current
    if(!g||g.id!==e.pointerId)return
    if(e.type==='pointerup'&&!g.vertical)position(e.currentTarget,e.clientX)
    gesture.current=null
  }
  return <>
    <span className="revealLabel exteriorLabel">{t('Exterior')}</span>
    <span className="revealLabel cutawayLabel">{t('Cutaway')}</span>
    <div className="revealControl" role="slider" tabIndex={0}
      aria-label={t('Reveal the vehicle interior')} aria-valuemin={0} aria-valuemax={100}
      aria-valuenow={value.current} aria-valuetext={t('{n}% exterior',{n:value.current})}
      onPointerDown={e=>{
        if(!e.isPrimary||e.button!==0)return
        gesture.current={id:e.pointerId,x:e.clientX,y:e.clientY,active:false,vertical:false}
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
        position(e.currentTarget,e.clientX)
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
