import React from 'react'
import {ArrowUpRight} from 'lucide-react'
import {useText} from '../uiText.js'
import {detailText} from '../detailText.js'
import {specDetails} from './index.js'
import {Schematic} from '../directory/Schematic.jsx'

const exteriorCredits = {
  juniper:['Tesla Model Y 2025','joyemeng','tesla-model-y-2025-a66f7673a09d4fcb84d37111433f05a9','model-y'],
  model3:['2024 Tesla Model 3','RBLXSupercars','2024-tesla-model-3-fd22be415215453693d67e33aa7812d0','model-3'],
  cybertruck:['Tesla Cybertruck 2025','Nieve5677','tesla-cybertruck-2025-0fe4980c8cbc441382bfb7d4cf9f092e','cybertruck'],
}
function ModelCredits({id}){
  if(!exteriorCredits[id])return null
  const [model,creator,asset,study]=exteriorCredits[id]
  return <>
    <a href={'https://sketchfab.com/3d-models/'+asset} target="_blank" rel="noopener noreferrer">{model} · {creator}<ArrowUpRight size={13}/></a>
    <a href={'https://vision-less.com/'+study+'?lang=en'} target="_blank" rel="noopener noreferrer">Visionless · GLB<ArrowUpRight size={13}/></a>
    <a href={'./'+id+'/CREDITS.txt'} target="_blank" rel="noopener noreferrer">CC BY 4.0 · AutoSchema3D adaptation<ArrowUpRight size={13}/></a>
  </>
}

const publishers = {
  'hyundaiusa.com':'Hyundai USA', 'ownersmanual.hyundai.com':'Hyundai', 'cdn.dealereprocess.org':'Hyundai brochure',
  'fueleconomy.gov':'EPA', 'vpic.nhtsa.dot.gov':'NHTSA', 'edmunds.com':'Edmunds',
  'toyota.com':'Toyota', 'tesla.com':'Tesla', 'ford.com':'Ford', 'hondanews.com':'Honda',
  'newsroom.bmwgroup.com':'BMW', 'caranddriver.com':'Car and Driver', 'kbb.com':'KBB',
  'cars.com':'Cars.com', 'kiamedia.com':'Kia', 'filecache.mediaroom.com':'Mazda',
}

// Leave model designations, numerical specifications and unit codes intact.
function localValue(t,value){
  const engine=value.match(/^([\d.]+\s?L )(.+)$/)
  if(engine)return engine[1]+t(engine[2])
  const gearbox=value.match(/^(\d+)-speed (.+)$/)
  if(gearbox)return t('{n}-speed '+gearbox[2],{n:gearbox[1]})
  const combined=value.match(/^(\d+) MPG combined$/)
  if(combined)return t('{n} MPG combined',{n:combined[1]})
  const miles=value.match(/^Up to (\d+) mi$/)
  if(miles)return t('Up to {n} mi',{n:miles[1]})
  return t(value)
}

export function Specs({car,image}) {
  const t=useText(detailText)
  const {metrics,rows,sources}=specDetails(car.id)
  return <div className="specs">
    <div className="specModel">
      <div><strong>{car.name}</strong><span>{car.spec?.split(/(\s*·\s*)/).map(field=>localValue(t,field)).join('')}</span></div>
      <img alt="" src={image} width="120" height="68"/>
    </div>
    <dl className="specMetrics">
      {metrics.map(([label,value,unit])=><div key={label}>
        <dt>{t(label)}</dt><dd>{value} <span>{t(unit)}</span></dd>
      </div>)}
    </dl>
    <Schematic id={car.id}/>
    <dl className="specRows">
      {rows.map(([label,value])=><div key={label}><dt>{t(label)}</dt><dd>{localValue(t,value)}</dd></div>)}
    </dl>
    <div className="specSources">
      <span>{t('U.S. model · EPA estimates')}</span>
      <details>
        <summary>{t('Sources')}</summary>
        <ModelCredits id={car.id}/>
        {sources.map((url,i)=>{
          const host=new URL(url).hostname.replace(/^www\./,'')
          const label=host==='ford.com' && i>0?t('Ford comparison'):publishers[host]||host
          return <a key={url} href={url} target="_blank" rel="noopener noreferrer">
            {label}<ArrowUpRight size={13} aria-hidden="true"/>
          </a>
        })}
      </details>
    </div>
  </div>
}
