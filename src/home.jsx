import {vehiclePreview} from './vehiclePreview.js'
import React,{useEffect,useState,useLayoutEffect} from 'react'
import {createRoot} from 'react-dom/client'
import {ArrowRight,Box,ChevronDown,ChevronLeft,ChevronRight,Languages,Play,Search,Settings2,X} from 'lucide-react'
import {cars,manufacturers,vehiclesForMake} from './catalog.js'
import {useCarousel} from './useCarousel.js'
import {featured,filterCars,summary} from './showroom.js'
import {LanguageContext,useText,uiLocale} from './uiText.js'
import {commonText} from './commonText.js'
import {homeText} from './homeText.js'
import {languages} from './languageOptions.js'
import {routePath} from './routes.js'
import {read} from './storage.js'
import {registerCache} from './registerCache.js'
import {Brand,Icon,Sheet,Settings,LanguageSheet} from './controls.jsx'
import {MakeFilter,MakeLogo} from './MakeFilter.jsx'
import './app.css'
import './home.css'

const tabs={showroom:'Showroom',vehicles:'Vehicles'}
const desktopShowroom='(min-width:831px) and (min-height:531px)'
function currentTab(){
  const key=location.hash.slice(1)
  if(key==='animations')return 'vehicles'
  return Object.hasOwn(tabs,key)?key:'showroom'
}
const destination=(car,film,lang)=>'./'+routePath(car.id,film,lang)

// Use a normal same-tab link for a working Back button, history and shareable
// Pages URLs. Remember a deliberate Watch click only for this navigation.
function launch(event,car,film,t){
  if(event.metaKey||event.ctrlKey||event.shiftKey||event.altKey||event.button!==0)return
  const intro=document.getElementById('intro')
  intro.querySelector('[role=status]').textContent=t('Loading {name}',{name:car.name})
  intro.hidden=false
  try{
    sessionStorage.setItem('showroom-launch',JSON.stringify({path:event.currentTarget.pathname,film,when:Date.now()}))
  }catch{}
}

// The selected thumbnail is the only tab stop in the strip.
function VehicleStrip({slides,index,setIndex,rail,handlers}){
  const t=useText(homeText)
  useLayoutEffect(()=>{
    const node=rail.current,button=node.children[index]
    function center(smooth){
      if(node.dataset.wheeling||node.dataset.touchscroll||node.dataset.dragging)return
      const left=button.offsetLeft-(node.clientWidth-button.offsetWidth)/2
      // Jump directly across long stretches without loading every image in between.
      const nearby=Math.abs(node.scrollLeft-left)<node.clientWidth
      const animate=smooth&&nearby&&!matchMedia('(prefers-reduced-motion: reduce)').matches
      node.scrollTo({left,behavior:animate?'smooth':'instant'})
    }
    center(true)
    // Desktop changes the number of visible thumbnails as the window resizes.
    const desktop=matchMedia(desktopShowroom)
    function resize(){if(desktop.matches)center(false)}
    window.addEventListener('resize',resize)
    return ()=>window.removeEventListener('resize',resize)
  },[index,rail])
  function onKey(e){
    const count=slides.length
    const next={ArrowLeft:(index+count-1)%count,ArrowRight:(index+1)%count,Home:0,End:count-1}[e.key]
    if(typeof next!=='number'||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||e.nativeEvent.isComposing)return
    e.preventDefault()
    rail.current.children[next].focus({preventScroll:true})
    setIndex(next)
  }
  return <div ref={rail} className="vehicleStrip" role="group" aria-label={t('Choose vehicle')} onKeyDown={onKey} {...handlers}>
    {slides.map(({id},i)=><button key={id} aria-label={t('Show {name}',{name:cars[id].name})} title={cars[id].name}
      tabIndex={i===index?0:-1} aria-current={i===index||undefined} onClick={()=>setIndex(i)}>
      <img alt="" width="240" height="120" draggable="false" loading={Math.abs(i-index)<=3?'eager':'lazy'} fetchPriority={i===index?'auto':'low'}
        onLoad={e=>{e.currentTarget.dataset.ready='true'}}
        {...vehiclePreview(id)}/>
    </button>)}
    {/* Fill the two mobile edge slots on each side. Keep the real buttons
        first in DOM order for the carousel's index and keyboard handling. */}
    {[slides.length-2,slides.length-1,0,1].map((i,n)=>{
      const {id}=slides[i]
      return <button key={'edge-'+id} className={'railEdge '+(n<2?'leading':'trailing')}
        tabIndex={-1} aria-label={t('Show {name}',{name:cars[id].name})} onClick={()=>setIndex(i)}>
        <img alt="" width="240" height="120" draggable="false" loading="lazy" fetchPriority="low"
          onLoad={e=>{e.currentTarget.dataset.ready='true'}} {...vehiclePreview(id)}/>
      </button>
    })}
  </div>
}

