import {PaintPicker} from './PaintPicker.jsx'
import {DirectoryDownload} from './directory/Download.jsx'
import {vehicles} from './directory/vehicles.js'
import {models} from './cars/models.js'
import React,{useState,useEffect,useLayoutEffect,useRef} from 'react'
import { createRoot } from 'react-dom/client'
import {ChevronDown, ChevronLeft, ChevronRight, Layers, Play, Pause, Settings2,
  Check, RotateCcw, Plus, Minus, Maximize, Minimize, X, Volume2, VolumeX,
  Captions, Tags, SkipBack, SkipForward, Languages, ListVideo, Rotate3D,
  Combine, Download, Share2, ScanLine, ScanSearch, Gauge} from 'lucide-react'
import {Specs} from './specs/Specs.jsx'
import {defaultTransparency} from './animation/transparency.js'
import {engineLink, parseRoute, routePath} from './routes.js'
import {cars,vehiclesForMake} from './catalog.js'
import {useSoundtrack,languages,langCode} from './languages.js'
import {read} from './storage.js'
import {Brand,Icon,Sheet,Settings,LanguageSheet} from './controls.jsx'
import {MakeFilter,MakeLogo} from './MakeFilter.jsx'
import {registerCache,primeCache} from './registerCache.js'
import {useStudio} from './useStudio.js'
import './app.css'

// Keep all relative assets (including audio) rooted at the app across pushState.
const root=new URL('.',document.baseURI)
document.querySelector('base').href=root.href
const shareRoot=import.meta.env.DEV ? 'https://wyu6609.github.io/AutoSchema3D/' : root
function readView(){
  const route=parseRoute(location.pathname,root.pathname)
  const saved=read('language','en')
  return {car:cars[route?.id??'rav4'],film:!!route?.film,
    directEngine:engineLink(route?.id,route?.film,location.search),
    lang:route?.lang??(Object.hasOwn(languages,saved)?saved:'en')}
}

const stamp=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')
const image=(id,name='all')=>'./thumbs/'+id+'-'+name+'.webp'
function Share({car,lang,directEngine=false}){
  const [result,setResult]=useState(null)
  const film=!!lang
  const label=film?'Share animation':'Share exploded view'
  const url=new URL(routePath(car.id,film,lang)+(directEngine?'?part='+models[car.id].part:''),shareRoot).href
  useEffect(()=>{
    if(result!=='copied')return
    const timer=setTimeout(()=>setResult(null),2000)
    return ()=>clearTimeout(timer)
  },[result])
  async function share(){
    if(navigator.share){
      try{return await navigator.share({title:document.title,url})}
      catch(error){if(error.name==='AbortError')return}
    }
    try{await navigator.clipboard.writeText(url);setResult('copied')}
    catch{setResult('manual')}
  }
  return <>
    <Icon label={label} icon={result==='copied'?Check:Share2} onClick={share}/>
    {result==='copied'&&<span className="copyNote" role="status">Link copied</span>}
    {result==='manual'&&<Sheet title={label} close={()=>setResult(null)}>
      <input className="shareUrl" aria-label="Share link" readOnly autoFocus value={url} onFocus={e=>e.target.select()}/>
    </Sheet>}
  </>
}

function VehiclePicker({car,choose,close}){
  const [make,setMake]=useState('')
  const results=vehiclesForMake(make)
  return <Sheet title="Select vehicle" close={close}>
    <div className="vehicleFilter">
      <MakeFilter value={make} onChange={setMake}/>
      <span role="status">{results.length} {results.length===1?'vehicle':'vehicles'}</span>
    </div>
    <div className="vehicleList" key={make}>
      {results.map(c=><button key={c.id} className="option vehicle" aria-current={car===c?'true':undefined}
        onClick={()=>{choose(c);close()}}>
        <img alt="" loading="lazy" decoding="async" src={image(c.id)}/><span><span className="makeName"><MakeLogo make={c.make}/><span>{c.name}</span></span><small>{c.spec}</small></span>{car===c&&<Check/>}
      </button>)}
    </div>
  </Sheet>
}

