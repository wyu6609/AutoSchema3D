import React,{useRef,useState,useLayoutEffect} from 'react'
import {Check,ChevronLeft,ChevronRight,List,Search,X} from 'lucide-react'
import {useText} from './uiText.js'
import {viewerText} from './viewerText.js'
import './componentDaisy.css'

const labels={
  'Wheel view':['环形视图','गोलाकार दृश्य','বৃত্তাকার দৃশ্য'],
  'List view':['列表视图','सूची दृश्य','তালিকা দৃশ্য'],
  'Search components':['搜索部件','पुर्ज़े खोजें','যন্ত্রাংশ খুঁজুন'],
  'Clear search':['清除搜索','खोज हटाएँ','অনুসন্ধান মুছুন'],
  'No matching components':['没有匹配的部件','कोई मेल खाता पुर्ज़ा नहीं मिला','কোনো মিল পাওয়া যায়নি'],
  'Page {n} of {total}':['第 {n} 页，共 {total} 页','{total} में से पृष्ठ {n}','{total}টির মধ্যে পৃষ্ঠা {n}'],
}
const perPage=8
function position(i,count){
  const angle=2*Math.PI*i/count
  return {left:(50+36.4*Math.sin(angle))+'%',top:(50-36.4*Math.cos(angle))+'%'}
}

function WheelIcon(){
  return <svg viewBox="0 0 24 24" aria-hidden="true" width="19" height="19" fill="currentColor">
    <circle cx="12" cy="12" r="3.4"/>
    {Array.from({length:8},(_,i)=><circle key={i} cx="12" cy="3.45" r="1.95" transform={'rotate('+i*45+' 12 12)'}/>)}
  </svg>
}

export function ComponentDaisy({car,v,choosePart,close,layout,setLayout}){
  const t=useText(viewerText),ui=useText(labels)
  const all=car.systems.find(([key])=>key==='all')
  const items=car.systems.filter(([key])=>key!=='all')
  const pages=Math.ceil(items.length/perPage)
  const pageOf=key=>Math.max(0,Math.floor(items.findIndex(([id])=>id===key)/perPage))
  const [page,setPage]=useState(()=>pageOf(v.mode))
  const [text,setText]=useState('')
  const search=useRef(null)
  const container=useRef(null)
  const [compact,setCompact]=useState(false)
  // Measure the drawer, not the screen. Its allowance changes with headers,
  // safe areas and the desktop side-by-side layout.
  useLayoutEffect(()=>{
    const drawer=container.current.parentElement
    const measure=()=>{
      const available=drawer.clientHeight
      const needed=drawer.clientWidth-20+container.current.querySelector('.daisyHeading').offsetHeight+2+(pages>1?59:0)
      setCompact(available<needed)
    }
    const observer=new ResizeObserver(measure)
    observer.observe(drawer)
    measure()
    return ()=>observer.disconnect()
  },[pages])
  const list=compact||layout==='list'
  const current=Math.max(0,Math.min(page,pages-1))
  const shown=items.slice(current*perPage,(current+1)*perPage)
  const query=text.toLowerCase().trim()
  const results=car.systems.filter(([,name])=>(name+' '+t(name)).toLowerCase().includes(query))
  const pageName=i=>ui('Page {n} of {total}',{n:i+1,total:pages})
  function step(by){setPage((current+by+pages)%pages)}
  function onKey(e){
    if(e.altKey||e.ctrlKey||e.metaKey)return
    if(e.key==='PageDown'||e.key==='PageUp'){
      e.preventDefault()
      step(e.key==='PageDown'?1:-1)
      return
    }
    const choices=[...e.currentTarget.querySelectorAll('button')]
    const i=choices.indexOf(e.target)
    const dir={ArrowLeft:-1,ArrowUp:-1,ArrowRight:1,ArrowDown:1}[e.key]
    if(!dir&&e.key!=='Home'&&e.key!=='End')return
    e.preventDefault()
    const next=e.key==='Home'?0:e.key==='End'?shown.length:i===0?(dir>0?1:shown.length):1+(i-1+dir+shown.length)%shown.length
    choices[next]?.focus()
  }
  function choice([id,title],style){
    const active=id===v.mode
    const name=t(title)
    return <button type="button" aria-label={name} className="daisyChoice" key={id} style={style} title={name}
        aria-pressed={active} disabled={v.loading||!!v.error} data-hub={id==='all'||undefined}
        onClick={()=>{if(id!=='all')setPage(pageOf(id));choosePart(id)}}>
      <img src={'./thumbs/'+car.id+'-'+id+'.webp'} alt="" draggable="false" decoding="async"/>
      <span>{!list&&name==='Turbocharger'?'Turbo':name}</span>
      {list&&active&&<Check size={18} aria-hidden="true"/>}
    </button>
  }
  return <section ref={container} className="componentDaisy" aria-label={t('Components')}>
    <div className="daisyHeading">
      <h2>{t('Components')}</h2>
      <div className="daisyLayouts" role="group" aria-label={t('View mode')}>
        <button type="button" disabled={compact} aria-label={ui('Wheel view')} title={ui('Wheel view')} aria-pressed={!list}
          onClick={()=>setLayout('wheel')}><WheelIcon/></button>
        <button type="button" aria-label={ui('List view')} title={ui('List view')} aria-pressed={list}
          onClick={()=>setLayout('list')}><List size={19} aria-hidden="true"/></button>
      </div>
      <button type="button" className="daisyClose" aria-label={t('Close controls')} title={t('Close controls')}
        onClick={close}><X size={19} aria-hidden="true"/></button>
    </div>
    {list?<div className="daisyList">
      <div className="daisySearch">
        <Search size={17} aria-hidden="true"/>
        <input type="search" ref={search} value={text} onChange={e=>setText(e.target.value)}
          aria-label={ui('Search components')} placeholder={ui('Search components')} autoComplete="off"
          onKeyDown={e=>{
            if(e.nativeEvent.isComposing)return
            if(e.key==='Escape'&&text){e.preventDefault();e.stopPropagation();setText('')}
            if(e.key==='Enter'&&results.length===1&&!v.loading&&!v.error){
              const id=results[0][0]
              setPage(pageOf(id))
              choosePart(id)
            }
          }}/>
        {text&&<button type="button" aria-label={ui('Clear search')} onClick={()=>{setText('');search.current?.focus()}}>
          <X size={16} aria-hidden="true"/>
        </button>}
      </div>
      <div className="daisyResults" key={query}>
        {results.map(item=>choice(item))}
        {!results.length&&<p role="status">{ui('No matching components')}</p>}
      </div>
    </div>:<>
      <div className="daisyRing" role="group" aria-label={t('Filter by component')} onKeyDown={onKey}>
        {choice(all)}
        {shown.map((item,i)=>choice(item,position(i,shown.length)))}
      </div>
      {pages>1&&<div className="daisyPages">
        <button type="button" aria-label={t('Previous components')} title={t('Previous components')}
          onClick={()=>step(-1)}><ChevronLeft size={18} aria-hidden="true"/></button>
        <div className="daisyDots">
          {Array.from({length:pages},(_,i)=><button type="button" key={i} aria-label={pageName(i)} title={pageName(i)}
            aria-current={current===i?'page':undefined} onClick={()=>setPage(i)}/>)}
        </div>
        <button type="button" aria-label={t('More components')} title={t('More components')}
          onClick={()=>step(1)}><ChevronRight size={18} aria-hidden="true"/></button>
      </div>}
    </>}
  </section>
}
