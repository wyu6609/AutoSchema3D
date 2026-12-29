import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createServer} from 'vite'
import {ids,models} from '../src/cars/models.js'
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
      if(script){
        assert.deepEqual(chapters,script[lang].map(([name],i)=>[10*i,name]),label)
        assert.deepEqual(captions.map(c=>c.text),script[lang].flatMap(row=>row.slice(1)),label)
      }
      let previous=0
      for(const {start,end,text} of captions){
        assert.ok(text.trim()&&start>=previous&&end>start&&end<=cars[id].duration,label+' at '+start)
        previous=end
      }
    }
  }
})
