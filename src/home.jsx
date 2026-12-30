import atlas from './showroomAtlas.json'
import {vehiclePreview} from './vehiclePreview.js'
import {durationStamp,tourDuration} from './tourTiming.js'
import React,{useEffect,useState,useLayoutEffect} from 'react'
import {createRoot} from 'react-dom/client'
import {ArrowLeft,ArrowRight,Box,Car,ChevronDown,ChevronLeft,ChevronRight,Languages,LayoutGrid,Play,Search,Settings2,X} from 'lucide-react'
import {cars} from './catalog.js'
import {useCarousel} from './useCarousel.js'
import {slides,filterCars,summary,resolveFeaturedIndex} from './showroom.js'
import {LanguageContext,useText,uiLocale} from './uiText.js'
import {commonText} from './commonText.js'
import {homeText} from './homeText.js'
import {languages} from './languageOptions.js'
import {routePath} from './routes.js'
import {read,persist} from './storage.js'
import {registerCache} from './registerCache.js'
import {Brand,Icon,Welcome,Settings,LanguageSheet} from './controls.jsx'
import {MakeFilter,MakeLogo} from './MakeFilter.jsx'
import './app.css'
import './home.css'

const tabs={showroom:'Showroom',vehicles:'Vehicles'}
const desktopShowroom='(min-width:831px) and (min-height:531px)'
const tabUrl=key=>location.pathname+location.search+'#'+key
function currentTab(){
  const key=location.hash.slice(1)
  if(key==='animations')return 'vehicles'
  return Object.hasOwn(tabs,key)?key:'showroom'
}
const destination=(car,film,lang)=>'./'+routePath(car.id,film,lang)

// Use a normal same-tab link for a working Back button, history and shareable
// Pages URLs. Remember a deliberate Watch click only for this navigation.
function launch(event,car,film,t,rememberFeatured=false){
  if(event.metaKey||event.ctrlKey||event.shiftKey||event.altKey||event.button!==0)return
  if(rememberFeatured)saveCar(car.id)
  const intro=document.getElementById('intro')
  intro.querySelector('[role=status]').textContent=t('Loading {name}',{name:car.name})
  intro.hidden=false
  try{
    sessionStorage.setItem('showroom-launch',JSON.stringify({path:event.currentTarget.pathname,film,when:Date.now()}))
  }catch{}
}

// One small decoded sheet covers every jump, including Home/End and direction
// changes. Fetch the normal pictures for the visible window only after settling.
function useShowroomImages(index){
  const [settled,setSettled]=useState(index)
  const [sheet,setSheet]=useState(null)
  const [idleIndex,setIdleIndex]=useState(null)
  const saver=!!navigator.connection?.saveData
  const limited=saver||['slow-2g','2g','3g'].includes(navigator.connection?.effectiveType)
  const requestSheet=!saver
  useEffect(()=>{
    // The selected draft and thumbnail start together. A fling should not
    // queue full-size images or neighboring strips for each skipped model.
    const draft=setTimeout(()=>setSettled(index),70)
    const neighbors=setTimeout(()=>setIdleIndex(index),250)
    return ()=>{clearTimeout(draft);clearTimeout(neighbors)}
  },[index])
  useEffect(()=>{
    if(!requestSheet)return
    let disposed=false
    const image=new Image()
    image.decoding='async'
    image.fetchPriority='low'
    image.src='./showroom/'+atlas.file
    // A failed preview must never block the individual images.
    image.decode().then(()=>{if(!disposed)setSheet(image)}).catch(()=>{})
    return ()=>{disposed=true}
  },[requestSheet])
  return {settled,sheet,limited,idle:index===idleIndex}
}

const tiles=new Map(atlas.ids.map((id,i)=>[id,i*2]))
function QuickPreview({id,sheet,strip=false,unavailable=false}){
  const t=useText(homeText)
  if(!sheet||!tiles.has(id))return <span className="loadingCar" aria-hidden={strip||undefined}>
    <Car aria-hidden="true" strokeWidth={1.15}/>
    {!strip&&<span>{t(unavailable?'Preview unavailable for {name}':'Loading {name}',{name:cars[id].name})}</span>}
  </span>
  const tile=tiles.get(id)+(strip?1:0)
  const {columns,rows}=atlas
  const Element=strip?'span':'div'
  return <Element className="quickPreview" aria-hidden="true" data-ready="true" style={{
    backgroundImage:'url("'+sheet.src+'")',
    backgroundSize:columns*100+'% '+rows*100+'%',
    backgroundPosition:(tile%columns)*100/(columns-1)+'% '+Math.floor(tile/columns)*100/(rows-1)+'%',
  }}/>
}

