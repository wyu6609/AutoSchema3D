import React from 'react'
import {ArrowUpRight} from 'lucide-react'
import {specDetails} from './index.js'
import {Schematic} from '../directory/Schematic.jsx'

const publishers = {
  'fueleconomy.gov':'EPA', 'vpic.nhtsa.dot.gov':'NHTSA', 'edmunds.com':'Edmunds',
  'toyota.com':'Toyota', 'tesla.com':'Tesla', 'ford.com':'Ford', 'hondanews.com':'Honda',
  'newsroom.bmwgroup.com':'BMW', 'caranddriver.com':'Car and Driver', 'kbb.com':'KBB',
  'cars.com':'Cars.com', 'kiamedia.com':'Kia', 'filecache.mediaroom.com':'Mazda',
}

export function Specs({car,image}) {
  const {metrics,rows,sources}=specDetails(car.id)
  return <div className="specs">
    <div className="specModel">
      <div><strong>{car.name}</strong><span>{car.spec}</span></div>
      <img alt="" src={image} width="120" height="68"/>
    </div>
    <dl className="specMetrics">
      {metrics.map(([label,value,unit])=><div key={label}>
        <dt>{label}</dt><dd>{value} <span>{unit}</span></dd>
      </div>)}
    </dl>
    <Schematic id={car.id}/>
    <dl className="specRows">
      {rows.map(([label,value])=><div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
    </dl>
    <div className="specSources">
      <span>U.S. model · EPA estimates</span>
      <details>
        <summary>Sources</summary>
        {sources.map((url,i)=>{
          const host=new URL(url).hostname.replace(/^www\./,'')
          const label=host==='ford.com' && i>0?'Ford comparison':publishers[host]||host
          return <a key={url} href={url} target="_blank" rel="noopener noreferrer">
            {label}<ArrowUpRight size={13} aria-hidden="true"/>
          </a>
        })}
      </details>
    </div>
  </div>
}
