import {useEffect,useMemo,useState} from 'react'
import ford from './ford/tour.json'
import {extendedTeslas,savingsDuration,savingsStart,visionStart,visionTitles} from './animation/teslaSequence.js'
import teslaOutro from './animation/teslaOutro.json'
import narration from './animation/narration.json'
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

// Keep the computer, the driver and the road individually seekable in
// both the chapter rail and MP4 metadata. Use each existing voice cue.
const visionBeats = {
  en:['Onboard AI computer','Driver attention','Steering & braking','Electric cycle'],
  cmn:['车载 AI 计算机','驾驶员注意力','转向与制动','电能循环'],
  zh:['車載 AI 電腦','駕駛者專注度','轉向與制動','電能循環'],
  hi:['ऑनबोर्ड AI कंप्यूटर','चालक का ध्यान','स्टीयरिंग और ब्रेक','ऊर्जा चक्र'],
  'bn-BD':['গাড়ির এআই কম্পিউটার','চালকের মনোযোগ','স্টিয়ারিং ও ব্রেক','শক্তির চক্র'],
}

function cameraChapters(id, lang, cues) {
  const [coverage, supervision] = visionTitles[lang] ?? visionTitles.en
  const [computer, attention, controls, cycle] = visionBeats[lang] ?? visionBeats.en
  const titles = [coverage, computer, attention, controls, supervision]
  if (id === 'juniper') titles.push(cycle)
  const offset = visionStart('juniper') - visionStart(id)
  return titles.map((title, i) => [cues[i].start - offset, title])
}

const savingsTitles = {
  en:'Annual savings',cmn:'每年节省的费用',zh:'每年慳幾多錢',hi:'सालाना बचत','bn-BD':'বার্ষিক সাশ্রয়',
}

function addSavings(id,lang,chapters,captions) {
  const start=savingsStart(id)
  chapters.push([start,savingsTitles[lang]??savingsTitles.en])
  // During script loading only the chapter rail is populated.
  if(!captions.length)return
  const [costs,benefits]=teslaOutro[id][lang]??teslaOutro[id].en
  const middle=start+savingsDuration/2
  captions.push({text:costs,start,end:middle},{text:benefits,start:middle,end:start+savingsDuration})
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
  if(id!=='juniper') {
    // Numbered placeholders also let the viewer seek while a script loads.
    const tour=id==='f150'?ford:data
    const breaks=narration.breaks[id]?.[lang]
    const lines=tour?.[lang]??tour?.en??Array.from({length:9},(_,i)=>['Chapter '+(i+1)])
    const chapters=lines.map(([name],i)=>[i*10,name])
    const captions=lines.flatMap((row,i)=>row.slice(1).map((text,j)=>{
      // Some paired captions were recorded as one continuous thought.
      // Switch at the actual breath, keeping the chapter seek points fixed.
      const middle=breaks?.[i]??10*i+5
      return {text,start:j?middle:10*i,end:j?10*i+10:middle}
    }))
    if(extendedTeslas.has(id)){
      const start=visionStart(id)
      const offset=visionStart('juniper')-start
      const cues=soundtrack('juniper',lang).captions.filter(c=>c.start>=start+offset && c.end<=savingsStart(id)+offset)
      chapters.push(...cameraChapters(id,lang,cues))
      if(tour){
        for(const [index,{start:a,end:b,text}] of cues.entries()){
          captions.push({start:a-offset,end:b-offset,text:breaks?narration.coverage[lang][index]:text})
        }
      }
      addSavings(id,lang,chapters,captions)
    }
    return {source,chapters,captions,title:time=>chapters.findLast(([start])=>time>=start)?.[1]??chapters[0][1]}
  }
  const script=scripts['./juniper-tour-'+lang+'.json']
  const chapters=car.chapters.filter(([time])=>time<visionStart(id)).map(([time,name],i)=>[time,script?.[i][0]??name])
  chapters.push(...cameraChapters(id,lang,car.captions.filter(c=>c.start>=visionStart(id))))
  const captions=car.captions.map((c,i)=>({...c,text:script?.[Math.floor(i/3)][1+i%3]??c.text}))
  addSavings(id,lang,chapters,captions)
  return {source,captions,chapters,title: time=>chapters.findLast(([start])=>time>=start)?.[1]??chapters[0][1]}
}