const nameOf=car=>car.id==='m3'?'BMW M3':car.id==='f90'?'BMW M5':car.name
const groups=manufacturers.map(make=>({make,items:vehiclesForMake(make)}))

// Warm just the two neighbors at low priority. Conserve data on metered
// connections and keep outgoing artwork mounted during the slide.
function Artwork({slide,offset}){
  const t=useText(homeText)
  const car=cars[slide.id],active=offset===0
  const [loaded,setLoaded]=useState('')
  const preload=!navigator.connection?.saveData&&!matchMedia('(prefers-reduced-motion: reduce)').matches
  return <div className="carPage" style={{transform:'translateX('+offset*100+'%)','--page-offset':offset}}>
    <div className="displayArt" data-car={car.id} aria-hidden={!active||undefined}>
      {!loaded&&<img alt="" className="draftCutaway" fetchPriority={active?'auto':'low'}
        src={'./showroom/hero/'+car.id+'-small.webp'} onError={e=>{e.currentTarget.hidden=true}}/>}
      {(active||loaded||preload)&&<img className="cutaway" width="1600" height="800" fetchPriority={active?'high':'low'}
        alt={loaded==='fallback'?car.name:t('{name} engineering cutaway',{name:car.name})}
        src={'./showroom/hero/'+car.id+'.webp'}
        onLoad={e=>setLoaded(e.currentTarget.src.includes('/hero/')?'hero':'fallback')}
        onError={e=>{
          const img=e.currentTarget
          if(img.src.includes('/hero/'))img.src=vehiclePreview(car.id,true).src
          else img.hidden=true
        }}/>}
    </div>
  </div>
}

