import test from 'node:test'
import assert from 'node:assert/strict'
import {Group} from 'three'
import {performanceChassis} from '../src/cars/performanceChassis.js'
import {directoryConfig} from '../src/directory/engineering.js'
import {articulation} from '../src/directory/suspension.js'

for(const [id,tier] of [['hrv','High'],['cx50','Low'],['mustang','Low']]){
  test(id+' keeps each rotating hub with the wheel under bump, rebound and reverse seeks',()=>{
    const config=directoryConfig(id),parts=new Map()
    const drive=articulation(performanceChassis,{id,config,profile:{tier},part(name){
      const group=new Group()
      parts.set(name,group)
      return group
    }})
    const corners=[]
    for(const end of ['Front','Rear'])for(const side of ['left','right']){
      const prefix=end+' '+side+' '
      function find(suffix){
        const key=[...parts.keys()].find(name=>name.startsWith(prefix)&&name.endsWith(suffix))
        assert.ok(key,prefix+suffix)
        return parts.get(key).children[0]
      }
      const wheel=find('wheel and tire'),hub=find('hub flange and wheel studs')
      const rotor=find(' rotor'),rest=wheel.position.clone()
      corners.push({wheel,hub,rotor,rest,prefix})
    }
    for(const seconds of [0,4.4,5.5,8,5.5,4.4,0]){
      drive(seconds,0,'suspension')
      for(const {wheel,hub,rotor,rest,prefix} of corners){
        if(seconds===0)assert.ok(wheel.position.distanceTo(rest)<1e-9)
        else assert.ok(Math.abs(wheel.position.y-rest.y)>1e-5,prefix+'travel')
        assert.ok(wheel.position.distanceTo(hub.position)<1e-9,prefix+'hub center')
        assert.ok(wheel.position.distanceTo(rotor.position)<1e-9,prefix+'rotor center')
        assert.ok(Math.abs(hub.quaternion.dot(rotor.quaternion))>1-1e-9,prefix+'stud rotation')
      }
    }
    drive(4.4,0,'suspension')
    drive(4.4,0,'all')
    for(const {hub,rest} of corners)assert.ok(hub.position.distanceTo(rest)<1e-9)
  })
}
