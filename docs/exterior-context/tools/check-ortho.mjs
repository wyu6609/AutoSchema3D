// Run adjacent to ortho.mjs after the final capture. Requires sharp via
// SHARP_PATH, the working directory or the target project's node_modules.
import {createRequire} from 'node:module'
import {join,resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {execFileSync} from 'node:child_process'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const root=resolve(process.env.AS3D_ROOT||'.')
const dir=resolve(process.env.DEST||'out')
const sharp=createRequire(join(root,'package.json'))(process.env.SHARP_PATH||'sharp')
const commit=execFileSync('git',['rev-parse','HEAD'],{cwd:root,encoding:'utf8'}).trim()
const {ids}=await import(pathToFileURL(join(root,'src/cars/models.js')))
const {vehicles}=await import(pathToFileURL(join(root,'src/directory/vehicles.js')))
const data={
  commit,projection:'Entire assembled High model, orthographic with stock paint. 400 output pixels per metre. Views are front, left profile with nose left, rear.',
  method:'Visible span is the alpha silhouette including the mirrors, antennas, rails, trim and visible underbody, sampled every 2 mm. Wheelbase is estimated from the median left-right spacing of two dark contact runs at 20 to 60 mm above the bottom of the profile. Width includes mirrors and should not be compared to body-only catalog figures. These are render QA readings, not physical measurements. Configuration values are from src/directory/vehicles.js or src/cars/<id>.json when available.',
  units:'mm',cars:[]
}
const summary=[]
const median=xs=>xs.sort((a,b)=>a-b)[Math.floor(xs.length/2)]
const mm=m=>Math.round(m*1000)
function axleSpacing(rgb,w,h,border,ppm){
  const samples=[]
  for(let lift=8;lift<=24;lift++){
    const runs=[]
    let x0
    for(let i=0;i<w;i++){
      const index=3*((h-border-lift)*w+i)
      const tire=rgb[index]<100&&rgb[index+1]<100&&rgb[index+2]<120
      if(tire&&x0===undefined)x0=i
      else if(!tire&&x0!==undefined){
        if(i-x0>ppm*.09)runs.push((x0+i)/2)
        x0=undefined
      }
    }
    if(runs.length===2)samples.push(mm((runs[1]-runs[0])/ppm))
  }
  return samples.length>=10?median(samples):null
}
const targets=process.argv.length>2?process.argv.slice(2):ids
const block=8
fs.mkdirSync('proof',{recursive:true})
for(let start=0;start<targets.length;start+=block){
  const rows=targets.slice(start,start+block),layers=[]
  for(const [row,id] of rows.entries()){
    const meta=JSON.parse(fs.readFileSync(join(dir,id+'.json'),'utf8'))
    assert.equal(commit,meta.commit)
    assert.equal(meta.id,id)
    assert.equal(meta.profile,'High')
    assert.equal(meta.ppm,400)
    const {front,side,rear}=meta.views
    assert.ok(Math.abs(front.width-rear.width)<=3,id+' front versus rear width')
    assert.ok(Math.max(front.height,side.height,rear.height)-Math.min(front.height,side.height,rear.height)<=3,id+' inconsistent height')
    const car={id,length:mm(side.visibleWidthM),widthWithMirrors:mm(front.visibleWidthM),height:mm(side.visibleHeightM)}
    for(const [j,view] of ['front','side','rear'].entries()){
      const input=join(dir,id+'-'+view+'.webp')
      const image=sharp(input).removeAlpha()
      const {data:rgb,info:{width,height}}=await image.clone().raw().toBuffer({resolveWithObject:true})
      assert.equal(width,meta.views[view].width)
      assert.equal(height,meta.views[view].height)
      let dark=0,margin=width
      for(let k=0;k<rgb.length;k+=3){
        if(rgb[k+1]>=145)continue
        dark++
        const x=k/3%width,y=Math.floor(k/3/width)
        margin=Math.min(margin,x,width-1-x,y,height-1-y)
      }
      assert.ok(margin>=16,input+' margin '+margin)
      assert.ok(dark>.06*width*height,input+' dark pixel count '+dark)
      if(view==='side')car.wheelbase=axleSpacing(rgb,width,height,meta.border,meta.ppm)
      const small=await image.resize({width:Math.round(width*.2)}).png().toBuffer({resolveWithObject:true})
      layers.push({input:small.data,left:[111,475,839][j]-Math.floor(small.info.width/2),
        top:row*180+Math.floor((180-small.info.height)/2)})
    }
    const model=join(root,'src','cars',id+'.json')
    if(vehicles[id]){
      const {length,height,wheelbase}=vehicles[id]
      car.configuration={length,height,wheelbase}
    }else if(fs.existsSync(model)){
      const v=JSON.parse(fs.readFileSync(model,'utf8'))
      car.configuration={length:mm(v.rear-v.front),height:mm(v.height),wheelbase:mm(2*v.axis)}
    }
    if(car.configuration){
      const delta=Object.fromEntries(['length','height','wheelbase'].map(k=>[k,car[k]===null?null:car[k]-car.configuration[k]]))
      if(Object.values(delta).some(v=>v===null||Math.abs(v)>10))summary.push({id,delta})
    }
    if(!car.wheelbase)console.warn('No wheelbase measurement',id)
    data.cars.push(car)
  }
  console.log(start/block+1,rows.join(', '))
  await sharp({create:{width:950,height:180*rows.length,channels:3,background:'#f5f6f8'}}).composite(layers)
    .jpeg({quality:93}).toFile('proof/'+String(1+start/block).padStart(2,'0')+'.jpg')
}
console.log('Checked '+targets.length+' three-view sets. Configuration deviations > 10 mm',JSON.stringify(summary))
if(targets.length===ids.length)fs.writeFileSync('projection-spans.json',JSON.stringify(data,null,2)+'\n')