const StripPreview=React.memo(function StripPreview({id,near,sheet,selected}){
  const [ready,setReady]=useState(false)
  return <span className="stripPreview">
    {!ready&&<QuickPreview id={id} sheet={sheet} strip/>}
    {(near||ready)&&<img alt="" width="240" height="120" draggable="false" decoding="async" fetchPriority={selected?'high':'low'}
      data-ready={ready||undefined} onLoad={e=>decodePreview(e,()=>setReady(true))} {...vehiclePreview(id)}/>}
  </span>
})

// The selected thumbnail is the only tab stop in the strip.
function VehicleStrip({slides,index,setIndex,rail,handlers,settled,sheet,limited,idle}){
  const count=matchMedia('(max-width:830px)').matches?(limited?5:7):9
  const start=Math.max(0,Math.min(slides.length-count,settled-Math.floor(count/2)))
  const t=useText(homeText)
  function onKey(e){
    const count=slides.length
    const focused=Array.prototype.indexOf.call(rail.current.children,e.target)
    const base=e.repeat&&focused>=0?focused:index
    const next={ArrowLeft:Math.max(0,base-1),ArrowRight:Math.min(count-1,base+1),Home:0,End:count-1}[e.key]
    if(typeof next!=='number'||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||e.nativeEvent.isComposing)return
    e.preventDefault()
    rail.current.children[next].focus({preventScroll:true})
    setIndex(next)
  }
  return <div ref={rail} className="vehicleStrip" role="group" aria-label={t('Choose vehicle')} onKeyDown={onKey} {...handlers}>
    {slides.map(({id},i)=><button key={id} aria-label={t('Show {name}',{name:cars[id].name})} title={cars[id].name}
      tabIndex={i===index?0:-1} aria-current={i===index||undefined} onClick={()=>setIndex(i)}>
      <StripPreview id={id} selected={i===index}
        near={i===index&&i===settled||idle&&i>=start&&i<start+count} sheet={sheet}/>
    </button>)}
  </div>
}

const nameOf=car=>car.id==='m3'?'BMW M3':car.id==='f90'?'BMW M5':car.name

async function decodePreview(event,ready){
  const img=event.currentTarget,url=img.src
  try{await img.decode()}catch{if(!img.naturalWidth)return}
  if(img.isConnected&&img.src===url)ready(url)
}

// Keep the last successfully decoded layer visible until its replacement is
// ready. Outgoing cars can keep their image, but never start a large download.
function Artwork({slide,offset,settled,sheet,limited,idle}){
  const t=useText(homeText)
  const car=cars[slide.id],active=offset===0
  const [loaded,setLoaded]=useState('')
  const [draft,setDraft]=useState('')
  const loadDraft=draft==='ready'||settled&&(active||idle&&!limited)
  return <div className="carPage" style={{transform:'translateX('+offset*100+'%)','--page-offset':offset}}>
    <div className="displayArt" data-car={car.id} aria-hidden={!active||undefined}>
      {(!loaded||loaded==='unavailable')&&draft!=='ready'&&<QuickPreview id={car.id} sheet={sheet} unavailable={loaded==='unavailable'}/>}
      {(!loaded||loaded==='unavailable')&&loadDraft&&draft!=='failed'&&<img alt="" className="draftCutaway" decoding="async" fetchPriority={active?'high':'low'} data-ready={draft||undefined}
        src={'./showroom/hero/'+car.id+'-small.webp'} onLoad={e=>decodePreview(e,()=>setDraft('ready'))}
        onError={()=>setDraft('failed')}/>}
      {(!!loaded||active&&settled&&draft)&&<img className="cutaway" width="1600" height="800" decoding="async"
        data-ready={loaded||undefined} fetchPriority={active?'high':'low'}
        alt={loaded==='fallback'?car.name:t('{name} engineering cutaway',{name:car.name})}
        src={'./showroom/hero/'+car.id+'.webp'}
        onLoad={e=>decodePreview(e,url=>setLoaded(url.includes('/hero/')?'hero':'fallback'))}
        onError={e=>{
          const img=e.currentTarget
          if(img.src.includes('/hero/'))img.src=vehiclePreview(car.id,true).src
          else {img.hidden=true;setLoaded('unavailable')}
        }}/>}
    </div>
  </div>
}

