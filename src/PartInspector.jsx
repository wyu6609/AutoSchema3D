import React from 'react'
import {Crosshair,Play,Undo2,X} from 'lucide-react'
import {localizedPart} from './partText.js'
import {useText} from './uiText.js'
import {viewerText} from './viewerText.js'
import {operationText} from './operationText.js'
import {inspectionChapter} from './inspectionChapter.js'
import {explanations} from './partExplanations.js'
import './partInspector.css'

const actions={
  'Focus on part':['聚焦部件','पुर्ज़े पर फ़ोकस करें','অংশে ফোকাস করুন'],
  'Return to view':['返回原视角','पिछला दृश्य','আগের দৃশ্য'],
  'Watch chapter':['观看章节','अध्याय देखें','অধ্যায় দেখুন'],
}

export function PartInspector({car,v,lang,track,watchChapter,choosePart}){
  const t=useText(viewerText),ui=useText(actions),op=useText(operationText)
  const [mode,title]=car.systems.find(([key])=>key===v.mode)??[]
  const selection=v.selected?.displayText?.(lang)??v.selected
  const step=!selection&&v.operation?.step
  const label=selection?(v.selected.displayText?selection.name:localizedPart(selection.name,lang)):t(title)
  const system=mode==='all'?selection?.system:mode
  const chapter=inspectionChapter(car.id,system,v.panels.chapters,track)
  const copy=explanations[step]??explanations[system]
  const column=({cmn:1,zh:1,hi:2,'bn-BD':3})[lang]??0
  const detail=selection?.description??copy?.[column]??copy?.[0]
  const focus=ui(v.partFocused?'Return to view':'Focus on part')
  const FocusIcon=v.partFocused?Undo2:Crosshair
  return <section className="partInspector" aria-label={label}>
    <div className="partSummary" aria-live="polite">
      <strong>{step?op(step):label}</strong>{step&&op(step)!==label&&<span> · {label}</span>}
      {detail&&<p>{detail}</p>}
    </div>
    <div className="partActions">
      <button type="button" onClick={v.focusPart} aria-label={focus} title={focus}>
        <FocusIcon size={15}/><span>{focus}</span>
      </button>
      {chapter&&<button type="button" title={chapter[1]} onClick={()=>watchChapter(chapter[0])}>
        <Play size={13} fill="currentColor"/><span>{ui('Watch chapter')}</span>
      </button>}
    </div>
    <button type="button" className="clearPart" aria-label={t('Deselect part')}
      onClick={()=>selection?v.select(null):choosePart('all')}><X size={17}/></button>
  </section>
}
