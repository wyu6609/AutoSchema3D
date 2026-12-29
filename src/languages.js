import {useEffect,useMemo,useState} from 'react'
import ford from './ford/tour.json'
import {extendedTeslas,visionStart,visionTitles} from './animation/teslaSequence.js'
import { cars } from './catalog.js'
import { parseCaptions, shotAt } from './animation/timeline.js'
import { translations } from './animation/translations.js'

import {languages,langCode} from './languageOptions.js'
export {languages,langCode}
const subs = import.meta.glob('./animation/*.srt',{query:'?raw',import:'default',eager:true})
const tours = import.meta.glob('./cars/*-tour.json',{import:'default'})
const scripts = import.meta.glob('./juniper-tour-*.json',{import:'default',eager:true})

// Film exports need the complete script before capture. The interactive
// player can already start while its captions load.
export async function filmTracks(id){
  const data=await tours['./cars/'+id+'-tour.json']?.()
  return Object.fromEntries(Object.keys(languages).map(lang=>{
    const {source,chapters,captions}=soundtrack(id,lang,data)
    if(!chapters?.length||!captions?.length||(data&&!data[lang])){
      throw Error('Missing film script for '+id+' '+lang)
    }
    return [lang,{source,chapters,captions}]
  }))
}

// The viewer used to parse every caption in the fleet on startup. Load
// the selected car's five languages together, independently of WebGL.
export function useSoundtrack(id,lang){
  const load=tours['./cars/'+id+'-tour.json']
  const [script,setScript]=useState(null)
  const [attempt,retry]=useState(0)
  useEffect(()=>{
    if(!load)return
    let active=true
    load().then(data=>{if(active)setScript({id,data})},
      ()=>{if(active)setScript({id,failed:true})})
    return ()=>{active=false}
  },[load,id,attempt])
  return useMemo(()=>{
    const current=script?.id===id?script:null
    const track=soundtrack(id,lang,current?.data)
    if(current?.failed)track.retry=()=>{setScript(null);retry(i=>i+1)}
    return track
  },[id,lang,script])
}

export function soundtrack(id, lang, data) {
  const car = cars[id]
  const source = './media/'+id+'-'+lang+'.mp3'
  if (id === 'rav4') {
    const text = lang==='cmn' ? 'zh' : lang
    const copy = translations[text]
    const captions = parseCaptions(subs['./animation/'+text+'.srt'])
    const chapters = car.chapters.map(([time,title],i)=>[time,(copy?.chapters[i] ?? title).replace('Pearl','RAV4')])
    const title = time => {
      const {cue,index}=shotAt(time)
      return copy?.shots[index][0] ?? cue.title
    }
    return {source,captions,chapters,title,labels:copy?.labels}
  }
  const titles=visionTitles[lang]??visionTitles.en
  if(id!=='juniper') {
    // Numbered placeholders also let the viewer seek while a script loads.
    const tour=id==='f150'?ford:data
    const lines=tour?.[lang]??tour?.en??Array.from({length:9},(_,i)=>['Chapter '+(i+1)])
    const chapters=lines.map(([name],i)=>[i*10,name])
    const captions=lines.flatMap((row,i)=>row.slice(1).map((text,j)=>{
      const start=10*i+5*j
      return {text,start,end:start+5}
    }))
    if(extendedTeslas.has(id)){
      const start=visionStart(id)
      chapters.push([start,titles[0]],[start+18,titles[1]])
      if(tour){
        const offset=visionStart('juniper')-start
        const cues=soundtrack('juniper',lang).captions
        for(const {start:a,end:b,text} of cues){
          if(a>=start+offset && b<=car.duration+offset)captions.push({start:a-offset,end:b-offset,text})
        }
      }
    }
    return {source,chapters,captions,title:time=>chapters.findLast(([start])=>time>=start)?.[1]??chapters[0][1]}
  }
  const script=scripts['./juniper-tour-'+lang+'.json']
  const chapters=car.chapters.map(([time,name],i)=>[time,titles[i-8]??script?.[i][0]??name])
  const captions=car.captions.map((c,i)=>({...c,text:script?.[Math.floor(i/3)][1+i%3]??c.text}))
  return {source,captions,chapters,title: time=>chapters[Math.min(chapters.length-1,Math.floor(time/18))][1]}
}