function Hero({lang,index,setIndex,navigate}){
  const t=useText(homeText)
  const car=cars[slides[index].id]
  const {settled,sheet,limited,idle}=useShowroomImages(index)
  const {rail,track,slots,handlers,move,select}=useCarousel(index,setIndex,slides.length)
  return <section className="hero" aria-label={t('Featured vehicles')} aria-roledescription={t('carousel')} data-car={car.id}>
    <div className="heroLayout">
      <div className="heroCopy">
        <div className="eyebrow">{t('Interactive engineering')}</div>
        <h1>{t('Explore what')}{uiLocale(lang)==='zh-Hans'?'':' '}<br/>{t('moves you')}<span>{t('.')}</span></h1>
        <p>{t('Take cars apart in 3D and see how')}<br className="desktopBreak"/>{t(' their systems work together.')}</p>
      </div>
      <div className="heroActions">
        <a className="exploreLink" href={destination(car,false,lang)} onClick={e=>launch(e,car,false,t,true)}>
          {t('Explore in 3D')} <ArrowRight strokeWidth={2.6}/>
        </a>
        <a className="watchLink" href={destination(car,true,lang)} onClick={e=>launch(e,car,true,t,true)}>
          <Play/> {t('Watch animation')}
        </a>
      </div>
      <div className="displayCar" {...handlers}>
        <div className="carTrack" ref={track}>
          {slots.map(({at,offset})=><Artwork key={slides[at].id} slide={slides[at]} offset={offset} sheet={sheet} limited={limited} idle={idle} settled={index===settled}/>)}
        </div>
      </div>
      <div className="heroFooter">
        <div className="featureName">
          <div className="modelLabel" aria-live="polite" aria-atomic="true">
            <MakeLogo make={car.make}/><strong>{nameOf(car)}</strong>
          </div>
          <span>{summary(car)}</span>
        </div>
        <a className="browseCars" href={tabUrl('vehicles')} onClick={e=>navigate(e,'vehicles')}>
          <LayoutGrid size={17} strokeWidth={1.95}/>{t('All vehicles')}
        </a>
        <div className="heroControls">
          <Icon label={t('Previous featured vehicle')} icon={ChevronLeft} aria-keyshortcuts="ArrowLeft" disabled={index===0} onClick={()=>move(-1)}/>
          <Icon label={t('Next featured vehicle')} icon={ChevronRight} aria-keyshortcuts="ArrowRight" disabled={index===slides.length-1} onClick={()=>move(1)}/>
        </div>
      </div>
      <VehicleStrip idle={idle} settled={settled} sheet={sheet} limited={limited} rail={rail} handlers={handlers} slides={slides} index={index} setIndex={select}/>
    </div>
  </section>
}

function savedLanguage(){
  const value=read('language','en')
  return typeof value==='string'&&Object.hasOwn(languages,value)?value:'en'
}

const betaKey='autoschema3d-beta-v1'
function initialMobileSheet(){
  if(currentTab()!=='showroom'||!matchMedia('(max-width:830px)').matches)return null
  try{if(sessionStorage.getItem(betaKey))return null}catch{}
  return 'beta'
}

function saveCar(id){
  persist('featuredVehicle',id)
  if(history.state?.showroomCar!==id)history.replaceState({...history.state,showroomCar:id},'')
}

