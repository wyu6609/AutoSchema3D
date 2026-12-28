// The normal builders accept undefined for either missing stage. Never let
// a blocked worker or an unavailable cache prevent the model from opening.
export function prepareRav4(onProgress, {tier, recommended, motionOnly = false, signal} = {}) {
  const {deviceMemory: memory, hardwareConcurrency: cpus} = globalThis.navigator ?? {}
  const light = tier === 'Low' || recommended === 'Low' || memory <= 4 ||
    (cpus <= 4 && !/iPhone/.test(navigator.userAgent))
  const result = {mechanics: undefined, motion: undefined}
  return new Promise(resolve => {
    let worker, timer, complete = false
    function report(fraction, info) {
      try { onProgress?.(fraction, info) } catch { /* Progress is optional. */ }
    }
    const cancel = () => finish(true)
    function finish(failed) {
      if (complete) return
      complete = true
      clearTimeout(timer)
      signal?.removeEventListener('abort', cancel)
      if (failed) {
        worker?.terminate()
        report(1, {kind:'fallback', bytes:0, source:'local'})
      }
      resolve(result)
    }
    function watch() {
      clearTimeout(timer)
      timer = setTimeout(() => finish(true), 12000)
    }
    if (signal?.aborted || typeof Worker === 'undefined') return finish(true)
    try {
      worker = new Worker(new URL('./prepareRav4.worker.js', import.meta.url), { type:'module' })
      worker.onerror = event => {
        event.preventDefault()
        finish(true)
      }
      worker.onmessageerror = () => finish(true)
      worker.onmessage = ({data}) => {
        if (complete) return
        const {kind, value, source, bytes} = data
        if (kind !== 'mechanics' && kind !== 'motion') return finish(true)
        result[kind] = value
        const done = light || kind === 'motion'
        report(done ? 1 : .55, {kind, source, bytes})
        // The worker closes itself after pending IDB writes have settled.
        if (done) finish(false)
        else watch()
      }
      watch()
      signal?.addEventListener('abort', cancel, {once:true})
      worker.postMessage({light, motionOnly, cache: !motionOnly && !(memory <= 2)})
    } catch {
      finish(true)
    }
  })
}
