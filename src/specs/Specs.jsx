import donors from '../cars/donors.json' with {type:'json'}
import React from 'react'
import {ArrowUpRight} from 'lucide-react'
import {useText} from '../uiText.js'
import {detailText} from '../detailText.js'
import {specDetails} from './index.js'
import {Schematic} from '../directory/Schematic.jsx'

const exteriorCredits = {
  ...donors,
  modelx:['Tesla Model X Plaid (2021)','geyges','tesla-model-x-plaid-2021-10e3e02cb14e40419e54151d2144c01a',null,'Standard'],
  models:['Tesla Model S Plaid (2021)','geyges','tesla-model-s-plaid-2021-1dc136976d8746deb1b90700bbd55232',null,'Standard'],
  k5:['Kia K5 2025','Doniyor 3D','kia-k5-2025-1fa025db826442f18db0401757f5695a',null,'BY'],
  rav4:['2023 RAV4 Hybrid','Ddiaz Design','2023-toyota-rav4-hybrid-ed155ad0cb7d447085a519eaff9aa2df',null,'BY-NC-SA'],
  camryhybrid:['2025 Camry Hybrid','Ddiaz Design','2025-toyota-camry-xv80-hybrid-53f8cbf2483940fba956f4e740a3a4ae',null,'BY-NC-SA'],
  supra:['GR Supra','J5nnym1r™','toyota-gr-supra-371c9c1ded6440699b7c261c0fb82a2c',null,'BY-NC'],
  f90:['M5 CS F90','fvrenbld','bmw-m5-cs-f90-8f74fb3420e24213aaeea33dc99450a3',null,'BY'],
  rs3:['2023 RS3 Sedan Performance','Ddiaz Design','2023-audi-rs3-sedan-performance-baeb16a9d4234577a0a2ebea8a9e380e',null,'BY-NC-SA'],
  rs5:['Audi RS5','WillisChiejina','audi-rs5-75d636ab26b1423ca61ffd0fd758fd0a',null,'BY'],
  civic:['Honda Civic','ItsDiyor','honda-civic-81317a396a1947d48fa17d1c1cb20108',null,'BY'],
  juniper:['Tesla Model Y 2025','joyemeng','tesla-model-y-2025-a66f7673a09d4fcb84d37111433f05a9','model-y'],
  model3:['2024 Tesla Model 3','RBLXSupercars','2024-tesla-model-3-fd22be415215453693d67e33aa7812d0','model-3'],
  cybertruck:['Tesla Cybertruck 2025','Nieve5677','tesla-cybertruck-2025-0fe4980c8cbc441382bfb7d4cf9f092e','cybertruck'],
}
function ModelCredits({id}){
  if(!exteriorCredits[id])return null
  const [model,creator,asset,study,license='BY']=exteriorCredits[id]
  return <>
    <a href={'https://sketchfab.com/3d-models/'+asset} target="_blank" rel="noopener noreferrer">{model} · {creator}<ArrowUpRight size={13}/></a>
    {study&&<a href={'https://vision-less.com/'+study+'?lang=en'} target="_blank" rel="noopener noreferrer">Visionless · GLB<ArrowUpRight size={13}/></a>}
    <a href={'./'+id+'/CREDITS.txt'} target="_blank" rel="noopener noreferrer">{license==='Standard'?'Sketchfab Standard':'CC '+license+' 4.0'} · AutoSchema3D adaptation<ArrowUpRight size={13}/></a>
  </>
}

const publishers = {
  'yangwangauto.com':'Yangwang', 'byd.com':'BYD', 'press.bydauto.be':'BYD Europe',
  'pressroom.lexus.com.au':'Lexus Australia', 'lexus.com.au':'Lexus Australia',
  'abt-sportsline.com':'ABT Sportsline', 'auto-brochures.com':'Chevrolet brochure', 'press.bmwgroup.com':'BMW',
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
  const {metrics,rows,sources,market,hasRatings}=specDetails(car.id)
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
      <span>{market?t(market):hasRatings?t('U.S. model · EPA estimates'):t('U.S. model')}</span>
      <details>
        <summary>{t('Sources')}</summary>
        <ModelCredits id={car.id}/>
        {car.make==='Tesla'&&<a href="./THIRD-PARTY-NOTICES.txt" target="_blank" rel="noopener noreferrer">
          Low Poly cars pack · matisosanimation · CC BY 4.0<ArrowUpRight size={13} aria-hidden="true"/>
        </a>}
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
