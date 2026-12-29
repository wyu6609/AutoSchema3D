import test from 'node:test'
import assert from 'node:assert/strict'
import {translator,uiLocale} from '../src/uiText.js'
import {homeText,markerText} from '../src/homeText.js'
import {viewerText} from '../src/viewerText.js'
import {detailText} from '../src/detailText.js'
import {commonText} from '../src/commonText.js'
import {featured} from '../src/showroom.js'
import {localizedPart} from '../src/partText.js'
import {languages} from '../src/languageOptions.js'
import {routePath} from '../src/routes.js'

test('All interface strings preserve interpolation, independently of speech and caption codes',()=>{
  const slots=key=>(key.match(/\{\w+\}/g)||[]).sort()
  for(const table of [commonText,homeText,viewerText,detailText]){
    for(const [key,row] of Object.entries(table)){
      assert.equal(row.length,3,key)
      for(const text of row){
        assert.ok(text.trim().length&&!text.includes('\uFFFD'),key)
        assert.deepEqual(slots(text),slots(key),key)
      }
      assert.equal(translator(table,'cmn')(key),translator(table,'zh')(key))
      assert.equal(translator(table,'en')(key),key)
    }
  }
  assert.equal(translator(homeText,'zh')('Loading {name}',{name:'Audi'}),'正在加载Audi')
  assert.equal(uiLocale('cmn'),'zh-Hans')
  assert.equal(uiLocale('zh'),'zh-Hans')
  assert.equal(uiLocale('invalid'),'en')
  assert.equal(localizedPart('Crankshaft','cmn'),localizedPart('Crankshaft','zh'))
  assert.equal(localizedPart('Crankshaft','zh'),'曲轴')
})

test('Every engineering cutaway has localized part labels and the original language-specific film URL',()=>{
  const trademarks=new Set(['M xDrive','xDrive','GR-FOUR AWD'])
  for(const lang of Object.keys(languages)){
    const t=translator(homeText,lang)
    for(const {id,front,rear} of featured){
      assert.equal(routePath(id,true,lang),id+'/animation/'+lang+'/')
      for(const [label] of [front,rear]){
        const shown=markerText(t,label)
        assert.ok(shown&&!shown.includes('{'),label)
        if(lang==='en')assert.equal(shown,label)
        else if(!trademarks.has(label))assert.notEqual(shown,label,lang+' '+label)
      }
    }
  }
})
