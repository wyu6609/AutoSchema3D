import React,{useEffect,useState,useRef,useLayoutEffect} from 'react'
import {createRoot} from 'react-dom/client'
import {ArrowRight,ArrowUpRight,ChevronDown,ChevronLeft,ChevronRight,Languages,Play,Search,Settings2,X} from 'lucide-react'
import {cars} from './catalog.js'
import {featured,filterCars,summary} from './showroom.js'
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
function launch(event,car,film){
  if(event.metaKey||event.ctrlKey||event.shiftKey||event.altKey||event.button!==0)return
  const intro=document.getElementById('intro')
  intro.querySelector('[role=status]').textContent='Loading '+car.name
  intro.hidden=false
  try{
    sessionStorage.setItem('showroom-launch',JSON.stringify({path:event.currentTarget.pathname,film,when:Date.now()}))
  }catch{}
}

function Marker({part,side}){
  const [text,x,y]=part
  const front=side==='front'
  const edge=front?17:84, row=front?14:88
  return <div className={'callout '+side}>
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      <polyline points={[x+','+y,(edge+(front?4:-4))+','+row,edge+','+row].join(' ')}/>
    </svg>
    <i style={{left:x+'%',top:y+'%'}}/>
    <span>{text}</span>
  </div>
}

function Hero({lang,index,setIndex}){
  const slide=featured[index],car=cars[slide.id]
  const touch=useRef(null)
  const move=dir=>setIndex(i=>(i+dir+featured.length)%featured.length)
  const [loaded,setLoaded]=useState('')
  function swipe(e){
    const start=touch.current,end=e.changedTouches[0]
    touch.current=null
    if(start&&Math.abs(end.clientX-start.clientX)>50&&Math.abs(end.clientY-start.clientY)<45)move(end.clientX<start.clientX?1:-1)
  }
  return <section className="hero" aria-label="Featured vehicles" aria-roledescription="carousel" data-car={car.id}>
    <div className="heroLayout">
      <div className="heroCopy">
        <div className="eyebrow">Interactive engineering</div>
        <h1>Explore what<br/>moves you<span>.</span></h1>
        <p>Take cars apart in 3D and see how<br className="desktopBreak"/> their systems work together.</p>
      </div>
      <div className="heroActions">
        <a className="exploreLink" href={destination(car,false,lang)} onClick={e=>launch(e,car,false)}>
          Explore in 3D <ArrowRight strokeWidth={2.6}/>
        </a>
        <a className="watchLink" href={destination(car,true,lang)} onClick={e=>launch(e,car,true)}>
          <Play/> Watch animation
        </a>
      </div>
      <div className="displayCar" onTouchStart={e=>touch.current=e.touches[0]} onTouchEnd={swipe}>
        <div className="displayArt" key={car.id}>
          <img className="cutaway" width="1600" height="800" fetchPriority="high"
            alt={car.name+' engineering cutaway'} src={'./showroom/hero/'+car.id+'.webp'}
            onLoad={e=>setLoaded(e.currentTarget.src.endsWith('-all.webp')?'':car.id)} onError={e=>{
              if(!e.currentTarget.src.endsWith('-all.webp'))e.currentTarget.src='./thumbs/'+car.id+'-all.webp'
            }}/>
          {loaded===car.id&&<>
            <Marker side="front" part={slide.front}/>
            <Marker side="rear" part={slide.rear}/>
          </>}
        </div>
      </div>
      <div className="heroFooter">
        <div className="pages" aria-label="Choose featured vehicle">
          {featured.map((item,i)=><button key={item.id} aria-label={'Show '+cars[item.id].name} aria-current={index===i||undefined}
            onClick={()=>setIndex(i)}/>)}
        </div>
        <div className="featureName" aria-live="polite" aria-atomic="true">
          <MakeLogo make={car.make}/><strong>{car.id==='m3'?'BMW M3':car.name}</strong><span>{summary(car)}</span>
        </div>
        <div className="heroControls">
          <Icon label="Previous featured vehicle" icon={ChevronLeft} onClick={()=>move(-1)}/>
          <Icon label="Next featured vehicle" icon={ChevronRight} onClick={()=>move(1)}/>
        </div>
      </div>
    </div>
  </section>
}

