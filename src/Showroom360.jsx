import React,{useRef,useEffect} from 'react'
import {Play,Pause,Layers,ChevronRight,Combine,MoveHorizontal,Rotate3D} from 'lucide-react'
import {ComponentDaisy} from './ComponentDaisy.jsx'
import {useText} from './uiText.js'
import {viewerText} from './viewerText.js'
import front from './turntable/0.webp'
import hero from './turntable/50.webp'
import side from './turntable/90.webp'
import rear from './turntable/180.webp'

const presets=[[0,'Front',front],[50,'3/4 view',hero],[90,'Side',side],[180,'Rear',rear]]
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

export function ShowroomDock({car,v,staged,percentage,transparent}){
  const t=useText(viewerText)
  const active=car.systems.find(([key])=>key===v.mode)
  const rotating=t(v.spin?'Pause rotation':'Auto rotate')
  const disabled=v.loading||!!v.error
  const detail=v.inspecting||v.xray
  return <div className="scControls">
    <div className="scHint">
      {v.mode!=='all'?<b>{t(active?.[1]??'Components')}</b>:<><MoveHorizontal size={18} strokeWidth={1.6}/>{t('Drag to rotate')}</>}
    </div>
    <div className="scDock">
      <div className="scCamera">
        <div className="scRotation">
          <button className="scSpin" disabled={disabled} aria-label={rotating} title={rotating} aria-pressed={v.spin} onClick={()=>v.rotate(!v.spin)}>
            {v.spin?<Pause size={19} fill="currentColor"/>:<Play size={18} fill="currentColor"/>}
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
          {presets.map(([yaw,label,url])=><button type="button" key={yaw} title={t(label)} disabled={disabled} data-angle={yaw} onClick={()=>v.steer(yaw)}>
            {car.id==='rav4'?<img src={url} alt="" draggable="false"/>:<Rotate3D size={20}/>}<span>{t(label)}</span>
          </button>)}
        </div>
      </div>
      <div className="scSliders">
        {detail&&transparent}
        <div className="scSpread">
          <button className="primary" disabled={disabled} onClick={v.toggle}>
            {percentage?<Combine size={18}/>:<Layers size={18}/>}{t(percentage?'Assemble':'Explode')}
          </button>
          <input type="range" list={staged?'rav4-steps':undefined} title={staged?t('50% groups assemblies. Drag farther for individual parts.'):undefined}
            aria-label={t('Part separation')} aria-valuetext={percentage+'%'} min="0" max="100" value={percentage}
            style={{'--progress':percentage+'%'}} disabled={disabled} onChange={e=>v.spread(e.target.valueAsNumber/100)}/>
          <output>{percentage}%</output>
          {staged&&<datalist id="rav4-steps"><option value="50"/></datalist>}
        </div>
      </div>
    </div>
  </div>
}