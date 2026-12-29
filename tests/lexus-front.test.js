import test from 'node:test'
import assert from 'node:assert/strict'
import {frontDesign} from '../src/directory/lampSignatures.js'

// Inspect the generated surfaces in fascia coordinates, before the whole
// body is wrapped around the fenders. U is signed half-width, T is height.
for(const id of ['is500','is350'])for(const short of [true,false]){
  test(id+' '+(short?'low':'full')+' has three lenses under the DRL and the correct spindle height',()=>{
    const bands=[]
    const design=frontDesign({
      id,short,light:'white',indicator:'amber',crystal:'projector',shadow:'intake',
      at:(u,t,d)=>[u,t,d],bead:()=>{},
      skin:(mat,rows)=>bands.push({mat,points:rows.flat()})
    })
    const find=mat=>bands.filter(b=>b.mat===mat).map(b=>b.points)
    design.grille()
    const center=find('intake').flat().filter(([u])=>Math.abs(u)<.05)
    const height=Math.max(...center.map(([,t])=>t))
    assert.ok(id==='is500'?height>design.badgeY:height<design.badgeY-.1)
    for(const q of [-1,1]){
      bands.length=0
      design.lamp(q)
      const lenses=find('projector')
      assert.equal(lenses.length,3)
      const drl=find('white').find(p=>p.some(([u])=>u*q>.9))
      assert.ok(drl?.some(([u])=>u*q<.56))
      for(const lens of lenses){
        const mid=lens.reduce((total,[u])=>total+u,0)/lens.length
        const top=Math.max(...lens.map(([,t])=>t))
        assert.ok(drl.some(([u,t])=>Math.abs(u-mid)<.023&&t>top))
      }
      const marker=find('amber').flat()
      assert.ok(marker.length&&marker.every(([u])=>q*u>.88))
    }
  })
}