function Components({car,v,choosePart,film}){
  const rail=useRef()
  const [imagesReady,showImages]=useState(false)
  // Give the model a head start before fetching the hidden rail.
  const canLoadThumbs=!film && !v.error && (!v.loading || (v.switching && v.progress>=60))
  useEffect(()=>{
    if(!canLoadThumbs)return
    // Wait for the vehicle change's layout pass before assigning image URLs.
    const frame=requestAnimationFrame(()=>showImages(true))
    return ()=>cancelAnimationFrame(frame)
  },[canLoadThumbs])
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
  return <section className="components" inert={film} aria-label="Filter by component">
    <div className="row"><h2>Components</h2>
      <button className="highlightMode" type="button" onClick={()=>{
        if(!v.highlight && v.mode==='all')choosePart(car.id==='juniper'?'cut':car.id==='rav4'?'hybrid':'engine')
        v.toggleHighlight()
      }} aria-pressed={v.highlight}
        disabled={v.loading||!!v.error} title="Highlight selected components on the vehicle">
        <ScanSearch size={16} aria-hidden="true"/>Highlight
      </button>
      <div className="arrows">
        <Icon icon={ChevronLeft} label="Previous components" disabled={ends[0]} onClick={()=>move(-1)}/>
        <Icon icon={ChevronRight} label="More components" disabled={ends[1]} onClick={()=>move(1)}/>
      </div>
    </div>
    <div className="rail" ref={rail} onScroll={update}>{car.systems.map(([name,title])=>
      <button className="component" key={name} disabled={v.loading} aria-pressed={name===v.mode}
        data-highlight={v.highlight&&name===v.mode&&name!=='all'||undefined}
        onClick={e=>{choosePart(name);e.currentTarget.scrollIntoView({block:'nearest',inline:'nearest',behavior:'smooth'})}}>
        <img fetchPriority="low" src={imagesReady?image(car.id,name):undefined} alt="" draggable="false"/><span>{title}</span>
      </button>)}</div>
  </section>
}

function ChapterTrack({chapters,duration,index,time,seek,lang}){
  const [hover,setHover]=useState(null)
  const [keyboard,setKeyboard]=useState(false)
  const hideTimer=useRef()
  useEffect(()=>()=>clearTimeout(hideTimer.current),[])

  // Measure the visible rail, not the native slider's extra half-thumb at each end.
  function preview(e){
    clearTimeout(hideTimer.current)
    setKeyboard(false)
    const {left,width}=e.currentTarget.parentElement.getBoundingClientRect()
    const at=Math.max(0,Math.min(1,(e.clientX-left)/width))*duration
    setHover(chapters.findLastIndex(([start])=>start<=at))
  }
  function release(e){
    if(e.pointerType!=='mouse')hideTimer.current=setTimeout(()=>setHover(null),900)
  }
  function keyDown(e){
    setHover(null)
    setKeyboard(e.key!=='Escape')
    if(e.key==='PageUp'||e.key==='PageDown'){
      e.preventDefault()
      const next=Math.max(0,Math.min(chapters.length-1,index+(e.key==='PageUp'?1:-1)))
      seek(chapters[next][0])
    }
  }

  const highlighted=keyboard?index:hover
  const hint=chapters[highlighted]
  const end=i=>chapters[i+1]?.[0]??duration
  return <div className="chapterTrack">
    <div className="segments" aria-hidden="true">
      {chapters.map(([start],i)=>{
        const length=end(i)-start
        const fill=Math.max(0,Math.min(1,(time-start)/length))
        return <span key={start} className={i===highlighted?'preview':''}
          style={{width:length/duration*100+'%'}}><i style={{width:fill*100+'%'}}/></span>
      })}
    </div>
    <input className="timeline" type="range" aria-label="Animation timeline"
      aria-valuetext={stamp(time)+' / '+stamp(duration)+', '+(index+1)+' / '+chapters.length+', '+chapters[index][1]}
      lang={langCode[lang]} step=".01" min="0" max={duration} value={time}
      onChange={e=>seek(+e.target.value)} onPointerDown={preview} onPointerMove={preview}
      onPointerUp={release} onPointerCancel={()=>setHover(null)}
      onPointerLeave={e=>{if(e.pointerType==='mouse'&&!e.buttons)setHover(null)}}
      onFocus={e=>setKeyboard(e.target.matches(':focus-visible'))} onKeyDown={keyDown}
      onBlur={()=>{setKeyboard(false);setHover(null)}}/>
    {hint&&<div className="chapterHint" aria-hidden="true" lang={langCode[lang]}
      style={{'--position':(hint[0]+end(highlighted))/2/duration*100+'%'}}>
      <b>{stamp(hint[0])}</b><span>{hint[1]}</span>
    </div>}
  </div>
}

