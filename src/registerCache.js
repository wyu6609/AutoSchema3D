import {read} from './storage.js'
import {deviceProfile, graphicsSettings} from './renderQuality.js'

let ready
let service
let language, vehicle

// Only post to this project. Other GitHub Pages projects share its origin.
export function primeCache(lang = read('language','en'), id) {
  if (!id) return
  language = lang
  vehicle = id
  const worker = service?.controller
  if (worker?.scriptURL !== new URL('./sw.js', document.baseURI).href) return
  const connection = navigator.connection
  const saveData = connection?.saveData || ['slow-2g','2g','3g'].includes(connection?.effectiveType)
  const profile = deviceProfile(graphicsSettings().preset)
  const small = profile.tier === 'Low' || profile.recommended === 'Low'
  try {
    worker.postMessage({type:'prime', lang, id, small, saveData:!!saveData})
  } catch {
    // A replacing worker will receive the queue on controllerchange.
  }
}

export async function registerCache() {
  if (ready || !import.meta.env?.PROD || !('serviceWorker' in navigator)) return
  ready = true
  try {
    const sw = navigator.serviceWorker
    const root = new URL('.', document.baseURI)
    const workerURL = new URL('sw.js',root).href
    const firstVisit = sw.controller?.scriptURL !== workerURL
    const controlled = () => {
      if (sw.controller?.scriptURL !== workerURL || (!vehicle && !firstVisit)) return
      const prime = () => {
        if (vehicle) return primeCache(language,vehicle)
        // First paint can precede installation. Recover only what this
        // document has already requested, without starting more downloads.
        const files = performance.getEntriesByType('resource')
          .filter(entry => entry.name.startsWith(root.href+'showroom/'))
          .map(entry => entry.name.slice(root.href.length))
        if (files.length && sw.controller?.scriptURL === workerURL)
          sw.controller.postMessage({type:'showroom',files})
      }
      if (window.requestIdleCallback) window.requestIdleCallback(prime, {timeout:1200})
      else setTimeout(prime, 100)
    }
    await sw.register(new URL('sw.js',root), {scope:root.href, updateViaCache:'none'})
    service = sw
    sw.addEventListener('controllerchange', controlled)
    controlled()
  } catch {
    // Private browsing or blocked storage must not prevent normal use.
    ready = false
  }
}