function Hero({lang,index,setIndex}){
  const t=useText(homeText)
  const car=cars[featured[index].id]
  const {rail,track,slots,handlers,move,select}=useCarousel(index,setIndex,featured.length)
  return <section className="hero" aria-label={t('Featured vehicles')} aria-roledescription={t('carousel')} data-car={car.id}>
    <div className="heroLayout">
      <div className="heroCopy">
        <div className="eyebrow">{t('Interactive engineering')}</div>
        <h1>{t('Explore what')}{uiLocale(lang)==='zh-Hans'?'':' '}<br/>{t('moves you')}<span>{t('.')}</span></h1>
        <p>{t('Take cars apart in 3D and see how')}<br className="desktopBreak"/>{t(' their systems work together.')}</p>
      </div>
      <div className="heroActions">
        <a className="exploreLink" href={destination(car,false,lang)} onClick={e=>launch(e,car,false,t)}>
          {t('Explore in 3D')} <ArrowRight strokeWidth={2.6}/>
        </a>
        <a className="watchLink" href={destination(car,true,lang)} onClick={e=>launch(e,car,true,t)}>
          <Play/> {t('Watch animation')}
        </a>
      </div>
      <div className="displayCar" {...handlers}>
        <div className="carTrack" ref={track}>
          {slots.map(({at,offset})=><Artwork key={featured[at].id} slide={featured[at]} offset={offset}/>)}
        </div>
      </div>
      <div className="heroFooter">
        <span className="slideNumber" style={{'--progress':(index+1)*100/featured.length+'%'}}>
          {String(index+1).padStart(2,'0')} <span>/ {featured.length}</span>
        </span>
        <div className="featureName">
          <div className="modelLabel" aria-live="polite" aria-atomic="true">
            <MakeLogo make={car.make}/><strong>{nameOf(car)}</strong><ChevronDown aria-hidden="true" size={17}/>
          </div>
          <span>{summary(car)}</span>
          <select aria-label={t('Jump to vehicle')} value={car.id} onChange={e=>select(featured.findIndex(s=>s.id===e.target.value))}>
            {groups.map(({make,items})=><optgroup key={make} label={make}>
              {items.map(c=><option key={c.id} value={c.id}>{c.name} · {summary(c)}</option>)}
            </optgroup>)}
          </select>
        </div>
        <div className="heroControls">
          <Icon label={t('Previous featured vehicle')} icon={ChevronLeft} aria-keyshortcuts="ArrowLeft" onClick={()=>move(-1)}/>
          <Icon label={t('Next featured vehicle')} icon={ChevronRight} aria-keyshortcuts="ArrowRight" onClick={()=>move(1)}/>
        </div>
      </div>
      <VehicleStrip rail={rail} handlers={handlers} slides={featured} index={index} setIndex={select}/>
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

function Home(){
  const [lang,setLang]=useState(savedLanguage)
  const t=useText(homeText,lang)
  const common=useText(commonText,lang)
  const [sheet,open]=useState(initialMobileSheet)
  const [query,search]=useState('')
  const [make,setMake]=useState('')
  const [index,setIndex]=useState(()=>Math.max(0,featured.findIndex(item=>item.id===history.state?.showroomCar)))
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
    // Carry the selected vehicle into the new history entry, including on
    // an immediate reload before a native hashchange would have fired.
    history.pushState({...history.state,showroomCar:featured[index].id},'',e.currentTarget.href)
    setTab(key)
  }
  useLayoutEffect(()=>{
    if(tab==='showroom')history.replaceState({...history.state,showroomCar:featured[index].id},'')
    document.documentElement.lang=uiLocale(lang)
    document.title='AutoSchema3D | '+t(tabs[tab])
  },[tab,index,lang,t])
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
      <Brand/>
      <nav aria-label={t('Browse')}>
        {Object.entries(tabs).map(([key,name])=><a key={key} href={location.pathname+location.search+'#'+key}
          onClick={e=>navigate(e,key)} aria-current={key===tab?'page':undefined}>{t(name)}</a>)}
      </nav>
      <div className="tools">
        <button className="language" onClick={()=>open('language')} aria-label={common('Language')+', '+languages[lang]}>
          <Languages size={20}/><span>{languages[lang]}</span><ChevronDown size={14}/>
        </button>
        <Icon label={common('Display settings')} icon={Settings2} onClick={()=>open('settings')}/>
      </div>
    </header>
    {tab==='showroom'?<Hero lang={lang} index={index} setIndex={setIndex}/>:
    <section key={tab} className="library" aria-labelledby="libraryTitle">
      <div className="libraryTools">
        <div className="libraryTitle">
          <h1 id="libraryTitle">{t('Vehicle library')}</h1>
          <span role="status">{t(results.length===1?'{n} vehicle':'{n} vehicles',{n:results.length})}</span>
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
              <Box size={16}/><span>{t('Explore in 3D')}</span><b>3D</b>
            </a>
            <a className="cardWatch" href={destination(car,true,lang)} onClick={e=>launch(e,car,true,t)}
              aria-label={t('Watch animation')+', '+car.name}>
              <Play size={14} fill="currentColor"/><span>{t('Watch')}</span><span className="mobileWatch">{t('Watch animation')}</span>
              <time dateTime={'PT'+car.duration+'S'}>{Math.floor(car.duration/60)}:{String(car.duration%60).padStart(2,'0')}</time>
            </a>
          </div>
        </article>)}
      </div>
      {!results.length&&<div className="noResults">
        <h3>{t('No vehicles found')}</h3>
        <button onClick={()=>{search('');setMake('')}}>{t('Clear filters')}</button>
      </div>}
    </section>}
    {sheet==='settings'&&<Settings close={close}/>}
    {sheet==='beta'&&tab==='showroom'&&<Sheet title={t('AutoSchema3D Beta')} close={close}>
      <div className="betaNotice">
        <p>{t('We’re refining the 3D models. Some parts, dimensions and animations may differ from the actual vehicle.')}</p>
        <p>{t('Use this demo to explore how cars work. For repairs, follow the manufacturer’s service manual.')}</p>
        <button className="primary apply" onClick={close}>{t('Enter showroom')} <ArrowRight size={18} aria-hidden="true"/></button>
      </div>
    </Sheet>}
    {sheet==='language'&&<LanguageSheet lang={lang} select={setLang} close={close}/>}
  </main></LanguageContext.Provider>
}

createRoot(document.getElementById('root')).render(<Home/>)