function Home(){
  const [lang,setLang]=useState(()=>{
    const value=read('language','en')
    return Object.hasOwn(languages,value)?value:'en'
  })
  const [sheet,open]=useState(null)
  const [query,search]=useState('')
  const [make,setMake]=useState('')
  const [index,setIndex]=useState(0)
  const [tab,setTab]=useState(currentTab)
  const film=tab==='animations'
  const results=tab==='showroom'?null:filterCars(cars,query,make)
  const close=()=>open(null)
  useLayoutEffect(()=>{
    document.title='AutoSchema3D | '+tabs[tab]
  },[tab])
  useLayoutEffect(()=>{
    const intro=document.getElementById('intro')
    const reset=()=>{intro.hidden=true}
    const change=()=>setTab(currentTab())
    reset()
    window.addEventListener('pageshow',reset)
    window.addEventListener('hashchange',change)
    return ()=>{
      window.removeEventListener('pageshow',reset)
      window.removeEventListener('hashchange',change)
    }
  },[])
  useEffect(()=>{registerCache()},[])
  return <main className="showroom">
    <header>
      <Brand/>
      <nav aria-label="Browse">
        {Object.entries(tabs).map(([key,name])=><a key={key} href={'#'+key} aria-current={key===tab?'page':undefined}>{name}</a>)}
      </nav>
      <div className="tools">
        <button className="language" onClick={()=>open('language')} aria-label={'Narration language, '+languages[lang]}>
          <Languages size={20}/><span>{languages[lang]}</span><ChevronDown size={14}/>
        </button>
        <Icon label="Display settings" icon={Settings2} onClick={()=>open('settings')}/>
      </div>
    </header>
    {tab==='showroom'?<Hero lang={lang} index={index} setIndex={setIndex}/>:
    <section key={tab} className="library" aria-labelledby="libraryTitle">
      <div className="libraryTools">
        <div className="libraryTitle">
          <h1 id="libraryTitle">{film?'Animation library':'Vehicle library'}</h1>
          <span role="status">{results.length} {film?(results.length===1?'animation':'animations'):(results.length===1?'vehicle':'vehicles')}</span>
        </div>
        <div className="filters">
          <div className="searchBox">
            <Search size={19}/>
            <input aria-label="Search vehicles" placeholder="Search vehicles" value={query} onChange={e=>search(e.target.value)}/>
            {query&&<button aria-label="Clear search" onClick={()=>search('')}><X size={17}/></button>}
          </div>
          <MakeFilter value={make} onChange={setMake} all="All makes"/>
        </div>
      </div>
      <div className="vehicleGrid">
        {results.map((car,i)=><a className="carCard" key={car.id} href={destination(car,film,lang)}
          onClick={e=>launch(e,car,film)}>
          <div className="cardImage">
            <img src={'./showroom/cards/'+car.id+'.webp'} alt="" width="800" height="450" loading={i<4?'eager':'lazy'}
              onError={e=>{if(!e.currentTarget.src.endsWith('-all.webp'))e.currentTarget.src='./thumbs/'+car.id+'-all.webp'}}/>
            {film&&<time>{Math.floor(car.duration/60)}:{String(car.duration%60).padStart(2,'0')}</time>}
          </div>
          <div className="cardMeta">
            <MakeLogo make={car.make}/>
            <div><strong>{car.id==='m3'?'BMW M3':car.name}</strong><span>{summary(car)}</span></div>
            {film?<Play size={18}/>:<ArrowUpRight size={20}/>}
          </div>
        </a>)}
      </div>
      {!results.length&&<div className="noResults">
        <h3>No vehicles found</h3>
        <button onClick={()=>{search('');setMake('')}}>Clear filters</button>
      </div>}
    </section>}
    {sheet==='settings'&&<Settings close={close}/>}
    {sheet==='language'&&<LanguageSheet lang={lang} select={setLang} close={close}/>}
  </main>
}

createRoot(document.getElementById('root')).render(<Home/>)
