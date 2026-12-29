import React,{useEffect,useState,useRef,useLayoutEffect} from 'react'
import {createRoot} from 'react-dom/client'
import {ArrowRight,ArrowUpRight,ChevronDown,ChevronLeft,ChevronRight,Languages,Play,Search,Settings2,X} from 'lucide-react'
import {cars} from './catalog.js'
import {featured,filterCars,summary} from './showroom.js'
import {LanguageContext,useText,uiLocale} from './uiText.js'
import {commonText} from './commonText.js'
import {homeText,markerText} from './homeText.js'
import {languages} from './languageOptions.js'
import {routePath} from './routes.js'
import {read} from './storage.js'
import {registerCache} from './registerCache.js'
import {Brand,Icon,Settings,LanguageSheet} from './controls.jsx'
import {MakeFilter,MakeLogo} from './MakeFilter.jsx'
import './app.css'
import './home.css'

const tabs={showroom:'Showroom',vehicles:'Vehicles',animations:'Animations'}
function currentTab(){
  const key=location.hash.slice(1)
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

function Marker({part,side}){
  const t=useText(homeText)
  const [text,x,y]=part
  const front=side==='front'
  const edge=front?17:84, row=front?14:88
  return <div className={'callout '+side}>
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      <polyline points={[x+','+y,(edge+(front?4:-4))+','+row,edge+','+row].join(' ')}/>
    </svg>
    <i style={{left:x+'%',top:y+'%'}}/>
    <span>{markerText(t,text)}</span>
  </div>
}

// Keep only the current preview in the tab order. Native overflow handles
// trackpads and touch. Use pointer capture for mouse dragging on desktop.
function VehicleStrip({slides,index,setIndex}){
  const t=useText(homeText)
  const rail=useRef(null),drag=useRef(null)
  useLayoutEffect(()=>{
    const node=rail.current,button=node.children[index]
    const left=button.offsetLeft-(node.clientWidth-button.offsetWidth)/2
    // Jump directly across long stretches without loading every image in between.
    const nearby=Math.abs(node.scrollLeft-left)<node.clientWidth
    const animate=nearby&&!matchMedia('(prefers-reduced-motion: reduce)').matches
    node.scrollTo({left,behavior:animate?'smooth':'instant'})
  },[index])
  useEffect(()=>{
    const node=rail.current
    // A conventional mouse wheel can browse the rail. Release it at
    // either end, and leave trackpad swipes and pinch zoom to the browser.
    function wheel(e){
      if(e.ctrlKey||e.metaKey||e.shiftKey||e.deltaX||!e.deltaY||!e.cancelable)return
      const max=node.scrollWidth-node.clientWidth
      if(e.deltaY<0?node.scrollLeft<1:node.scrollLeft>=max-1)return
      const unit=e.deltaMode===1?24:e.deltaMode===2?node.clientWidth:1
      e.preventDefault()
      node.scrollBy({left:e.deltaY*unit,behavior:'instant'})
    }
    node.addEventListener('wheel',wheel,{passive:false})
    return ()=>node.removeEventListener('wheel',wheel)
  },[])
  function onKey(e){
    const count=slides.length
    const next={ArrowLeft:(index+count-1)%count,ArrowRight:(index+1)%count,Home:0,End:count-1}[e.key]
    if(typeof next!=='number'||e.altKey||e.ctrlKey||e.metaKey)return
    e.preventDefault()
    rail.current.children[next].focus({preventScroll:true})
    setIndex(next)
  }
  function start(e){
    drag.current=e.pointerType==='mouse'&&e.button===0?{x:e.clientX,scroll:rail.current.scrollLeft}:null
  }
  function move(e){
    const d=drag.current
    if(!d||!e.buttons)return
    const dx=e.clientX-d.x
    if(!d.active&&Math.abs(dx)>6){
      d.active=true
      rail.current.setPointerCapture(e.pointerId)
      rail.current.dataset.dragging='true'
    }
    if(d.active)rail.current.scrollLeft=d.scroll-dx
  }
  function stop(){
    drag.current=null
    delete rail.current.dataset.dragging
  }
  return <div ref={rail} className="vehicleStrip" role="group" aria-label={t('Choose vehicle')} onKeyDown={onKey}
    onPointerDown={start} onPointerMove={move} onPointerUp={stop} onPointerCancel={stop} onLostPointerCapture={stop}>
    {slides.map(({id,front},i)=><button key={id} aria-label={t('Show {name}',{name:cars[id].name})} title={cars[id].name}
      tabIndex={i===index?0:-1} aria-current={i===index||undefined} onClick={()=>setIndex(i)}>
      <img alt="" width="192" height="96" draggable="false" loading={Math.abs(i-index)<=3?'eager':'lazy'} fetchPriority={i===index?'auto':'low'}
        onLoad={e=>{e.currentTarget.dataset.ready='true'}}
        onError={e=>{
          const img=e.currentTarget
          if(img.src.includes('/hero/'))img.src='./showroom/cards/'+id+'.webp'
          else if(img.src.includes('/cards/'))img.src='./thumbs/'+id+'-all.webp'
        }}
        src={front?'./showroom/hero/'+id+'-small.webp':'./showroom/cards/'+id+'.webp'}/>
    </button>)}
  </div>
}

const nameOf=car=>car.id==='m3'?'BMW M3':car.id==='f90'?'BMW M5':car.name
const groups=[...new Set(featured.map(({id})=>cars[id].make))].sort().map(make=>({
  make,items:featured.filter(({id})=>cars[id].make===make).map(({id})=>cars[id]).sort((a,b)=>a.name.localeCompare(b.name)),
}))

function Hero({lang,index,setIndex}){
  const t=useText(homeText)
  const slide=featured[index],car=cars[slide.id]
  const touch=useRef(null)
  const move=dir=>setIndex(i=>(i+dir+featured.length)%featured.length)
  const [loaded,setLoaded]=useState('')
  function swipe(e){
    const start=touch.current,end=e.changedTouches[0]
    touch.current=null
    if(start&&end&&Math.abs(end.clientX-start.clientX)>50&&Math.abs(end.clientY-start.clientY)<45)move(end.clientX<start.clientX?1:-1)
  }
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
      <div className="displayCar" onTouchStart={e=>touch.current=e.touches.length===1?e.touches[0]:null} onTouchEnd={swipe} onTouchCancel={()=>touch.current=null}>
        <div className="displayArt" key={car.id}>
          {slide.front&&loaded!==car.id&&loaded!=='fallback-'+car.id&&<img alt="" className="draftCutaway" onError={e=>{e.currentTarget.hidden=true}} src={'./showroom/hero/'+car.id+'-small.webp'}/>}
          <img className="cutaway" width="1600" height="800" fetchPriority="high"
            alt={slide.front?t('{name} engineering cutaway',{name:car.name}):car.name} src={slide.front?'./showroom/hero/'+car.id+'.webp':'./showroom/cards/'+car.id+'.webp'}
            onLoad={e=>setLoaded(e.currentTarget.src.includes('/hero/')?car.id:'fallback-'+car.id)} onError={e=>{
              const img=e.currentTarget
              if(!img.src.endsWith('-all.webp')){
                img.alt=car.name
                img.src='./thumbs/'+car.id+'-all.webp'
              }
            }}/>
          {slide.front&&loaded===car.id&&<>
            <Marker side="front" part={slide.front}/>
            <Marker side="rear" part={slide.rear}/>
          </>}
        </div>
      </div>
      <div className="heroFooter">
        <span className="slideNumber">{String(index+1).padStart(2,'0')} <span>/ {featured.length}</span></span>
        <div className="featureName">
          <div className="modelLabel" aria-live="polite" aria-atomic="true">
            <MakeLogo make={car.make}/><strong>{nameOf(car)}</strong><ChevronDown aria-hidden="true" size={17}/>
          </div>
          <span>{summary(car)}</span>
          <select aria-label={t('Jump to vehicle')} value={car.id} onChange={e=>setIndex(featured.findIndex(s=>s.id===e.target.value))}>
            {groups.map(({make,items})=><optgroup key={make} label={make}>
              {items.map(c=><option key={c.id} value={c.id}>{c.name} · {summary(c)}</option>)}
            </optgroup>)}
          </select>
        </div>
        <div className="heroControls">
          <Icon label={t('Previous featured vehicle')} icon={ChevronLeft} onClick={()=>move(-1)}/>
          <Icon label={t('Next featured vehicle')} icon={ChevronRight} onClick={()=>move(1)}/>
        </div>
      </div>
      <VehicleStrip slides={featured} index={index} setIndex={setIndex}/>
    </div>
  </section>
}

function savedLanguage(){
  const value=read('language','en')
  return typeof value==='string'&&Object.hasOwn(languages,value)?value:'en'
}

function Home(){
  const [lang,setLang]=useState(savedLanguage)
  const t=useText(homeText,lang)
  const common=useText(commonText,lang)
  const [sheet,open]=useState(null)
  const [query,search]=useState('')
  const [make,setMake]=useState('')
  const [index,setIndex]=useState(()=>Math.max(0,featured.findIndex(item=>item.id===history.state?.showroomCar)))
  const [tab,setTab]=useState(currentTab)
  const film=tab==='animations'
  const results=tab==='showroom'?null:filterCars(cars,query,make)
  const close=()=>open(null)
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
    const change=()=>setTab(currentTab())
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
        {Object.entries(tabs).map(([key,name])=><a key={key} href={location.pathname+location.search+'#'+key} aria-current={key===tab?'page':undefined}>{t(name)}</a>)}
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
          <h1 id="libraryTitle">{t(film?'Animation library':'Vehicle library')}</h1>
          <span role="status">{t(film?(results.length===1?'{n} animation':'{n} animations'):(results.length===1?'{n} vehicle':'{n} vehicles'),{n:results.length})}</span>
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
        {results.map((car,i)=><a className="carCard" key={car.id} href={destination(car,film,lang)}
          onClick={e=>launch(e,car,film,t)}>
          <div className="cardImage">
            <img src={'./showroom/cards/'+car.id+'.webp'} alt="" width="800" height="450" loading={i<4?'eager':'lazy'}
              onError={e=>{if(!e.currentTarget.src.endsWith('-all.webp'))e.currentTarget.src='./thumbs/'+car.id+'-all.webp'}}/>
            {film&&<time>{Math.floor(car.duration/60)}:{String(car.duration%60).padStart(2,'0')}</time>}
          </div>
          <div className="cardMeta">
            <MakeLogo make={car.make}/>
            <div><strong>{nameOf(car)}</strong><span>{summary(car)}</span></div>
            {film?<Play size={18}/>:<ArrowUpRight size={20}/>}
          </div>
        </a>)}
      </div>
      {!results.length&&<div className="noResults">
        <h3>{t('No vehicles found')}</h3>
        <button onClick={()=>{search('');setMake('')}}>{t('Clear filters')}</button>
      </div>}
    </section>}
    {sheet==='settings'&&<Settings close={close}/>}
    {sheet==='language'&&<LanguageSheet lang={lang} select={setLang} close={close}/>}
  </main></LanguageContext.Provider>
}

createRoot(document.getElementById('root')).render(<Home/>)
