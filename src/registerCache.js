import {read} from './storage.js'
import {deviceProfile, graphicsSettings} from './renderQuality.js'

let ready
let service
let language, vehicle

// Only post to this project. Other GitHub Pages projects share its origin.
export function primeCache(lang = read('language','en'), id='rav4') {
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
    const controlled = () => {
      if (sw.controller?.scriptURL !== new URL('./sw.js', document.baseURI).href) return
      const prime = () => primeCache(language,vehicle)
      if (window.requestIdleCallback) window.requestIdleCallback(prime, {timeout:1200})
      else setTimeout(prime, 100)
    }
    const root = new URL('.', document.baseURI)
    await sw.register(new URL('sw.js',root), {scope:root.href, updateViaCache:'none'})
    service = sw
    sw.addEventListener('controllerchange', controlled)
    controlled()
  } catch {
    // Private browsing or blocked storage must not prevent normal use.
    ready = false
  }
}
