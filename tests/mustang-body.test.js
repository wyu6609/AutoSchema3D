import test from 'node:test'
import assert from 'node:assert/strict'
import {gtHood,gtMesh} from '../src/directory/mustangBody.js'

for(const short of [true,false]){
  const tier=short?'Low':'High'
  test(tier+' Mustang grille spans both shoulders with a bounded triangle count',()=>{
    let triangles=0
    gtMesh({short,face:(u,t,d)=>[u,t,d],skin(_,rows){
      triangles+=2*(rows.length-1)*(rows[0].length-1)
      for(const row of rows){
        assert.equal(row[0][0],-1)
        assert.equal(row.at(-1)[0],1)
        for(let i=1;i<row.length;i++){
          assert.ok(row[i][0]>row[i-1][0])
          assert.ok(Math.abs(row[i][1]-row[i-1][1])>.04)
        }
      }
    }})
    assert.ok(triangles>0&&triangles<=(short?1800:5000))
  })

  test(tier+' Mustang extractor meets the hood on all sides without a painted cap',()=>{
    const shell=new Set(),insert=[]
    gtHood({short,paint:'paint',seal:'seal',front:0,base:1,lid:(x,u)=>[x,0,u],
      skin(mat,rows){
        if(mat==='seal')return insert.push(rows)
        for(const row of rows)for(const [x,y,z] of row){
          shell.add([x,y,z].map(v=>v.toFixed(6)).join())
          assert.ok(x<=.34||x>=.49||Math.abs(z)>=.375)
        }
      }})
    const [rim,...details]=insert
    for(const p of rim[0])assert.ok(shell.has(p.map(v=>v.toFixed(6)).join()))
    assert.equal(details.filter(rows=>rows[0][0][2]<-.3&&rows[0].at(-1)[2]>.3).length,3)
  })
}