function Home(){
  const [lang,setLang]=useState(savedLanguage)
  const t=useText(homeText,lang)
  const common=useText(commonText,lang)
  const [sheet,open]=useState(initialMobileSheet)
  const [query,search]=useState('')
  const [make,setMake]=useState('')
  const [index,setIndex]=useState(()=>resolveFeaturedIndex(read('featuredVehicle',history.state?.showroomCar)))
  const [tab,setTab]=useState(currentTab)
  const results=tab==='showroom'?null:filterCars(cars,query,make)
  // Include desktop visitors who arrive through a link to the vehicle library.
  useLayoutEffect(()=>{
    if(tab!=='showroom'||!matchMedia(desktopShowroom).matches)return
    try{if(localStorage.getItem(betaKey))return}catch{}
    try{if(sessionStorage.getItem(betaKey))return}catch{}
    open('beta')
  },[tab])
  const close=()=>{
    if(sheet==='beta'){
      try{sessionStorage.setItem(betaKey,'seen')}catch{}
      if(matchMedia(desktopShowroom).matches){
        try{localStorage.setItem(betaKey,'seen')}catch{}
      }
    }
    open(null)
  }
  function navigate(e,key){
    if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.button!==0)return
    e.preventDefault()
    if(tab===key)return
    if(key==='showroom'&&history.state?.fromShowroom){history.back();return}
    // Save even if the user navigates before the last scroll has settled.
    if(tab==='showroom')saveCar(slides[index].id)
    history.pushState({...history.state,showroomCar:slides[index].id,fromShowroom:key==='vehicles'},'',e.currentTarget.href)
    setTab(key)
  }
  useLayoutEffect(()=>{
    if(tab!=='showroom')return
    // Coalesce history writes while coasting through multiple vehicles.
    const save=()=>saveCar(slides[index].id)
    const timer=setTimeout(save,140)
    window.addEventListener('pagehide',save)
    return ()=>{clearTimeout(timer);window.removeEventListener('pagehide',save)}
  },[tab,index])
  useLayoutEffect(()=>{
    document.documentElement.lang=uiLocale(lang)
    document.title='AutoSchema3D | '+t(tabs[tab])
  },[tab,lang,t])
  useLayoutEffect(()=>{
    const intro=document.getElementById('intro')
    const reset=event=>{
      intro.hidden=true
      if(event?.persisted)setLang(savedLanguage())
    }
    const sync=()=>setLang(savedLanguage())
    const change=()=>{
      const next=currentTab()
      if(location.hash==='#animations')history.replaceState(history.state,'','#vehicles')
      setTab(next)
    }
    change()
    reset()
    window.addEventListener('storage',sync)
    window.addEventListener('pageshow',reset)
    window.addEventListener('hashchange',change)
    return ()=>{
      window.removeEventListener('storage',sync)
      window.removeEventListener('pageshow',reset)
      window.removeEventListener('hashchange',change)
    }
  },[])
  useEffect(()=>{registerCache()},[])
  return <LanguageContext.Provider value={lang}><main className="showroom">
    <header>
      {tab==='vehicles'&&<div className="returnTitle">
        <a className="returnArrow" aria-label={t('Showroom')} href={tabUrl('showroom')} onClick={e=>navigate(e,'showroom')}><ArrowLeft size={22}/></a>
        <h1>{t('All vehicles')}</h1>
        <span aria-live="polite">{results.length}</span>
      </div>}
      <Brand/>
      <div className="tools">
        {tab==='showroom'?
          <a className="wideBrowse" href={tabUrl('vehicles')} onClick={e=>navigate(e,'vehicles')}>
            <LayoutGrid size={18} strokeWidth={1.9}/>{t('All vehicles')}
          </a>:
          <a className="wideBrowse" href={tabUrl('showroom')} onClick={e=>navigate(e,'showroom')}>
            <ArrowLeft size={18}/>{t('Showroom')}
          </a>}
        <button className="language" onClick={()=>open('language')} aria-label={common('Language')+', '+languages[lang]}>
          <Languages size={20}/><span>{languages[lang]}</span><ChevronDown size={14}/>
        </button>
        <Icon label={common('Display settings')} icon={Settings2} onClick={()=>open('settings')}/>
      </div>
    </header>
    {tab==='showroom'?<Hero lang={lang} index={index} setIndex={setIndex} navigate={navigate}/>:
    <section key={tab} className="library" aria-label={t('All vehicles')}>
      <div className="libraryTools">
        <div className="libraryTitle">
          <h1 id="libraryTitle">{t('All vehicles')}</h1>
          <span role="status" aria-label={t(results.length===1?'{n} vehicle':'{n} vehicles',{n:results.length})}>{results.length}</span>
        </div>
        <div className="filters">
          <div className="searchBox">
            <Search size={19}/>
            <input aria-label={t('Search vehicles')} placeholder={t('Search vehicles')} value={query} onChange={e=>search(e.target.value)}/>
            {query&&<button aria-label={t('Clear search')} onClick={()=>search('')}><X size={17}/></button>}
          </div>
          <MakeFilter value={make} onChange={setMake} all="All makes"/>
        </div>
      </div>
      {results.length>0&&<p className="catalogHint">{t('Tap a car to explore in 3D.')}</p>}
      <div className="vehicleGrid">
        {results.map((car,i)=><article className="carCard" key={car.id}>
          <div className="cardImage">
            <img {...vehiclePreview(car.id,true)} alt="" width="640" height="360" loading={i<4?'eager':'lazy'}/>
          </div>
          <div className="cardMeta">
            <MakeLogo make={car.make}/>
            <div><strong>{nameOf(car)}</strong><span>{summary(car)}</span></div>
          </div>
          <div className="cardActions">
            <a className="cardExplore" href={destination(car,false,lang)} onClick={e=>launch(e,car,false,t)}
              aria-label={t('Explore in 3D')+', '+car.name}>
              <Box size={16}/><b>3D</b>
            </a>
            <a className="cardWatch" href={destination(car,true,lang)} onClick={e=>launch(e,car,true,t)}
              aria-label={t('Watch animation')+', '+car.name}>
              <Play size={14} fill="currentColor"/><span>{t('Watch animation')}</span>
              <time dateTime={'PT'+tourDuration(car.duration)+'S'}>{durationStamp(car.duration)}</time>
            </a>
          </div>
        </article>)}
      </div>
      {!results.length&&<div className="noResults">
        <h3>{t('No vehicles found')}</h3>
        <button onClick={()=>{search('');setMake('')}}>{t('Clear filters')}</button>
      </div>}
    </section>}
    {sheet==='settings'&&<Settings close={close} showWelcome={()=>open('welcome')}/>}
    {sheet==='beta'&&tab==='showroom'&&<Welcome close={close} startup/>}
    {sheet==='welcome'&&<Welcome close={close}/>}
    {sheet==='language'&&<LanguageSheet lang={lang} select={setLang} close={close}/>}
  </main></LanguageContext.Provider>
}

createRoot(document.getElementById('root')).render(<Home/>)
