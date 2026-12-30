import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Group,Raycaster,Vector3} from 'three'
import config from '../src/cars/civictyper.json' with {type:'json'}
import {design} from '../src/cars/civictyperDesign.js'
import {performanceBody} from '../src/cars/performanceBody.js'
import {performanceChassis} from '../src/cars/performanceChassis.js'
import {performanceMotor} from '../src/cars/performanceMotor.js'
import {createPanelMotion} from '../src/cars/panelMotion.js'

const near=(a,b,tolerance=.0001)=>assert.ok(Math.abs(a-b)<tolerance,a+' vs '+b)

for(const tier of ['Low','High'])test('FL5 '+tier+' hatch hardware, four seats, six-speed FWD and triple outlets',t=>{
  const root=new Group(),parts=[]
  function part(name,system){
    const group=new Group()
    group.name=name
    root.add(group)
    parts.push({name,system,group})
    return group
  }
  const args={id:'civictyper',config:{...config,design},profile:{tier},part}
  performanceBody(args)
  const drive=performanceChassis(args)
  const engine=performanceMotor(args)
  t.after(()=>root.traverse(o=>{if(o.isMesh){o.material.dispose();o.geometry.dispose()}}))
  root.updateMatrixWorld()
  const body=new Box3()
  let lowest=Infinity
  for(const p of parts){
    p.bounds=new Box3().setFromObject(p.group,true)
    assert.ok(!p.bounds.isEmpty(),p.name)
    if(p.system==='body'&&!p.name.endsWith(' mirror'))body.union(p.bounds)
    if(p.system!=='wheels')lowest=Math.min(lowest,p.bounds.min.y)
    else{
      const {x,y,z}=p.group.children[0].position
      near(Math.abs(x)*2,107.7*.0254)
      near(Math.abs(z)*2,(x<0?64:63.5)*.0254)
      near(y,.265*.30+19*.0127)
    }
  }
  near(body.max.x-body.min.x,180.9*.0254)
  near(body.max.z-body.min.z,74.4*.0254)
  near(body.max.y,55.4*.0254)
  near(lowest,4.8*.0254)
  const get=name=>root.getObjectByName(name)
  assert.equal(parts.filter(p=>p.name.endsWith(' seat')).length,4)
  for(const side of ['Passenger','Driver']){
    const seat=get(side+' Type R bucket seat')
    assert.ok(seat.children.some(m=>m.material.name==='Red suede'))
  }
  assert.equal(parts.filter(p=>p.name.includes('piston and rings')).length,4)
  assert.ok(get('6-speed manual input shaft')&&get('Clutch pedal')&&get('Turbocharger housings'))
  const axles=parts.filter(p=>p.name.includes('CV half shaft'))
  assert.equal(axles.length,2)
  assert.ok(axles.every(p=>p.bounds.max.x<0))
  const ray=new Raycaster(new Vector3(),new Vector3(-1,0,0))
  for(const z of [-.107,0,.107]){
    ray.ray.origin.set(3,.235+(z?.04:.049),z)
    const hit=ray.intersectObject(root)[0]
    assert.equal(hit.object.parent.name,'Exhaust outlet trim')
    near(hit.point.x,2.262,.002)
  }
  const panels=createPanelMotion(parts,'civictyper')
  assert.deepEqual([...panels.keys].sort(),['front','hatch','hood','rear'])
  panels.set({hatch:.75,hood:.5})
  for(const name of ['Rear windshield','Liftgate spoiler','Liftgate LED tail light','Liftgate trim and license plate']){
    assert.ok(get(name).matrix.equals(get('Liftgate').matrix),name)
  }
  assert.ok(get('Bonnet').matrix.equals(get('Hood vent').matrix))
  assert.ok(get('Rear bumper fascia').matrix.equals(root.matrix))
  panels.restore()
  drive(.45,0)
  engine(.45,0,'engine')
  assert.ok(Math.abs(get('Front left 19-inch wheel and tire').children[0].rotation.z)>.25)
})
