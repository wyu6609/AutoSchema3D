import React,{useRef,useEffect} from 'react'
import {LayoutGrid,ChevronUp,Layers,ChevronRight,Combine,MoveHorizontal,ScanLine} from 'lucide-react'
import {ComponentDaisy} from './ComponentDaisy.jsx'
import {useText} from './uiText.js'
import {viewerText} from './viewerText.js'
import {operationText} from './operationText.js'
import front from './turntable/0.webp'
import hero from './turntable/50.webp'
import side from './turntable/90.webp'
import rear from './turntable/180.webp'

const presets=[[0,'Front',front],[50,'3/4 view',hero],[90,'Side',side],[180,'Rear',rear]]
function AngleIcon({yaw}){
  const front=yaw===0
  return <svg viewBox="0 0 44 26" width="38" height="23" stroke="currentColor" strokeWidth="1.6"
    strokeLinecap="round" strokeLinejoin="round" fill="none" aria-hidden="true">
    {yaw===90?<><path d="M5 19H2v-6l9-2 5-6h13l6 6 6 2v6h-5m-8 0H13M11 11h24M22 5v6"/>
      <circle cx="9" cy="19" r="4"/><circle cx="32" cy="19" r="4"/></>:
      yaw===50?<><path d="M3 14l6-5 7-5h13l9 4 3 4v5l-3 1m-5 2-6 2m-6 0-18-1zM3 14l18 1 17-7m-17 7v7M9 9l17 1 3-6M7 17h4m4 0h3"/>
        <ellipse cx="24" cy="20" rx="2.6" ry="4"/><ellipse cx="36" cy="16" rx="2.3" ry="3.5"/></>:
      <><path d="M6 20v-7l4-9h24l4 9v7zM7 11h30M9 20v3h4v-3m18 0v3h4v-3"/>
        {front?<path d="m9 14 5 1m16 0 5-1m-18 1h10m-9 2h8"/>:
          <><path d="M8 13h28M17 4h10"/><path stroke="#dd263d" strokeWidth="3" d="M9 15h5m16 0h5"/><path d="M19 17h6"/></>}</>}
  </svg>
}

function DaisyIcon(){
  return <svg viewBox="0 0 32 32" width="25" height="25" fill="currentColor" aria-hidden="true">
    <circle cx="16" cy="16" r="4.7"/>
    {Array.from({length:8},(_,i)=><circle key={i} cx="16" cy="5" r="2.75" transform={'rotate('+i*45+' 16 16)'}/>)}
  </svg>
}
export function PartsDrawer({car,v,drawer,setDrawer,layout,setLayout,choosePart}){
  const t=useText(viewerText)
  const trigger=useRef(),panel=useRef()
  function close(){
    setDrawer(false)
    requestAnimationFrame(()=>trigger.current?.focus({preventScroll:true}))
  }
  useEffect(()=>{
    if(!drawer)return
    const key=e=>{
      if(e.key==='Escape'&&!e.defaultPrevented){e.preventDefault();close()}
    }
    const outside=e=>{
      if(panel.current?.contains(e.target)||trigger.current?.contains(e.target))return
      if(window.innerWidth<980||!e.target.closest('.viewport,.scControls,.orbit,.fullCar'))setDrawer(false)
    }
    const focusIn=e=>{
      if(window.innerWidth<980&&!panel.current?.contains(e.target)&&!trigger.current?.contains(e.target))setDrawer(false)
    }
    document.addEventListener('keydown',key)
    document.addEventListener('pointerdown',outside,true)
    document.addEventListener('focusin',focusIn)
    panel.current?.querySelector('.daisyLayouts [aria-pressed=true]')?.focus({preventScroll:true})
    return ()=>{
      document.removeEventListener('pointerdown',outside,true)
      document.removeEventListener('keydown',key)
      document.removeEventListener('focusin',focusIn)
    }
  },[drawer])
  return <>
    <button type="button" className="scParts" ref={trigger} aria-label={t('Components')} disabled={v.loading||!!v.error}
      aria-expanded={drawer} aria-controls={drawer?'scDrawer':undefined}
      onClick={()=>setDrawer(!drawer)}>
      <DaisyIcon/><span>{t('Components')}</span><ChevronRight size={16}/>
    </button>
    {drawer&&<>
      <div className="scShade" aria-hidden="true"/>
      <aside ref={panel} id="scDrawer"><ComponentDaisy {...{car,v,choosePart,layout,setLayout,close}}/></aside>
    </>}
  </>
}

