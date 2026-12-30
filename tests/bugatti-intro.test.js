import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {playbackFile} from '../src/playbackFile.js'
import {models} from '../src/cars/models.js'

const openings={
  chiron:'Meet the Chiron. Sixteen cylinders. Four turbos. One obsession. Speed.',
  divo:'Meet the Divo. While the Chiron conquers straights, the Divo conquers corners.',
}

test('Bugatti tours open with model-specific narration in every language',()=>{
  const seen=new Set()
  for(const [id,model] of Object.entries(models)){
    if(model.make!=='Bugatti')continue
    const script=JSON.parse(readFileSync(new URL('../src/cars/'+id+'-tour.json',import.meta.url)))
    if(openings[id])assert.equal(script.en[0].slice(1).join(' '),openings[id])
    for(const lang of ['en','cmn','zh','hi','bn-BD']){
      const [,first,second]=script[lang][0]
      assert.ok(first.trim()&&second.trim())
      const key=lang+' '+first
      assert.ok(!seen.has(key),id+' repeats another Bugatti opening in '+lang)
      seen.add(key)
      if(openings[id])assert.ok(playbackFile('media/'+id+'-'+lang+'.mp3').endsWith('?v=signature-intro'))
    }
  }
})
