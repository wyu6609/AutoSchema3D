import { cars } from './catalog.js'
import { parseCaptions, shotAt } from './animation/timeline.js'
import { translations } from './animation/translations.js'

export const languages = {
  en:'English', cmn:'普通话', zh:'粤语', hi:'हिन्दी', 'bn-BD':'বাংলা'
}
export const langCode = {en:'en',cmn:'zh-Hans',zh:'yue',hi:'hi','bn-BD':'bn-BD'}
const subs = import.meta.glob('./animation/*.srt',{query:'?raw',import:'default',eager:true})
const scripts = import.meta.glob('./juniper-tour-*.json',{import:'default',eager:true})

export function soundtrack(id, lang) {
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
  const script=scripts['./juniper-tour-'+lang+'.json']
  const chapters=car.chapters.map(([time,name],i)=>[time,script?.[i][0]??name])
  const captions=car.captions.map((c,i)=>({...c,text:script?.[Math.floor(i/3)][1+i%3]??c.text}))
  return {source,captions,chapters,title: time=>chapters[Math.min(chapters.length-1,Math.floor(time/18))][1]}
}
