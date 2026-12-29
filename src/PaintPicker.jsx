import React,{useEffect,useRef,useState} from 'react'
import {RotateCcw,X} from 'lucide-react'
import {useText} from './uiText.js'
import {detailText} from './detailText.js'
import {showroomColors,colorHex,savedPaint,savePaint} from './paint.js'
import './paint.css'

export function PaintPicker({id,v}){
  const t=useText(detailText)
  const [visible,setVisible]=useState(false)
  const [rgb,setRgb]=useState(()=>savedPaint(id))
  const ref=useRef(),button=useRef()
  const [saved,setSaved]=useState(true)
  const hex=colorHex(rgb)
  function change(next){
    setRgb(next)
    setSaved(savePaint(id,next))
    v.repaint(next)
  }
  function close(){setVisible(false);button.current?.focus({preventScroll:true})}
  useEffect(()=>{
    if(!visible)return
    const outside=e=>{if(!ref.current?.contains(e.target))setVisible(false)}
    const dismiss=e=>{
      if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close()}
    }
    document.addEventListener('pointerdown',outside,true)
    document.addEventListener('focusin',outside)
    window.addEventListener('keydown',dismiss,true)
    return ()=>{
      document.removeEventListener('pointerdown',outside,true)
      document.removeEventListener('focusin',outside)
      window.removeEventListener('keydown',dismiss,true)
    }
  },[visible])
  return <div className="finishPicker" ref={ref}>
    <button className="finishToggle" ref={button} title={t('Change paint color')} disabled={v.loading||!!v.error}
      aria-label={t('Change paint color')} aria-expanded={visible} aria-haspopup="dialog"
      onClick={()=>setVisible(!visible)}>
      <i style={{backgroundColor:hex}}/>
    </button>
    {visible&&<div role="dialog" aria-label={t('Vehicle paint')} className="finishPanel">
      <div className="row"><strong>{t('Paint color')}</strong>
        <button aria-label={t('Close paint controls')} onClick={close}><X size={18}/></button>
      </div>
      <div className="finishTools">
        <input type="color" aria-label={t('Custom color')} value={hex} onChange={e=>change(parseInt(e.target.value.slice(1),16))}/>
        <output>{hex.toUpperCase()}</output>
        <button className="resetPaint" onClick={()=>change(showroomColors[id])}><RotateCcw size={14}/>{t('Reset')}</button>
      </div>
      {['Red','Green','Blue'].map((label,i)=>{
        const shift=(2-i)*8,level=rgb>>shift&255
        const update=e=>change((rgb&~(255<<shift))|(Math.round(Math.max(0,Math.min(255,Number(e.target.value))))<<shift))
        return <div className="rgbChannel" key={label}>
          <span title={t(label)}>{label[0]}</span>
          <input aria-label={t(label)} type="range" min="0" max="255" step="1" value={level} onChange={update}
            style={{'--red':['#d62532','#198452','#1d65cc'][i],'--progress':level/2.55+'%'}}/>
          <input aria-label={t('{color} value',{color:t(label)})} type="number" min="0" max="255" inputMode="numeric"
            value={level} onFocus={e=>e.target.select()} onChange={update}/>
        </div>
      })}
      {!saved&&<small role="status">{t('Storage unavailable. This color lasts until reload.')}</small>}
    </div>}
  </div>
}
