import {read} from './storage.js'
import {deviceProfile, graphicsSettings} from './renderQuality.js'

let ready
let service
let language

// Only post to this project. Other GitHub Pages projects share its origin.
export function primeCache(lang = read('language','en')) {
  language = lang
  const worker = service?.controller
  if (worker?.scriptURL !== new URL('./sw.js', document.baseURI).href) return
  const connection = navigator.connection
  const saveData = connection?.saveData || ['slow-2g','2g','3g'].includes(connection?.effectiveType)
  const profile = deviceProfile(graphicsSettings().preset)
  const small = profile.tier === 'Low' || profile.recommended === 'Low'
  try {
    worker.postMessage({type:'prime', lang, small, saveData:!!saveData})
  } catch {
    // A replacing worker will receive the queue on controllerchange.
  }
}

export function registerCache() {
  if (ready || !import.meta.env?.PROD || !('serviceWorker' in navigator)) return
  // Registration is independent of first paint. An unavailable or blocked
  // worker must never prevent normal network use of the viewer.
  ready = new Promise(resolve => {
    const register = async () => {
      try {
        const sw = navigator.serviceWorker
        const controlled = () => {
          if (sw.controller?.scriptURL !== new URL('./sw.js', document.baseURI).href) return
          resolve()
          const prime = () => primeCache(language)
          if (window.requestIdleCallback) window.requestIdleCallback(prime, {timeout:1200})
          else setTimeout(prime, 100)
        }
        await sw.register('./sw.js', {scope:'./', updateViaCache:'none'})
        service = sw
        sw.addEventListener('controllerchange', controlled)
        controlled()
      } catch {
        resolve()
      }
    }
    if (document.readyState === 'complete') register()
    else window.addEventListener('load', register, {once:true})
  })
}

// Optional rendezvous for speculative model downloads only. Never hold up
// a user-initiated vehicle switch, even if worker installation stalls.
export async function cacheReady() {
  if (!ready) return
  let timer
  await Promise.race([ready, new Promise(done => { timer = setTimeout(done, 2000) })])
  clearTimeout(timer)
}