export function ShowroomDock({car,v,staged,percentage,transparent,focus,tour}){
  const t=useText(viewerText),opText=useText(operationText)
  const [expanded,setExpanded]=React.useState(false)
  useEffect(()=>setExpanded(false),[car.id,focus])
  const active=car.systems.find(([key])=>key===v.mode)
  const rotating=t(v.spin?'Pause rotation':'Auto rotate')
  const disabled=v.loading||!!v.error
  return <div className="scControls" data-expanded={expanded||undefined}>
    <div className="scHint" hidden={v.inspecting}>
      {v.mode!=='all'?<b>{t(active?.[1]??'Components')}</b>:<><MoveHorizontal size={18} strokeWidth={1.6}/>{t('Drag to rotate')}</>}
    </div>
    <div className="scDock">
      {tour}
      <button type="button" className="scMore" aria-expanded={expanded}
        aria-label={t('Camera angles')+' / '+t('Part separation')+' / '+opText('Operating modes')}
        onClick={()=>setExpanded(!expanded)}><ChevronUp size={20}/></button>
      <button type="button" className="scDockXray" aria-label={t('X-ray')} title={t('X-ray')} aria-pressed={v.xray} disabled={disabled} onClick={v.toggleXray}>
        <ScanLine size={20} aria-hidden="true"/>
      </button>
      <div className="scCamera">
        <div className="scRotation">
          <button className="scSpin" disabled={disabled} aria-label={rotating} title={rotating} aria-pressed={v.spin} onClick={()=>v.rotate(!v.spin)}>
            <svg viewBox="0 0 24 24" width="25" height="25" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M20 7V3m0 4h-4M20 7a9 9 0 1 0 1 8"/>
              {v.spin?<path d="M10 9v6m4-6v6"/>:<path d="m9 15 6-6"/>}
            </svg>
          </button>
          <div className="scBearing">
            <svg viewBox="0 0 24 24" width="21" height="21" aria-hidden="true">
              <circle cx="12" cy="12" r="9" stroke="#c0c4cd" strokeWidth="1.6" fill="none"/>
              <path ref={v.compass} d="M12 0.7 8.4 12H15.6Z" fill="var(--red)" style={{transformOrigin:'12px 12px'}}/>
              <circle cx="12" cy="12" r="2.3" fill="currentColor"/>
            </svg>
            <output ref={v.heading} aria-live="off"/>
          </div>
        </div>
        <div ref={v.views} className="scPresets" role="group" aria-label={t('Camera angles')}>
          {presets.map(([yaw,label,url])=><button type="button" key={yaw} aria-label={t(label)} title={t(label)} disabled={disabled} data-angle={yaw} onClick={()=>v.steer(yaw)}>
            {car.id==='rav4'?<img src={url} alt="" draggable="false"/>:<AngleIcon yaw={yaw}/>}<span>{t(label)}</span>
          </button>)}
        </div>
      </div>
      {!v.wholeCarXray&&<div className="scSliders">
        {v.inspecting&&transparent}
        <div className="scSpread">
          <button className="primary" aria-label={t(percentage?'Assemble':'Explode')} disabled={disabled} onClick={v.toggle}>
            {percentage?<Combine size={18}/>:<Layers size={18}/>}{t(percentage?'Assemble':'Explode')}
          </button>
          <button type="button" className="knollButton" aria-label={t('Knolling View')} title={t('Knolling View')}
            disabled={disabled} aria-pressed={v.knoll} onClick={v.toggleKnoll}>
            <LayoutGrid size={19} aria-hidden="true"/>
          </button>
          <input type="range" list={staged?'rav4-steps':undefined} title={staged?t('50% groups assemblies. Drag farther for individual parts.'):undefined}
            aria-label={t('Part separation')} aria-valuetext={percentage+'%'} min="0" max="100" value={percentage}
            style={{'--progress':percentage+'%'}} disabled={disabled} onChange={e=>v.spread(e.target.valueAsNumber/100)}/>
          <output>{percentage}%</output>
          {staged&&<datalist id="rav4-steps"><option value="50"/></datalist>}
        </div>
      </div>}
    </div>
  </div>
}