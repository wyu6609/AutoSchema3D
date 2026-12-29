// Standalone, requires only Node. Also checks the fleet registry when inside AutoSchema3D.
import assert from 'node:assert/strict'
import {existsSync, readFileSync, readdirSync} from 'node:fs'
import {fileURLToPath, pathToFileURL} from 'node:url'
import {dirname, join} from 'node:path'

const root = dirname(dirname(fileURLToPath(import.meta.url)))
const read = file => readFileSync(join(root, file), 'utf8')
const json = file => JSON.parse(read(file))
const {commit, cars} = json('index.json')
const pdf = 'AutoSchema3D_Exterior_Atlas.pdf'
const views = ['front', 'side', 'rear']
const ids = cars.map(v => v.id)
const registry = join(root, '../../src/cars/models.js')
const embedded = JSON.parse(read('index.html').match(/<script type="application\/json" id="archive">([^<]+)<\/script>/)[1])
assert.match(commit, /^[a-f0-9]{40}$/)
assert.equal(embedded.commit, commit)
assert.equal(embedded.cars.length, cars.length)
assert.equal(new Set(ids).size, cars.length)
assert.deepEqual(readdirSync(join(root, 'vehicles')).sort(), [...ids].sort())
if (existsSync(registry)) {
  const app = await import(pathToFileURL(registry))
  assert.deepEqual([...app.ids].sort(), [...ids].sort(), 'Vehicle registry differs from this snapshot')
}
const atlas = readFileSync(join(root, pdf))
assert.equal(atlas.toString('ascii',0,5), '%PDF-')
assert.equal((atlas.toString('latin1').match(/\/Type\s*\/Page\b/g) || []).length, 2 + cars.length)
const readme = read('README.md')
for (const [ix, v] of cars.entries()) {
  const folder = 'vehicles/' + v.id + '/'
  const meta = v.capture
  assert.match(v.id, /^[a-z0-9_-]+$/)
  assert.equal(v.commit, commit)
  assert.equal(meta.commit, commit)
  assert.equal(meta.id, v.id)
  assert.equal(meta.projection, 'orthographic')
  assert.equal(meta.ppm, 400)
  assert.equal(v.plate, ix + 1)
  assert.equal(v.page, ix + 3)
  assert.equal(v.files.plate, '../../' + pdf + '#page=' + v.page)
  assert.ok(readme.includes('](' + folder + ')'))
  const page = read(folder + 'README.md')
  assert.deepEqual(json(folder + 'reference.json'), v)
  for (const [key, value] of Object.entries(embedded.cars[ix])) {
    assert.deepEqual(value, v[key], v.id + ' stale viewer data in ' + key)
  }
  for (const href of [v.nominal.url, v.gallery.url, v.viewer]) {
    assert.equal(new URL(href).protocol, 'https:')
    assert.ok(page.includes(href))
  }
  for (const k of ['length','height','wheelbase']) {
    for (const set of [v.nominal, v.model]) assert.ok(Number.isFinite(set[k]) && set[k] > 0)
  }
  const [front, rear] = v.sideAxlePixels
  assert.ok(front > 0 && rear < meta.views.side.width && rear > front)
  assert.ok(Math.abs((rear-front)*1000/meta.ppm-v.model.wheelbase) < 4)
  const files = [v.files.exterior]
  for (const view of views) {
    assert.ok(v.checks[view] && page.includes(v.checks[view]))
    for (const type of ['model','illustration']) {
      const name = type + '-' + view + '.webp'
      assert.equal(v.files[type][view], name)
      files.push(name)
    }
  }
  for (const name of files) {
    assert.ok(page.includes(name))
    const bytes = readFileSync(join(root, folder, name))
    assert.equal(bytes.toString('ascii', 0, 4), 'RIFF')
    assert.equal(bytes.toString('ascii', 8, 12), 'WEBP')
    assert.equal(bytes.readUInt32LE(4) + 8, bytes.length)
  }
}
console.log('Verified ' + cars.length + ' vehicle folders, ' + 7*cars.length + ' images, offline viewer and ' + (2+cars.length) + ' atlas pages at ' + commit.slice(0,7))