function Transparency({v}){
  const {transparency:value,setTransparency:change,automatic,inspecting}=v
  const reset=inspecting?'Reset transparency to '+defaultTransparency+'%':'Follow the animation’s transparency'
  return <div className="transparency">
    <label htmlFor="glassFade">Transparency</label>
    <input type="range" id="glassFade" min="0" max="100" value={value}
      aria-valuetext={value+'% transparent'+(!inspecting&&automatic?', automatic':'')} title="Transparency of surrounding components"
      style={{'--progress':value+'%'}} onChange={e=>change(e.target.valueAsNumber)}/>
    <span aria-hidden="true">{value}%</span>
    <button type="button" className="fadeReset" aria-label={inspecting?'Reset transparency':'Auto transparency'} title={reset}
      disabled={automatic} onClick={()=>change(undefined)}>
      {inspecting?<RotateCcw size={16} aria-hidden="true"/>:'Auto'}
    </button>
  </div>
}

function DownloadFilm({car,lang}){
  const release=car.id==='rav4'?'films-rav4-v7':'films-v6'
  const label='Download MP4, '+languages[lang]
  return <a className="icon download" download href={'https://github.com/wyu6609/AutoSchema3D/releases/download/'+release+'/AutoSchema3D-'+car.id+'-'+lang+'.mp4'}
    aria-label={label} title={label}><Download size={19} strokeWidth={1.85}/><span>MP4</span></a>
}

function Transport({car,v,track,lang,index,film,cc,setCC}){
  const [muted,setMuted]=useState(false)
  const chapter=i=>v.seek(track.chapters[i]?.[0]??0)
  return <div className="transport" inert={!film}>
    <div className="buttons">
      <Icon label="Previous chapter" icon={SkipBack} onClick={()=>chapter(v.time-track.chapters[index][0]>3?index:index-1)}/>
      <button className="play" aria-label={v.playing?'Pause animation':'Play animation'} disabled={v.loading||!!v.error} onClick={v.play}>
        {v.playing?<Pause fill="currentColor"/>:<Play size={21} fill="currentColor"/>}</button>
      <Icon label="Next chapter" icon={SkipForward} disabled={index===track.chapters.length-1} onClick={()=>chapter(index+1)}/>
    </div>
    <div className="scrub">
      <span className="time">{stamp(v.time)}</span>
      <ChapterTrack key={car.id} chapters={track.chapters} duration={car.duration} index={index}
        time={v.time} seek={v.seek} lang={lang}/>
      <span className="time">{stamp(car.duration)}</span>
    </div>
    <div className="buttons">
      <Icon label="Captions" icon={Captions} active={cc} aria-pressed={cc} onClick={()=>setCC(!cc)}/>
      <Icon label={muted?'Unmute':'Mute'} icon={muted?VolumeX:Volume2} onClick={()=>{
        v.audioProps.ref.current.muted=!muted;setMuted(!muted)
      }}/>
    </div>
    {v.audioError&&<button className="retry" onClick={v.play}>Retry narration</button>}
  </div>
}

