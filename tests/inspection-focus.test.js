import test from 'node:test'
import assert from 'node:assert/strict'
import {PerspectiveCamera,Vector3} from 'three'
import {frameComponent} from '../src/componentFocus.js'
import {inspectionChapter} from '../src/inspectionChapter.js'
import {explanations} from '../src/partExplanations.js'
import {operationTarget} from '../src/operationTargets.js'
import {models} from '../src/cars/models.js'
import tour from '../src/cars/elantran-tour.json' with {type:'json'}

test('component magnification keeps the target visible and preserves the original bearing',()=>{
  for(const aspect of [390/350,667/200,1366/500]){
    const camera=new PerspectiveCamera(18,aspect,.02,140)
    const shot={target:new Vector3(-1.55,.45,-.12),span:1.16}
    camera.position.set(-7,2.3,9)
    camera.lookAt(0,.7,0)
    const bearing=camera.quaternion.clone(),position=camera.position.clone()
    frameComponent(camera,shot,false,1)
    assert.deepEqual(camera.position,position)
    for(let i=1;i<=5;i++){
      camera.position.copy(position)
      camera.zoom=1.2**i
      camera.updateProjectionMatrix()
      const point=frameComponent(camera,shot,false,camera.zoom)
      assert.ok(Math.abs(point.x)<.8&&Math.abs(point.y)<.62)
      assert.ok(camera.quaternion.equals(bearing))
    }
    camera.position.copy(position)
    camera.zoom=1
    camera.updateProjectionMatrix()
    const centered=frameComponent(camera,shot,true,1)
    assert.ok(Math.abs(centered.x)<1e-6&&Math.abs(centered.y)<1e-6)
    assert.ok(camera.zoom>1)
    assert.ok(camera.quaternion.equals(bearing))
  }
})

test('chapter links use scene IDs, localized tracks and raw media time',()=>{
  for(const [language,lines] of Object.entries(tour)){
    const track={chapters:lines.map(([title],i)=>[10*i,title]),captions:lines}
    const modes=['all','engine','boost','intake']
    assert.deepEqual(inspectionChapter('elantran','boost',modes,track),[20,lines[2][0]],language)
    assert.equal(inspectionChapter('elantran','cab',modes,track),undefined)
    assert.equal(inspectionChapter('elantran','boost',modes,{...track,captions:[]}),undefined)
  }
  const track={chapters:[[0,'Intro'],[18,'Power split'],[38,'Electric drive']],captions:[{}]}
  assert.equal(inspectionChapter('rav4','battery',undefined,track)[0],38)
})

test('shared component targets have distinct localized operating explanations',()=>{
  const car={systems:[['hybrid'],['brakeControls']]}
  for(const [a,b] of [['Inverter','Motor'],['Pedal','Hydraulics']]){
    assert.equal(operationTarget(car,a),operationTarget(car,b))
    for(let i=0;i<4;i++)assert.notEqual(explanations[a][i],explanations[b][i])
  }
  for(const model of Object.values(models))for(const [id] of model.systems??[]){
    assert.equal(explanations[id]?.length,4,id)
  }
})
