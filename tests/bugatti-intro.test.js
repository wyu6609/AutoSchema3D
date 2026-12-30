import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {models} from '../src/cars/models.js'
import {prepareIntro,questions} from '../tools/bugatti-intro.mjs'

test('every Bugatti asks the color question before introducing the car',()=>{
  for(const [id,model] of Object.entries(models)){
    if(model.make!=='Bugatti')continue
    const script=JSON.parse(readFileSync(new URL('../src/cars/'+id+'-tour.json',import.meta.url)))
    assert.equal(script.en[0][1],'What color is your Bugatti?')
    assert.ok(script.en[0][2].includes(model.name))
    for(const [lang,question] of Object.entries(questions)){
      assert.equal(script[lang][0][1],question,id+' '+lang)
      assert.ok(script[lang][0][2].trim())
    }
    assert.equal(prepareIntro(model,script),false)
  }
})

test('new Bugattis inherit the opener without shifting chapters or changing other makes',()=>{
  const script=Object.fromEntries(Object.keys(questions).map(lang=>[lang,[['Bugatti Example','a','b'],['Engine','c','d']]]))
  assert.equal(prepareIntro({make:'Audi'},script),false)
  assert.equal(prepareIntro({make:'Bugatti',name:'Bugatti Example',spec:'2027  AWD'},script),true)
  assert.deepEqual(script.en[0],['Bugatti Example','What color is your Bugatti?','Meet the 2027 Bugatti Example.'])
  for(const [lang,question] of Object.entries(questions)){
    assert.equal(script[lang][0][1],question)
    assert.deepEqual(script[lang][1],['Engine','c','d'])
  }
})