function Chapters({v,track,lang,index,film,cc,focus}){
  const rail=useRef()
  const cue=cc?track.captions.find(c=>v.time>=c.start&&v.time<c.end):null
  const move=d=>rail.current.scrollBy({left:d*rail.current.clientWidth*.8,behavior:'smooth'})
  useLayoutEffect(()=>{
    if(!film)return
    const list=rail.current
    const active=list.children[index]
    if(!active || focus)return
    const reveal=()=>{
      const item=active.getBoundingClientRect(), box=list.getBoundingClientRect()
      if(item.left>=box.left && item.right<=box.right)return
      list.scrollBy({left:item.left-box.left+(item.width-box.width)/2,
        behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
    }
    const observer=new ResizeObserver(reveal)
    observer.observe(list)
    return ()=>observer.disconnect()
  },[film,index,track,focus])
  const title=track.title(v.time)
  return <section className="player" aria-label="Animation chapters" inert={!film}>
    <div className="row chapter">
      <h2><ListVideo size={20}/>Chapters <small>{index+1} / {track.chapters.length}</small></h2>
      <div className="caption" lang={langCode[lang]} aria-live="off">{track.retry?<button onClick={track.retry}>Retry captions</button>:cue?.text}</div>
      <div className="arrows">
        <Icon label="Earlier chapters" icon={ChevronLeft} onClick={()=>move(-1)}/>
        <Icon label="More chapters" icon={ChevronRight} onClick={()=>move(1)}/>
      </div>
    </div>
    <div className="chapterRail" ref={rail}>
      {track.chapters.map(([start,name],i)=><button key={start} aria-current={index===i?'step':undefined}
        title={name} onClick={()=>v.seek(start)}>
        <small>{index===i?<Play size={12} fill="currentColor"/>:String(i+1).padStart(2,'0')} <time>{stamp(start)}</time></small>
        <strong lang={langCode[lang]}>{i===index?title:name}</strong>
      </button>)}
    </div>
  </section>
}

// Keep the initial markup mounted through the first model download. React
// only updates the meter, so bootstrapping never restarts the drawing.
function useIntro(startup,progress,status,error) {
  useLayoutEffect(()=>{
    const intro=document.getElementById('intro')
    if(!intro)return
    if(error){intro.remove();return}
    intro.querySelector('progress').value=progress
    intro.querySelector('b').textContent=progress+'%'
    intro.querySelector('[role=status]').textContent=status
    if(startup)return
    intro.classList.add('ready')
    intro.setAttribute('aria-hidden','true')
    const timer=setTimeout(()=>intro.remove(),200)
    return ()=>clearTimeout(timer)
  },[startup,progress,status,error])
}

function VehicleLoading({progress,status}){
  return <div className="loader">
    <div className="loadPanel">
      <strong>Loading vehicle</strong>
      <progress className="loadMeter" aria-label="Loading vehicle" aria-describedby="loadStage"
        value={progress} max={100} aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100}/>
      <div className="loadInfo"><span id="loadStage" role="status">{status}</span><b>{progress}%</b></div>
    </div>
  </div>
}

function App(){
  const [view,setView]=useState(readView)
  const {car,film,lang}=view
  const [sheet,open]=useState(null), [focus,setFocus]=useState(false), [labels,setLabels]=useState(true)
  const track=useSoundtrack(car.id,lang)
  const v=useStudio(car,film,lang,track,labels,view.directEngine)
  const [cc,setCC]=useState(true)
  const index=track.chapters.findLastIndex(([start])=>v.time>=start)
  const resumeFilm=useRef(false)
  function showSpecs(){
    resumeFilm.current=film && v.playing
    if(resumeFilm.current)v.audioProps.ref.current.pause()
    open('specs')
  }
  function closeSpecs(){
    open(null)
    if(resumeFilm.current && v.audioProps.ref.current.paused)v.play()
    resumeFilm.current=false
  }
  function choosePart(name) {
    if(models[car.id]){
      const url=new URL(location.href)
      if(name==='engine')url.searchParams.set('part',models[car.id].part)
      else url.searchParams.delete('part')
      history.replaceState(null,'',url)
    }
    v.system(name)
  }
  useLayoutEffect(()=>{
    if(!v.loading&&!v.error)registerCache()
  },[v.loading,v.error])
  useEffect(()=>{
    const restore=()=>{open(null);setView(readView())}
    window.addEventListener('popstate',restore)
    return ()=>window.removeEventListener('popstate',restore)
  },[])
  useLayoutEffect(()=>{
    // Normalize the home page and short links without adding a Back step.
    const path=new URL(routePath(car.id,film,lang),root).pathname
    if(location.pathname!==path)history.replaceState(null,'',path+location.search+location.hash)
    document.title=car.name+' · '+(film?'Animation · '+languages[lang]:'Exploded view')+' | AutoSchema3D'
  },[car,film,lang])
  useEffect(()=>primeCache(lang,car.id),[lang,car.id])
  function navigate(change){
    const next={...view,...change}
    if(next.car!==car || next.film!==film || (film && next.lang!==lang)){
      const url=new URL(routePath(next.car.id,next.film,next.lang),root)
      url.search=location.search
      if(models[car.id])url.searchParams.delete('part')
      next.directEngine=!!(!next.film && next.car===car && models[car.id]?.part && v.inspectionMode==='engine')
      if(next.directEngine)url.searchParams.set('part',models[car.id].part)
      history.pushState(null,'',url)
    }
    setView(next)
  }
  const close=()=>open(null)
  useEffect(()=>{
    const escape=e=>{if(e.key==='Escape'&&!sheet){setFocus(false);v.select(null)}}
    window.addEventListener('keydown',escape)
    return ()=>window.removeEventListener('keydown',escape)
  },[sheet])
  const percentage=Math.round(v.amount*100)
  const startup=v.loading&&!v.switching
  useIntro(startup,v.progress,v.status,v.error)
  useEffect(()=>{
    if(startup)return
    let entry
    try{
      entry=JSON.parse(sessionStorage.getItem('showroom-launch'))
      sessionStorage.removeItem('showroom-launch')
    }catch{return}
    if(!v.error && film && entry?.film && entry.path===location.pathname && Date.now()-entry.when<60000
      && v.audioProps.ref.current?.paused)v.play()
  },[startup])
  return <>
  <main inert={startup} aria-busy={startup} className={[film?'film':'',focus?'focus':'',v.switching?'switching':''].join(' ')}>
    <header>
      <Brand/>
      <div className="tools">
        <button className="language" onClick={()=>open('language')} aria-label={'Narration language, '+languages[lang]}><Languages size={20}/><span>{languages[lang]}</span><ChevronDown size={14}/></button>
        <Icon label="Display settings" icon={Settings2} onClick={()=>open('settings')}/>
        <button className="modeToggle" disabled={v.loading||!!v.error} aria-label={film?'Exit animation':'Animation'}
          onClick={()=>{if(!film)v.startFilm();navigate({film:!film})}}>
          {film?<><X size={17}/>Exit animation</>:<><Play size={15} fill="currentColor"/>Animation</>}
        </button>
      </div>
    </header>
    <section className="stage" data-make={car.make} aria-label="3D vehicle viewer">
      <div className="glow" ref={v.glow} aria-hidden="true"/>
      <div className="row identity">
        <div className="vehicleName">
          <h1><button onClick={()=>open('cars')} aria-haspopup="dialog">{car.name}<ChevronDown/></button></h1>
          <div className="byline">
            <span className="spec">{car.spec}</span>
            <button type="button" className="specButton" onClick={showSpecs} aria-haspopup="dialog">
              <Gauge size={15} aria-hidden="true"/>Specs
            </button>
            <PaintPicker key={car.id} id={car.id} v={v}/>
          </div>
        </div>
        {(film||v.inspecting)&&<Transparency v={v}/>}
        <div className="viewTools">
          {film&&(vehicles[car.id]
            ? <DirectoryDownload key={car.id+'-'+lang} car={car} lang={lang} v={v}/>
            : <DownloadFilm car={car} lang={lang}/>)}
          <Share key={car.id+(film?lang:v.mode)} car={car} lang={film?lang:undefined} directEngine={models[car.id]&&v.mode==='engine'}/>
          <Icon label={focus?'Exit expanded view':'Expand view'} icon={focus?Minimize:Maximize} onClick={()=>setFocus(!focus)}/>
        </div>
      </div>
      <div className="viewport" aria-busy={v.loading}>
        <canvas style={{visibility:v.loading||v.error?'hidden':'visible'}} ref={v.canvas} tabIndex={0} role="img" aria-label={car.name+' 3D model. Drag or use arrows to orbit, pinch or use plus and minus to zoom.'}/>
        <div ref={v.markers} className="markers" data-language={lang} hidden={v.loading||!film||!labels} aria-hidden="true">
          {[0,1,2].map(i=><div key={i} hidden><i/><span/></div>)}
        </div>
        {v.error&&<div className="error" role="alert">{v.error}<button className="primary" onClick={()=>location.reload()}>Reload</button></div>}
      </div>
      {!v.loading&&!v.error&&<div className="orbit">
        {film?<button type="button" className={'icon xray followPart'+(v.follow?' active':'')} aria-pressed={v.follow}
          title={v.follow?'Show whole car':'Follow the narrated part'} aria-label="Follow part" onClick={v.toggleFollow}>
          <ScanSearch aria-hidden="true" size={18}/>Focus</button>:
          <button type="button" className={'icon xray'+(v.xray?' active':'')} aria-label="X-ray" title="X-ray" aria-pressed={v.xray} onClick={v.toggleXray}>
            <ScanLine size={18}/>X-ray
          </button>}
        <Icon icon={Plus} label="Zoom in" onClick={()=>v.zoom(1.2)}/>
        <Icon icon={Minus} label="Zoom out" onClick={()=>v.zoom(1/1.2)}/>
        {film?<button type="button" className={'icon xray'+(labels?' active':'')} aria-label="Part labels" title="Part labels"
          aria-pressed={labels} onClick={()=>setLabels(!labels)}><Tags size={18}/>Labels</button>:<Icon icon={Rotate3D} label="Auto rotate" active={v.spin} aria-pressed={v.spin} onClick={()=>v.rotate(!v.spin)}/>}
        <Icon icon={RotateCcw} label="Reset view" onClick={v.reset}/>
      </div>}
      {v.selected&&!film&&<div className="part">
        <div><strong>{v.selected.name}</strong>{v.selected.description&&<p>{v.selected.description}</p>}</div>
        <Icon label="Deselect part" icon={X} onClick={()=>v.select(null)}/>
      </div>}
      <div className="dock">
        <div className="bar" inert={film}>
          <button className="primary" disabled={v.loading||!!v.error} onClick={v.toggle}>
            {percentage?<Combine size={18}/>:<Layers size={19}/>}{percentage?'Assemble':'Explode'}
          </button>
          <input type="range" aria-label="Part separation" min="0" max="100" value={percentage}
            style={{'--progress':percentage+'%'}} disabled={v.loading} onChange={e=>v.spread(+e.target.value/100)}/>
          <output>{percentage}%</output>
        </div>
        <Transport {...{car,v,track,lang,index,film,cc,setCC}}/>
      </div>
      {v.switching&&<VehicleLoading {...v}/>}
    </section>
    <div className="tray">
      <Components key={car.id} {...{car,v,choosePart,film}}/>
      <Chapters {...{v,track,lang,index,film,cc,focus}}/>
    </div>
    <audio {...v.audioProps}/>
    {sheet==='specs'&&<Sheet title="Vehicle specs" close={closeSpecs}>
      <Specs car={car} image={image(car.id)}/>
    </Sheet>}
    {sheet==='cars'&&<VehiclePicker car={car} choose={c=>navigate({car:c})} close={close}/>}
    {sheet==='language'&&<LanguageSheet lang={lang} select={code=>navigate({lang:code})} close={close}/>}
    {sheet==='settings'&&<Settings close={close}/>}
  </main>
  </>
}
createRoot(document.getElementById('root')).render(<App/>)
