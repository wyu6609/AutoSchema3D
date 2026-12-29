import {useText} from './uiText.js'
import {commonText} from './commonText.js'
import React,{useEffect,useId,useLayoutEffect,useRef,useState} from 'react'
import {Check,ChevronDown,ListFilter} from 'lucide-react'
import {manufacturers} from './catalog.js'
import './makeFilter.css'

export function MakeLogo({make}){
  return <img alt="" className="makeLogo" width="24" height="24" src={'./makes/'+make.toLowerCase()+'.svg'}/>
}

const choices=['',...manufacturers]

// The same menu fits inside the vehicle dialog and on the showroom toolbar.
// Keep focus on the combobox so tab, arrow keys and Escape also work in a dialog.
export function MakeFilter({value,onChange,all='All manufacturers'}){
  const t=useText(commonText)
  const allLabel=t(all)
  const id=useId()
  const box=useRef(),list=useRef(),typed=useRef({time:0,query:''})
  const [at,setAt]=useState(null)
  const open=at!==null
  const selected=choices.indexOf(value)
  function choose(i){
    onChange(choices[i])
    setAt(null)
  }
  useLayoutEffect(()=>{
    if(!open)return
    const trigger=box.current,menu=list.current
    const frame=trigger.closest('dialog')
    function place(){
      const rect=trigger.getBoundingClientRect()
      const bounds=frame?.getBoundingClientRect()
      const below=(bounds?.bottom??window.innerHeight)-rect.bottom-14
      const above=rect.top-(bounds?.top??0)-14
      const up=below<230 && above>below
      const width=Math.min(window.innerWidth-24,Math.max(208,rect.width))
      Object.assign(menu.style,{
        width:width+'px',left:Math.max(12,Math.min(rect.left,window.innerWidth-12-width))+'px',
        top:up?'auto':rect.bottom+6+'px',
        bottom:up?window.innerHeight-rect.top+6+'px':'auto',
        maxHeight:Math.max(48,up?above:below)+'px',
      })
    }
    function close(e){if(!menu.contains(e.target)&&!trigger.contains(e.target))setAt(null)}
    place()
    window.addEventListener('resize',place)
    document.addEventListener('scroll',place,true)
    document.addEventListener('pointerdown',close,true)
    return ()=>{
      window.removeEventListener('resize',place)
      document.removeEventListener('scroll',place,true)
      document.removeEventListener('pointerdown',close,true)
    }
  },[open])
  useLayoutEffect(()=>{
    const menu=list.current
    if(!menu)return
    const active=menu.children[at]
    if(active.offsetTop<menu.scrollTop)menu.scrollTop=active.offsetTop
    else if(active.offsetTop+active.offsetHeight>menu.scrollTop+menu.clientHeight)
      menu.scrollTop=active.offsetTop+active.offsetHeight-menu.clientHeight
  },[at])
  function key(e){
    if(e.key==='Tab'){setAt(null);return}
    if(e.key==='Escape'&&!open)return
    if(e.key==='Escape')setAt(null)
    else if(e.key==='ArrowDown')setAt(Math.min(choices.length-1,(at??selected)+1))
    else if(e.key==='ArrowUp')setAt(Math.max(0,(at??selected)-1))
    else if(e.key==='Home')setAt(0)
    else if(e.key==='End')setAt(choices.length-1)
    else if(e.key==='Enter'||e.key===' '){if(open)choose(at);else setAt(selected)}
    else if(/^[a-z]$/i.test(e.key)&&!e.metaKey&&!e.ctrlKey&&!e.altKey){
      const now=performance.now()
      const q=(now-typed.current.time<600?typed.current.query:'')+e.key.toLowerCase()
      typed.current={query:q,time:now}
      const i=choices.findIndex(name=>name.toLowerCase().startsWith(q))
      if(i>=0)setAt(i)
    }else return
    e.preventDefault()
    e.stopPropagation()
  }
  return <div className="makeFilter">
    <button ref={box} type="button" className="makeTrigger" role="combobox" aria-label={t('Manufacturer')+', '+(value||allLabel)}
      aria-expanded={open} aria-controls={id} aria-haspopup="listbox" aria-activedescendant={open?id+at:undefined}
      onKeyDown={key} onClick={()=>setAt(open?null:selected)}>
      {value?<MakeLogo make={value}/>:<ListFilter size={18} aria-hidden="true"/>}
      {value||allLabel}<ChevronDown size={16} aria-hidden="true"/>
    </button>
    {open&&<div className="makeOptions" id={id} ref={list} role="listbox" aria-label={t('Manufacturer')}>
      {choices.map((name,i)=><div role="option" key={name} id={id+i} aria-selected={name===value}
        data-active={at===i||undefined} onMouseDown={e=>e.preventDefault()} onClick={()=>choose(i)}>
        {name?<MakeLogo make={name}/>:<ListFilter size={18} aria-hidden="true"/>}
        {name||allLabel}
        {name===value&&<Check size={16} aria-hidden="true"/>}
      </div>)}
    </div>}
  </div>
}
