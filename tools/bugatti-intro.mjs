import {readFileSync,writeFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {models} from '../src/cars/models.js'

export const questions={
  en:'What color is your Bugatti?',
  cmn:'你的布加迪是什么颜色的？',
  zh:'你架布加迪係咩色㗎？',
  hi:'आपकी बुगाटी किस रंग की है?',
  'bn-BD':'আপনার বুগাটির রং কী?',
}

// Use the localized first chapter title as the model name. Preserve hand-written
// introductions once the opening question is in place.
export function prepareIntro(model,script){
  if(model?.make!=='Bugatti')return false
  let changed=false
  for(const [lang,question] of Object.entries(questions)){
    const row=script[lang]?.[0]
    if(!row?.[0]||row.length!==3)throw Error('Missing Bugatti opening chapter: '+lang)
    if(row[1]===question)continue
    const name=row[0]
    const intro={
      en:'Meet the '+model.spec.split(' ')[0]+' '+model.name+'.',
      cmn:'这就是'+name+'。',
      zh:'呢架就係'+name+'。',
      hi:'मिलिए '+name+' से।',
      'bn-BD':'এটি '+name+'।',
    }
    row[1]=question
    row[2]=intro[lang]
    changed=true
  }
  return changed
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  for(const id of process.argv.slice(2)){
    if(models[id]?.make!=='Bugatti')continue
    const file=new URL('../src/cars/'+id+'-tour.json',import.meta.url)
    const script=JSON.parse(readFileSync(file,'utf8'))
    if(prepareIntro(models[id],script))writeFileSync(file,JSON.stringify(script,null,2)+'\n')
  }
}
