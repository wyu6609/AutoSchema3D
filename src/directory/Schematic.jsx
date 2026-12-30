import React,{useState} from 'react'
import {ArrowUpRight,ChevronDown} from 'lucide-react'
import {useText} from '../uiText.js'
import {detailText} from '../detailText.js'
import {vehicles} from './vehicles.js'
import {links} from './links.js'
import './schematic.css'

function Dimension({x,y,size,text,vertical=false}){
  return <g transform={'translate('+x+' '+y+')'+(vertical?' rotate(90)':'')}>
    <path d={'M0 -6V6 M0 0H'+size+'M'+size+' -6V6'} stroke="#a1a8b1" fill="none"/>
    <text x={size/2} y={-4} textAnchor="middle">{text}</text>
  </g>
}

export function Schematic({id}){
  const t=useText(detailText)
  const [metric,setMetric]=useState(true)
  const v=vehicles[id]
  if(!v)return null
  const link=links[v.name]
  const dim=x=>metric?Math.round(x):(x/25.4).toFixed(1)
  const engineDim=x=>metric?x:(x/25.4).toFixed(3)
  const unit=metric?'mm':'in'
  const [section,aspect,rim]=v.tire.split(/[/R]/).map(Number)
  const diameter=rim*25.4+2*section*aspect/100
  const scale=308/v.length,W=scale*v.width,B=scale*v.wheelbase
  const start=v.frontOverhang==null?(360-B)/2:26+scale*v.frontOverhang,finish=start+B,y=116
  const boxer=/boxer/i.test(v.engine)
  const aft=v.drive!=='FWD',front=v.drive!=='RWD',longitudinal=!front||boxer
  const tx=longitudinal?start+47:start+5
  const rows=[
    ['Length × width × height',[v.length,v.width,v.height].map(dim).join(' × ')+' '+unit],
    ['Wheelbase',dim(v.wheelbase)+' '+unit],
    ['Track, front / rear',dim(v.frontTrack)+' / '+dim(v.rearTrack)+' '+unit],
    ['Ground clearance',v.clearance?dim(v.clearance)+' '+unit:'Unverified'],
    ['Tires',v.tire],
    ['Front suspension',v.frontSuspension],
    ['Rear suspension',v.illustratedRearSuspension?v.rearSuspension+' (cutaway: '+v.illustratedRearSuspension+')':v.rearSuspension],
    [v.stroke?'Displacement':'Nominal displacement',v.cc.toLocaleString('en-US')+' cm³'],
    ['Bore × stroke',engineDim(v.bore)+' × '+(v.stroke?engineDim(v.stroke):t('{min} to {max}',{min:engineDim(88.9),max:engineDim(90.1)}))+' '+unit],
  ]
  return <details className="schematic">
    <summary>{t('Chassis & dimensions')} <ChevronDown size={17}/></summary>
    <div className="row">
      <strong>{t('Top view · {drive}',{drive:v.drive})}</strong>
      <div className="drawingUnits">{['mm','in'].map(u=>
        <button type="button" key={u} aria-label={t(u==='mm'?'Millimeters':'Inches')} aria-pressed={unit===u} onClick={()=>setMetric(u==='mm')}>{u}</button>)}</div>
    </div>
    <svg viewBox="0 0 360 222" role="img" aria-label={t('{car} wheelbase, tracks and {drive} power flow in {unit}',
      {car:v.name,drive:t(v.drive),unit:t(metric?'Millimeters':'Inches')})}>
      <Dimension x={26} y={23} size={308} text={dim(v.length)+' '+unit}/>
      <rect x="26" y={y-W/2} width="308" height={W} rx="24" fill="#f5f7fa" stroke="#aab2bc" strokeDasharray="3 2"/>
      <path d="M22 116h316" stroke="#bec4cb" strokeDasharray="5 3"/>
      {[-1,1].map(s=><g key={s}>
        <path d={'M'+(start-31)+' '+(y+29*s)+'h35l22 '+s*12+'H'+(finish-27)+'l22 '+(-s*12)+'h38'} stroke="#c0c9d2" strokeWidth={5} fill="none" strokeLinejoin="round"/>
        {[start+27,finish-27].map(x=><path key={x} d={'M'+x+' '+y+'v'+s*41} stroke="#c0c9d2" strokeWidth={4}/>)}
      </g>)}
      {aft&&<path d={'M'+tx+' '+y+'H'+finish} stroke="#dc1e32" strokeWidth="5"/>}
      {[[start,v.frontTrack,front],[finish,v.rearTrack,aft]].map(([x,track,driven])=>{
        const w=scale*track
        return <g key={x}>
          <Dimension x={x===start?13:342} y={y-w/2} size={w} text={dim(track)} vertical/>
          <path d={'M'+x+' '+(y-w/2)+'v'+w} stroke={driven?'#dc1e32':'#909aa6'} strokeWidth={driven?4:2}/>
          {driven&&<circle cx={x} cy={y} r="10" fill="#b90a21"/>}
          {[-1,1].map(s=><g key={s}>
            <path d={'M'+(x-19)+' '+(y+s*28)+'L'+x+' '+(y+s*(w/2-6))+'l19 '+s*(34-w/2)}
              fill="none" stroke="#657385" strokeWidth={3}/>
            <rect x={x-diameter*scale/2} y={y+s*w/2-section*scale/2} width={diameter*scale} height={section*scale} rx="5" fill="#222b36"/>
          </g>)}
        </g>
      })}
      {boxer&&<path d={'M'+start+' '+y+'H'+tx} stroke="#dc1e32" strokeWidth="5"/>}
      <rect x={boxer?start-49:start-21} y={longitudinal?y-17:y-31} width={boxer?36:longitudinal?48:36} height={longitudinal?34:32} rx="5" fill="#376899"/>
      <rect x={tx-15} y={longitudinal?y-12:y+4} width="30" height="23" rx="4" fill="#dc1e32"/>
      <text x={boxer?start-31:start-3} y={longitudinal?y+4:y-11} textAnchor="middle" fill="white">1</text>
      <text x={tx} y={longitudinal?y+4:y+19} textAnchor="middle" fill="white">2</text>
      {v.hybrid&&<g>
        <path d={'M'+(tx+21)+' '+(y+15)+'H'+(finish-40)+'V'+y} fill="none" stroke="#c05b08" strokeWidth={3}/>
        <rect x={finish-55} y={y-31} width="30" height="62" rx="5" fill="#167569"/>
        <rect x={tx+15} y={y+3} width="23" height="25" rx="6" fill="#a64b06"/>
        <text x={tx+26.5} y={y+19} textAnchor="middle" fill="white">3</text>
        <text x={finish-40} y={y+4} textAnchor="middle" fill="white">4</text>
      </g>}
      <Dimension x={start} y={206} size={B} text={dim(v.wheelbase)+' '+unit}/>
    </svg>
    <div className="legend"><span>1 · {t('Engine')}</span><span>2 · {t('Transmission and driven axles')}</span>
      {v.hybrid&&<><span style={{color:'#a64b06'}}>3 · {t('Traction motor')}</span><span style={{color:'#167569'}}>4 · {t('Hybrid battery')}</span></>}
    </div>
    <p>{t('Axle spacing, track and nominal tire sizes use the listed dimensions. Body outline, overhang split and internal locations are schematic.')}</p>
    <dl className="specRows">{rows.map(([name,value])=><div key={name}><dt>{t(name)}</dt><dd>{t(value)}</dd></div>)}</dl>
    <a href={link.url} target="_blank" rel="noopener noreferrer">{t('Rear suspension diagram')} <ArrowUpRight size={15}/></a>
  </details>
}
