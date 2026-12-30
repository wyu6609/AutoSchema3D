import test from 'node:test'
import assert from 'node:assert/strict'
import {Raycaster, Vector3} from 'three'
import {loadHybridBody} from '../src/model/rav4HybridBody.js'

test('RAV4 panorama has two inset panes with rounded corners and a solid bridge', async t => {
  const panels = await loadHybridBody()
  t.after(() => {
    for (const panel of panels) {
      panel.geometry.dispose()
      panel.material.dispose()
    }
  })
  const roof = panels.filter(m => ['moonroof','roofSkin'].includes(m.userData.assembly))
  for (const direction of [-1,1]) {
    const ray = new Raycaster(new Vector3(), new Vector3(0,direction,0))
    function check(x,z,glass) {
      ray.ray.origin.set(x, direction > 0 ? 1.4 : 2, z)
      const hit = ray.intersectObjects(roof, false)[0]?.object
      assert.ok(hit, 'Missing roof surface at '+[x,z])
      assert.equal(hit.material.transparent, glass)
      assert.equal(hit.userData.assembly, glass ? 'moonroof' : 'roofSkin')
    }
    for (const side of [-1,1]) {
      for (const x of [.2,.8]) {
        check(x,side*.38,true)
        check(x,side*.43,false)
      }
      check(-.035,side*.395,false)
      check(1.08,side*.395,false)
      check(.5,side*.2,false)
    }
  }
})
