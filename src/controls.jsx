import React,{useState,useEffect,useRef} from 'react'
import {X,Check,CarFront,Github,UserRound,ArrowUpRight} from 'lucide-react'
import {presets,graphicsSettings,saveGraphics} from './renderQuality.js'
import {languages,langCode} from './languageOptions.js'
import {persist} from './storage.js'

export function Brand(){
  return <a className="brand" href="./" aria-label="AutoSchema3D showroom"><CarFront size={26}/><span>AutoSchema<b>3D</b></span></a>
}

export function Icon({icon:Symbol,label,active=false,...props}){
  return <button type="button" className={'icon'+(active?' active':'')} aria-label={label} title={label} {...props}>
    <Symbol size={20} strokeWidth={1.85}/>
  </button>
}

export function Sheet({title,close,children}){
  const dialog=useRef()
  useEffect(()=>{
    const node=dialog.current
    node.showModal()
    return ()=>node.close()
  },[])
  return <dialog ref={dialog} aria-label={title} onCancel={close} onClick={e=>{if(e.target===e.currentTarget)close()}}>
    <div className="sheet">
      <div className="row"><h2>{title}</h2><Icon icon={X} label="Close" onClick={close}/></div>
      {children}
    </div>
  </dialog>
}


export function Settings({close}) {
  const current=graphicsSettings().preset
  const [quality,choose]=useState(current)
  return <Sheet title="Display settings" close={close}>
    <h3>Graphics quality</h3>
    <div className="quality">{presets.map(q=><button key={q} aria-pressed={q===quality} onClick={()=>choose(q)}>{q}</button>)}</div>
    <p>{({Auto:'Match resolution to this device.',Low:'Lower resolution for older phones.',Medium:'Smooth edges with moderate GPU use.',High:'Maximum detail with adaptive resolution up to 3×.'})[quality]}</p>
    {current!==quality && <button className="primary apply" onClick={()=>{saveGraphics({preset:quality,adaptive:true}); location.reload()}}>Apply and reload</button>}
    <section className="about" aria-labelledby="about-title">
      <h3 id="about-title">About AutoSchema3D</h3>
      <a href="https://github.com/wyu6609" target="_blank" rel="noopener noreferrer">
        <UserRound size={19} aria-hidden="true"/>
        <span>Created by William Yu<small>@wyu6609</small></span>
        <ArrowUpRight size={17} aria-label="Opens in a new tab"/>
      </a>
      <a href="https://github.com/wyu6609/AutoSchema3D" target="_blank" rel="noopener noreferrer">
        <Github size={19} aria-hidden="true"/>
        <span>GitHub repository<small>wyu6609/AutoSchema3D</small></span>
        <ArrowUpRight size={17} aria-label="Opens in a new tab"/>
      </a>
    </section>
  </Sheet>
}

export function LanguageSheet({lang,select,close}){
  return <Sheet title="Narration and captions" close={close}>
      {Object.entries(languages).map(([code,name],i)=><button className="option" key={code} onClick={()=>{
        persist('language',code);select(code);close()
      }}><span lang={langCode[code]}>{name}</span><small>{['','Mandarin','Cantonese','Hindi','Bengali'][i]}</small>{lang===code&&<Check/>}</button>)}
    </Sheet>
}
