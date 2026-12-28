import { prepareMechanics } from './model/mechanics.js'
import { prepareMotion } from './animation/prepareMotion.js'
import { inventory, restoreStage } from './rav4Buffers.js'

// Vite fingerprints this single worker bundle, including all model builders.
// Fixed keys replace old data in-place instead of growing the cache per build.
const revision = 'v1:' + self.location.pathname
const store = 'geometry'

function openCache() {
  return new Promise(resolve => {
    let settled = false
    const timeout = setTimeout(() => finish(null), 1000)
    function finish(db) {
      if (settled) return db?.close()
      settled = true
      clearTimeout(timeout)
      resolve(db)
    }
    const request = indexedDB.open('autoschema3d-rav4', 1)
    request.onupgradeneeded = () => request.result.createObjectStore(store)
    request.onerror = request.onblocked = () => finish(null)
    request.onsuccess = () => {
      const db = request.result
      db.onversionchange = () => db.close()
      finish(db)
    }
  }).catch(() => null)
}

// IndexedDB may be disabled, stalled or over quota in private browsing.
// Bound each operation and abort late writes before terminating the worker.
function transact(db, key, record) {
  return new Promise(resolve => {
    const tx = db.transaction(store, record ? 'readwrite' : 'readonly')
    const items = tx.objectStore(store)
    const request = record ? items.put(record, key) : items.get(key)
    const timeout = setTimeout(() => {
      resolve(null)
      try { tx.abort() } catch { /* Already closed. */ }
    }, 2000)
    tx.oncomplete = tx.onabort = () => {
      clearTimeout(timeout)
      resolve(tx.error ? null : request.result)
    }
  }).catch(() => null)
}

self.onmessage = async ({data:{light, motionOnly, cache}}) => {
  // Low caches only mechanical batches. At 2 GB and below, transfer the
  // arrays directly to the renderer without a second copy in IndexedDB.
  const db = cache && import.meta.env.PROD ? await openCache() : null
  const writes = []
  async function stage(kind, build) {
    try {
      const record = db && await transact(db, kind)
      const cached = restoreStage(record, revision, kind)
      const value = cached ? cached.value : build()
      const {bytes, transfer} = cached ?? inventory(value)
      // put() takes its own snapshot synchronously. Transfer ownership to
      // the renderer immediately, without waiting for the disk write.
      if (db && !cached) writes.push(transact(db, kind, {revision, value, bytes}))
      self.postMessage({kind, value, bytes, source:cached ? 'cache' : 'worker'}, transfer)
    } catch {
      self.postMessage({kind, source:'local', bytes:0})
    }
  }
  if (!motionOnly) await stage('mechanics', prepareMechanics)
  if (motionOnly || !light) await stage('motion', prepareMotion)
  await Promise.all(writes)
  db?.close()
  self.close()
}
