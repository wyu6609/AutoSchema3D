import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createServer} from 'vite'
import {ids,models} from '../src/cars/models.js'
import {filmDownload} from '../src/filmDownloads.js'
import {vehicles} from '../src/directory/vehicles.js'
import {languages} from '../src/languageOptions.js'

test('film exports pair every narration with complete timed scripts before rendering',async t=>{
  const vite=await createServer({configFile:false,server:{middlewareMode:true,hmr:false,watch:null},optimizeDeps:{noDiscovery:true}})
  t.after(()=>vite.close())
  const {filmTracks}=await vite.ssrLoadModule('/src/languages.js')
  const {cars}=await vite.ssrLoadModule('/src/catalog.js')
  for(const id of ids){
    const tracks=await filmTracks(id)
    assert.deepEqual(Object.keys(tracks),Object.keys(languages),id)
    const script=models[id]?.systems && JSON.parse(readFileSync('src/cars/'+id+'-tour.json','utf8'))
    for(const [lang,{source,chapters,captions}] of Object.entries(tracks)){
      const label=id+' '+lang
      assert.equal(source,'./media/'+id+'-'+lang+'.mp3',label)
      assert.equal(chapters[0][0],0,label)
      assert.ok(captions.length>0,label)
      if(id==='juniper'){
        assert.equal(chapters.length,14,label)
        assert.deepEqual(chapters.slice(8).map(([start])=>start),captions.slice(24).map(c=>c.start),label)
        if(lang==='en')assert.deepEqual(chapters.slice(8).map(([,title])=>title),[
          'Camera coverage','Onboard AI computer','Driver attention','Steering & braking','FSD (Supervised)','Electric cycle',
        ])
      }
      if(script){
        const extended=['cybertruck','model3','modelx'].includes(id)
        assert.equal(chapters.length,extended?14:9,label)
        assert.equal(captions.length,extended?23:18,label)
        if(extended){
          const reference=(await filmTracks('juniper'))[lang]
          assert.deepEqual(chapters.slice(9),reference.chapters.slice(8,13).map(([at,title])=>[at-54,title]))
          assert.deepEqual(captions.slice(18),reference.captions.slice(24,29).map(({start,end,text})=>({start:start-54,end:end-54,text})))
          assert.equal(cars[id].duration,120)
        }
        assert.deepEqual(chapters.slice(0,9),script[lang].map(([name],i)=>[10*i,name]),label)
        assert.deepEqual(captions.slice(0,18).map(c=>c.text),script[lang].flatMap(row=>row.slice(1)),label)
      }
      let previous=0
      for(const {start,end,text} of captions){
        assert.ok(text.trim()&&start>=previous&&end>start&&end<=cars[id].duration,label+' at '+start)
        previous=end
      }
    }
  }
})

test('prebuilt films link to a localized asset and retired cuts are never linked',()=>{
  for(const id of ids){
    for(const lang of Object.keys(languages)){
      const url=filmDownload(id,lang)
      if(vehicles[id]||id==='supra'||id==='camryhybrid'||id==='modelx')assert.equal(url,undefined,id)
      else{
        const release=id==='rav4'?'films-rav4-v8':models[id]?.make==='Tesla'||id==='juniper'?'films-tesla-v10':'films-tours-v10'
        assert.equal(url,'https://github.com/wyu6609/AutoSchema3D/releases/download/'+release+'/AutoSchema3D-'+id+'-'+lang+'.mp4')
      }
    }
  }
  assert.equal(filmDownload('unpublished','en'),undefined)
})
