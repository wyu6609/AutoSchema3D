import React,{useState} from 'react'
import {ChevronDown,RotateCcw} from 'lucide-react'
import {useText} from './uiText.js'
import {commonText} from './commonText.js'
import {fallback,valid,saved,apply} from './interfaceAccent.js'
apply(saved(),false)
export function AccentSettings(){
  const t=useText(commonText)
  const [color,setColor]=useState(saved)
  const [draft,setDraft]=useState(color.toUpperCase())
  function choose(value){if(!valid(value))return;setColor(value);setDraft(value.toUpperCase());apply(value)}
  return <details className="accentSettings">
    <summary><span className="accentDot" style={{background:color}}/>{t('Interface color')}<ChevronDown size={18} aria-hidden="true"/></summary>
    <div className="accentFields">
      <input type="color" value={color} aria-label={t('Interface color')} onInput={e=>choose(e.currentTarget.value)} onChange={e=>choose(e.currentTarget.value)}/>
      <input type="text" value={draft} aria-label="HEX" maxLength={7} spellCheck={false} onChange={e=>{const v=e.target.value;setDraft(v);if(valid(v)){setColor(v);apply(v)}}} onBlur={()=>setDraft(color.toUpperCase())}/>
      <button type="button" onClick={()=>choose(fallback)} aria-label={t('Reset color')} title={t('Reset color')}><RotateCcw size={17}/></button>
    </div>
    <p>{t('Choose any color or enter a HEX value.')}</p>
  </details>
}
