import test from 'node:test'
import assert from 'node:assert/strict'
import {Group} from 'three'
import {performanceBody} from '../src/cars/performanceBody.js'

async function measure(id){
  const {design}=await import('../src/cars/'+id+'Design.js')
  const {default:data}=await import('../src/cars/'+id+'.json',{with:{type:'json'}})
  const scene=new Group()
  function part(name){
    const g=new Group()
    g.name=name
    scene.add(g)
    return g
  }
  let c
  const config={...data,design:{...design,details:surfaces=>{c=surfaces}}}
  performanceBody({id,part,config,profile:{tier:'Low'}})

  // The crown, windshield, quarter glass and backlight must meet the body.
  const {belt,top,roofAt,widthAt,base,cabinEnd,roofStart,roofFinish,axis,sill,hoodAt}=c
  for(const x of [base,cabinEnd]){
    assert.ok(Math.abs(top(x)-belt(x))<1e-8,id)
    assert.ok(Math.abs(roofAt(x,1)[2]-widthAt(x,belt(x)))<1e-8,id)
  }
  let peak=0,high=0
  for(let i=0;i<=100;i++){
    const x=roofStart+(roofFinish-roofStart)*i/100
    if(top(x)>high){peak=i/100;high=top(x)}
  }
  if(!c.open){
    assert.ok(Math.abs(high-c.roofHeight)<.0001,id)
    let previous=top(roofFinish)
    for(let i=1;i<=50;i++){
      const y=top(roofFinish+(cabinEnd-roofFinish)*i/50)
      assert.ok(y<previous,id+' rear glass reverses direction')
      previous=y
    }
  }
  const breadth=x=>widthAt(x,sill+.82*(belt(x)-sill))
  // Sample the actual fender mesh on the rearward shoulder of the front
  // opening. A circular cutout at 60% of its radius is 80% of its height.
  let opening=Infinity
  scene.getObjectByName('Driver front fender').traverse(obj=>{
    if(!obj.isMesh)return
    const p=obj.geometry.attributes.position
    for(let i=0;i<p.count;i++){
      const u=(p.getX(i)+axis)/c.frontRadius
      if(u>.56&&u<.68)opening=Math.min(opening,(p.getY(i)-c.tire)/c.frontRadius)
    }
  })
  assert.ok(Number.isFinite(opening),id)
  return {peak,drop:high-top(roofFinish),opening,
    nose:breadth(-axis),rear:breadth(axis),door:breadth(0),
    dome:hoodAt(.5,0)[1]-hoodAt(.5,.727)[1]}
}

test('model silhouettes preserve the differences in roof, wings and wheel openings',async()=>{
  const f90=await measure('f90'),g90=await measure('g90'),m3=await measure('m3')
  // F90 Competition drawing p. 21. Measured side-view roof stations
  // (px) are 1261 at the front header, about 1440 at the crown and
  // 1611 at the backlight. This places the peak just aft of the G80.
  const f90Peak=(1440-1261)/(1611-1261)
  assert.ok(Math.abs(f90.peak-f90Peak)<.018&&Math.abs(f90.drop-.065)<.009)
  assert.ok(g90.peak<m3.peak&&m3.peak<f90.peak)
  assert.ok(g90.rear-g90.door>f90.rear-f90.door)
  const x6=await measure('x6'),truck=await measure('4runner')
  assert.ok(x6.drop>.075&&truck.drop<.018)
  assert.ok(truck.opening>.89&&x6.opening<.85)
  const rs3=await measure('rs3'),rs5=await measure('rs5'),k5=await measure('k5')
  assert.ok(rs3.nose-rs3.rear>.009)
  // The RS 3 drawing places the rear header about 13 px below the
  // crown (60 mm at the 2,631 mm / 568 px wheelbase). Check this
  // independently of where the Sportback's much longer glass starts.
  assert.ok(Math.abs(rs3.drop-.060)<.006&&Math.abs(rs3.peak-.47)<.03)
  assert.ok(rs5.drop>.065&&rs5.drop>rs3.drop&&k5.peak<rs3.peak)
  const miata=await measure('miata'),gr=await measure('grcorolla')
  assert.ok(miata.dome<-.025&&gr.dome>.02)
  assert.ok(gr.rear-gr.door>rs5.rear-rs5.door)
})
