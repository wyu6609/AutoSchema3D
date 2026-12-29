import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,Vector3} from 'three'
import {createTeslaMirror} from '../src/animation/teslaMirror.js'
import {disposeTree} from '../src/model/renderResources.js'

const vehicles=['juniper','model3','modelx','cybertruck']

test('Tesla mirror panes sit inside their frames and reverse the road once',()=>{
  for(const id of vehicles){
    const cabin=new Group()
    const mirror=createTeslaMirror(id,cabin)
    try{
      const frame=cabin.getObjectByName('Rearview mirror surround')
      const pane=frame.getObjectByName('Rearview glass')
      const normal=new Vector3(0,0,1).applyQuaternion(frame.quaternion)
      assert.ok(normal.x>.91 && Math.abs(normal.y)<.14,id)
      const {position,uv}=pane.geometry.attributes
      assert.ok(position.count>12 && pane.position.z>0)
      frame.geometry.computeBoundingBox()
      for(let i=0;i<position.count;i++){
        const point=new Vector3().fromBufferAttribute(position,i)
        assert.ok(frame.geometry.boundingBox.containsPoint(point),id)
        assert.ok(point.x*(uv.getX(i)-.5)<=0,id)
        assert.ok(point.y*(uv.getY(i)-.5)>=0,id)
      }
    }finally{
      mirror.dispose()
      disposeTree(cabin)
    }
  }
})

test('rear reflections follow reverse seeks and refresh when paused traffic loads',()=>{
  for(const id of vehicles){
    const cabin=new Group(),road=new Group(),previous={}
    const mirror=createTeslaMirror(id,cabin)
    let output=previous,renders=0
    const renderer={
      getRenderTarget:()=>output,
      setRenderTarget:next=>{output=next},
      render(scene,camera){
        assert.equal(scene,road)
        assert.ok(output.isWebGLRenderTarget)
        assert.ok(Math.abs(output.width/output.height-camera.aspect)<.03,id)
        assert.ok(camera.getWorldDirection(new Vector3()).x>.98)
        renders++
      }
    }
    try{
      mirror.render(renderer,road,3)
      mirror.render(renderer,road,3)
      road.userData.trafficReady=true
      mirror.render(renderer,road,3)
      mirror.render(renderer,road,1)
      assert.equal(output,previous)
      assert.equal(renders,id==='cybertruck'?0:3,id)
    }finally{
      mirror.dispose()
      disposeTree(cabin)
    }
  }
})
