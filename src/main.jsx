import React,{useState,useEffect,useMemo,useRef} from 'react'
import { createRoot } from 'react-dom/client'
import {Box, ChevronDown, ChevronLeft, ChevronRight, Layers, Play, Pause, Settings2,
  Check, RotateCcw, Plus, Minus, CarFront, Maximize, Minimize, X, Volume2, VolumeX,
  Captions, Tags, SkipBack, SkipForward, Languages, ListVideo, Rotate3D,
  Combine} from 'lucide-react'
import {cars} from './catalog.js'
import {soundtrack,languages,langCode} from './languages.js'
import {read,persist} from './storage.js'
import {presets,graphicsSettings,saveGraphics} from './renderQuality.js'
import {registerCache,primeCache} from './registerCache.js'
import {useStudio} from './useStudio.js'
import './app.css'

const stamp=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')
const image=(id,name='all')=>'./thumbs/'+id+'-'+name+'.webp'
const values=Object.values(cars)
function Icon({icon:Symbol,label,active=false,...props}){
  return <button type="button" className={'icon'+(active?' active':'')} aria-label={label} title={label} {...props}>
    <Symbol size={20} strokeWidth={1.85}/>
  </button>
}

function Sheet({title,close,children}){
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

function Settings({close}) {
  const current=graphicsSettings().preset
  const [quality,choose]=useState(current)
  return <Sheet title="Display settings" close={close}>
    <h3>Graphics quality</h3>
    <div className="quality">{presets.map(q=><button key={q} aria-pressed={q===quality} onClick={()=>choose(q)}>{q}</button>)}</div>
    <p>{({Auto:'Match resolution to this device.',Low:'Lower resolution for older phones.',Medium:'Smooth edges with moderate GPU use.',High:'Maximum detail with adaptive resolution up to 3×.'})[quality]}</p>
    {current!==quality && <button className="primary apply" onClick={()=>{saveGraphics({preset:quality,adaptive:true}); location.reload()}}>Apply and reload</button>}
  </Sheet>
}

function Components({car,v}){
  const rail=useRef()
  const [ends,setEnds]=useState([true,false])
  function update(){
    const n=rail.current
    setEnds([n.scrollLeft<1,n.scrollLeft+n.clientWidth>=n.scrollWidth-1])
  }
  function move(d){rail.current.scrollBy({left:d*rail.current.clientWidth*.76,behavior:'smooth'})}
  useEffect(()=>{
    const observer=new ResizeObserver(update)
    observer.observe(rail.current)
    return ()=>observer.disconnect()
  },[])
  return <section className="components" aria-label="Filter by component">
    <div className="row"><h2>Components</h2><div className="arrows">
      <Icon icon={ChevronLeft} label="Previous components" disabled={ends[0]} onClick={()=>move(-1)}/>
      <Icon icon={ChevronRight} label="More components" disabled={ends[1]} onClick={()=>move(1)}/>
    </div></div>
    <div className="rail" ref={rail} onScroll={update}>{car.systems.map(([name,title])=>
      <button className="component" key={name} disabled={v.loading} aria-pressed={name===v.mode}
        onClick={e=>{v.system(name);e.currentTarget.scrollIntoView({block:'nearest',inline:'nearest',behavior:'smooth'})}}>
        <img src={image(car.id,name)} alt="" draggable="false"/><span>{title}</span>
      </button>)}</div>
  </section>
}

function Player({car,v,track,lang,open,labels,setLabels}){
  const [cc,setCC]=useState(true), [muted,setMuted]=useState(false)
  const index=track.chapters.findLastIndex(([t])=>v.time>=t)
  const cue=cc?track.captions.find(c=>v.time>=c.start&&v.time<c.end):null
  const chapter=i=>v.seek(track.chapters[i]?.[0]??0)
  return <section className="player">
    <div className="caption" lang={langCode[lang]} aria-live="off">{cue?.text}</div>
    <div className="row chapter">
      <button className="chapterName" onClick={()=>open('chapters')} title="Chapters">
        <small><ListVideo size={16}/> {String(index+1).padStart(2,'0')} / {track.chapters.length} <ChevronDown size={14}/></small>
        <strong lang={langCode[lang]}>{track.title(v.time)}</strong>
      </button>
      <button className="badge" onClick={()=>open('language')}><Languages/>{languages[lang]}<ChevronDown size={15}/></button>
    </div>
    <input className="timeline" type="range" aria-label="Animation timeline" value={v.time}
      step=".01" min="0" max={car.duration} style={{'--progress':v.time/car.duration*100+'%'}}
      onChange={e=>v.seek(+e.target.value)}/>
    <div className="row transport">
      <div className="buttons">
        <Icon label="Previous chapter" icon={SkipBack} onClick={()=>chapter(v.time-track.chapters[index][0]>3?index:index-1)}/>
        <button className="play" aria-label={v.playing?'Pause animation':'Play animation'} disabled={v.loading} onClick={v.play}>
          {v.playing?<Pause fill="currentColor"/>:<Play size={21} fill="currentColor"/>}</button>
        <Icon label="Next chapter" icon={SkipForward} disabled={index===track.chapters.length-1} onClick={()=>chapter(index+1)}/>
        <span className="time">{stamp(v.time)} <span>/ {stamp(car.duration)}</span></span>
      </div>
      <div className="buttons">
        {car.id==='rav4'&&<Icon label="Part labels" icon={Tags} active={labels} aria-pressed={labels} onClick={()=>setLabels(!labels)}/>}
        <Icon label="Captions" icon={Captions} active={cc} aria-pressed={cc} onClick={()=>setCC(!cc)}/>
        <Icon label={muted?'Unmute':'Mute'} icon={muted?VolumeX:Volume2} onClick={()=>{
          v.audioProps.ref.current.muted=!muted;setMuted(!muted)
        }}/>
      </div>
    </div>
    {v.audioError&&<button className="retry" onClick={v.play}>Retry narration</button>}
  </section>
}

function App(){
  const [car,setCar]=useState(cars.rav4), [film,setFilm]=useState(false)
  const [lang,chooseLang]=useState(()=>{const code=read('language','en');return Object.hasOwn(languages,code)?code:'en'})
  const [sheet,open]=useState(null), [focus,setFocus]=useState(false), [labels,setLabels]=useState(true)
  const track=useMemo(()=>soundtrack(car.id,lang),[car,lang])
  const v=useStudio(car,film,lang,track,labels)
  const close=()=>open(null)
  useEffect(()=>{
    const escape=e=>{if(e.key==='Escape'&&!sheet){setFocus(false);v.select(null)}}
    window.addEventListener('keydown',escape)
    return ()=>window.removeEventListener('keydown',escape)
  },[sheet])
  const percentage=Math.round(v.amount*100)
  return <main className={[film?'film':'',focus?'focus':''].join(' ')}>
    <header>
      <div className="brand"><CarFront size={26}/><span>AutoSchema<b>3D</b></span></div>
      <nav aria-label="View">
        <button aria-pressed={!film} onClick={()=>setFilm(false)}><Box size={18}/>Exploded view</button>
        <button aria-pressed={film} onClick={()=>setFilm(true)}><Play size={16} fill="currentColor"/>Animation</button>
      </nav>
      <div className="tools">
        <button className="language" onClick={()=>open('language')} aria-label={'Narration language, '+languages[lang]}><Languages size={20}/><span>{languages[lang]}</span><ChevronDown size={14}/></button>
        <Icon label="Display settings" icon={Settings2} onClick={()=>open('settings')}/>
      </div>
    </header>
    <section className="stage" aria-label="3D vehicle viewer">
      <div className="row identity">
        <div>
          <h1><button onClick={()=>open('cars')} aria-haspopup="dialog">{car.name}<ChevronDown/></button></h1>
          <div className="spec">{car.spec}</div>
        </div>
        <Icon label={focus?'Exit expanded view':'Expand view'} icon={focus?Minimize:Maximize} onClick={()=>setFocus(!focus)}/>
      </div>
      <div className="viewport" aria-busy={v.loading}>
        <canvas style={{visibility:v.loading||v.error?'hidden':'visible'}} ref={v.canvas} tabIndex={0} role="img" aria-label={car.name+' 3D model. Drag or use arrows to orbit, pinch or use plus and minus to zoom.'}/>
        <div ref={v.markers} className="markers" hidden={v.loading||!film||!labels||car.id!=='rav4'} aria-hidden="true">
          {[0,1,2].map(i=><div key={i} hidden><i/><span/></div>)}
        </div>
        {v.loading&&<div className="loader">
          <img src={image(car.id)} alt=""/>
          <div className="loadMeter" role="progressbar" aria-label={'Loading '+car.name} aria-valuemin={0} aria-valuemax={100} aria-valuenow={v.progress}>
            <div><i style={{width:v.progress+'%'}}/></div><span>{v.progress}%</span>
          </div>
        </div>}
        {v.error&&<div className="error" role="alert">{v.error}<button className="primary" onClick={()=>location.reload()}>Reload</button></div>}
      </div>
      {!v.loading&&!v.error&&<div className="orbit">
        <Icon icon={Plus} label="Zoom in" onClick={()=>v.zoom(1.2)}/>
        <Icon icon={Minus} label="Zoom out" onClick={()=>v.zoom(1/1.2)}/>
        {!film&&<Icon icon={Rotate3D} label="Auto rotate" active={v.spin} aria-pressed={v.spin} onClick={()=>v.rotate(!v.spin)}/>}
        <Icon icon={RotateCcw} label="Reset view" onClick={v.reset}/>
      </div>}
      {v.selected&&!film&&<div className="part">
        <div><strong>{v.selected.name}</strong>{v.selected.description&&<p>{v.selected.description}</p>}</div>
        <Icon label="Deselect part" icon={X} onClick={()=>v.select(null)}/>
      </div>}
      {!film&&<div className="bar">
        <button className="primary" disabled={v.loading||!!v.error} onClick={v.toggle}>
          {percentage?<Combine size={18}/>:<Layers size={19}/>}{percentage?'Assemble':'Explode'}
        </button>
        <input type="range" aria-label="Part separation" min="0" max="100" value={percentage}
          style={{'--progress':percentage+'%'}} disabled={v.loading} onChange={e=>v.spread(+e.target.value/100)}/>
        <output>{percentage}%</output>
      </div>}
      {film&&!v.playing&&!v.loading&&!v.error&&v.time===0&&<button className="start primary" onClick={v.play}><Play size={18} fill="currentColor"/>Play animation</button>}
    </section>
    {film?<Player {...{car,v,track,lang,open,labels,setLabels}}/>:<Components key={car.id} {...{car,v}}/>}
    <audio {...v.audioProps}/>
    {sheet==='cars'&&<Sheet title="Select vehicle" close={close}>
      {values.map(c=><button key={c.id} className="option vehicle" onClick={()=>{setCar(c);close()}}>
        <img alt="" src={image(c.id)}/><span>{c.name}<small>{c.spec}</small></span>{car===c&&<Check/>}
      </button>)}
    </Sheet>}
    {sheet==='language'&&<Sheet title="Narration and captions" close={close}>
      {Object.entries(languages).map(([code,name],i)=><button className="option" key={code} onClick={()=>{
        chooseLang(code);persist('language',code);primeCache(code);close()
      }}><span lang={langCode[code]}>{name}</span><small>{['','Mandarin','Cantonese','Hindi','Bengali'][i]}</small>{lang===code&&<Check/>}</button>)}
    </Sheet>}
    {sheet==='chapters'&&<Sheet title="Chapters" close={close}>
      {track.chapters.map(([start,name])=><button key={start} className="option" onClick={()=>{v.seek(start);close()}}>
        <small>{stamp(start)}</small><span lang={langCode[lang]}>{name}</span>
      </button>)}
    </Sheet>}
    {sheet==='settings'&&<Settings close={close}/>}
  </main>
}
registerCache()
createRoot(document.getElementById('root')).render(<App/>)
