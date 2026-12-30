import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {modelCredits} from '../src/modelCredits.js'

test('About and README reference the same source assets, authors and notices',()=>{
  const readme=readFileSync(new URL('../README.md',import.meta.url),'utf8')
  assert.equal(new Set(modelCredits.map(m=>m.source)).size,modelCredits.length)
  for(const {id,title,author,source,terms,notice,via} of modelCredits){
    const row=readme.split('\n').find(line=>line.includes('['+title+']('+source+')'))
    assert.ok(row?.includes(author)&&row.includes('['+terms+'](public/'+notice+')'),id)
    if(via)assert.ok(row.includes(via),id)
    const attribution=readFileSync(new URL('../public/'+notice,import.meta.url),'utf8')
    assert.ok(attribution.includes(author)&&attribution.includes(source.split('-').pop()),id)
  }
})
