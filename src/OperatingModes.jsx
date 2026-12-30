import React,{useState,useRef,useEffect} from 'react'
import {Activity,ArrowRight,BatteryCharging,Check,ChevronDown,CircleStop,Gauge,Pause,Play,RotateCcw,X,Zap} from 'lucide-react'
import {operationTarget} from './operationTargets.js'
import {operatingModes} from './operatingModes.js'
import {operationText} from './operationText.js'
import {useText} from './uiText.js'
import './operatingModes.css'

const symbols={mechanical:Gauge,electric:Zap,combined:Activity,recovery:BatteryCharging,hydraulic:CircleStop}
function Route({path,t,car,choose,active}){
  return <span className="opRoute">{path.map((step,i)=><React.Fragment key={step}>
    {i>0&&<ArrowRight size={12} aria-hidden="true"/>}
    {choose&&operationTarget(car,step)?
      <button aria-pressed={active===step} onClick={()=>choose(operationTarget(car,step),step)}>{t(step)}</button>:
      <span>{t(step)}</span>}
  </React.Fragment>)}</span>
}

export function OperatingModes({car,v,onStart,choose}){
  const t=useText(operationText),[open,setOpen]=useState(false)
  const dock=useRef(),trigger=useRef()
  const op=v.operation
  const Icon=op?symbols[op.kind]:Activity
  const items=operatingModes(car.id)
  function close(){
    setOpen(false)
    trigger.current?.focus({preventScroll:true})
  }
  useEffect(()=>{
    if(!open)return
    const outside=e=>{if(!dock.current?.contains(e.target))setOpen(false)}
    const escape=e=>{
      if(e.key==='Escape'){e.stopPropagation();close()}
    }
    document.addEventListener('pointerdown',outside,true)
    document.addEventListener('focusin',outside)
    document.addEventListener('keydown',escape,true)
    return ()=>{
      document.removeEventListener('pointerdown',outside,true)
      document.removeEventListener('focusin',outside)
      document.removeEventListener('keydown',escape,true)
    }
  },[open])
  return <div className="operation" ref={dock} data-kind={op?.kind} data-open={open||undefined}>
    <div className="opControls">
      <button className="opTrigger" ref={trigger} aria-label={op?t(op.label):undefined} aria-expanded={open} aria-controls={open?'operationChoices':undefined}
        title={t('Operating modes')} onClick={()=>setOpen(!open)}>
        <Icon size={17}/><span>{op?.abs?'ABS':t(op?.label??'Operating modes')}</span><ChevronDown size={14}/>
      </button>
      {op&&<>
        <button className="opIcon" title={t(op.paused?'Play motion':'Pause motion')} aria-label={t(op.paused?'Play motion':'Pause motion')}
          onClick={v.pauseOperation}>{op.paused?<Play size={16}/>:<Pause size={16}/>}</button>
        <button className="opIcon" title={t('Replay motion')} aria-label={t('Replay motion')}
          onClick={()=>v.operate(op.id,false)}><RotateCcw size={16}/></button>
        <button className="opIcon" title={t('End demonstration')} aria-label={t('End demonstration')}
          onClick={()=>{v.operate(null);close()}}><X size={17}/></button>
      </>}
    </div>
    {op&&!open&&<div className="opStatus">
      <Route path={op.path} t={t} car={car} active={op.step}
        choose={(target,step)=>choose(step===op.step?'all':target,step===op.step?null:step)}/>
    </div>}
    {open&&<div id="operationChoices" role="group" aria-label={t('Operating modes')} className="opChoices">
      <div className="opCaption">{t('Slow motion · Illustrative speeds')}</div>
      {items.map(item=>{
        const key=item.abs?'abs':item.key,Symbol=symbols[item.kind]
        return <button key={key} data-kind={item.kind} aria-pressed={op?.id===key}
          onClick={()=>{onStart();v.operate(key);close()}}>
          <Symbol size={18}/>
          <span><strong>{t(item.label)}</strong><Route path={item.path} t={t}/></span>
          {op?.id===key&&<Check size={16}/>}
        </button>
      })}
    </div>}
  </div>
}
