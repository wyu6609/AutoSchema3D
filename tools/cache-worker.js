// The build prepends the release and route manifests. All names are relative to the
// registration scope, including on a case-sensitive GitHub Pages project.
const scope = self.registration.scope
const prefix = 'autoschema3d-static:' + scope + ':'
const cacheName = prefix + build.version
// The build applies the same media versions as the viewer. Use that exact
// URL for both foreground range requests and background prefetch.
const allowed = new Set([...build.shell, ...build.files])
const audioFiles = new Map(build.files.filter(file => file.startsWith('media/'))
  .map(file => [file.split('?')[0], file]))
const fills = new Map()
let firstInstall = false

// Coalesce a prefetch and a foreground seek for the same audio track.
// Never put a partial response into Cache Storage.
async function collect(cache, file, policy = 'no-cache') {
  if (fills.has(file)) return fills.get(file)
  const url = scope + file
  const task = (async () => {
    if (await cache.match(url)) return
    const response = await fetch(url, {cache:policy, mode:'same-origin', priority:'low'})
    if (response.status !== 200 || response.redirected || response.headers.has('Content-Range'))
      throw Error('Asset unavailable: ' + file)
    await cache.put(url, response)
  })()
  fills.set(file, task)
  try { await task } finally { fills.delete(file) }
}

self.addEventListener('install', event => event.waitUntil((async () => {
  firstInstall = !self.registration.active
  // Keep the previous worker usable until this release can start offline.
  const cache = await caches.open(cacheName)
  await Promise.all(build.shell.map(file =>
    collect(cache, file, file.startsWith('assets/') ? 'force-cache' : firstInstall ? 'default' : 'no-cache')))
  await self.skipWaiting()
})()))

self.addEventListener('activate', event => event.waitUntil((async () => {
  await self.clients.claim()
  const names = await caches.keys()
  await Promise.all(names.filter(name => name.startsWith(prefix) && name !== cacheName)
    .map(name => caches.delete(name)))
})()))

let generation = 0
async function prime({lang, small, saveData, id}) {
  if (!id || !build.routes.includes(id + '/')) return
  const batch = ++generation
  const cache = await caches.open(cacheName)
  // Recover the current vehicle's modules on a direct first visit, before
  // this worker had control. Never prime other vehicles from the showroom.
  for (const file of new Set([...build.setup.viewer, ...build.setup[id]])) {
    if (batch !== generation) return
    // Meshes use stable URLs across releases. On constrained connections
    // recover only the response already requested by the active viewer.
    const mesh=file.endsWith('/body.bin')
    const policy=saveData || (small&&mesh) ? 'only-if-cached'
      : mesh&&!firstInstall ? 'no-cache' : 'force-cache'
    await collect(cache, file, policy).catch(() => {})
  }
  // Only warm compressed files on capable devices. Creating a second
  // scene and its GPU resources is deferred until a vehicle is selected.
  const fresh = firstInstall
  firstInstall = false
  const geometry = build.files.filter(name => name.startsWith(id+'/') && /\.(dat|json|glb|bin|png)$/.test(name))
  const thumbs = build.files.filter(name => name.startsWith('thumbs/'))
  const track = audioFiles.get('media/' + id + '-' + lang + '.mp3')
  const queue = small || saveData
    ? thumbs.filter(name => name.startsWith('thumbs/'+id+'-'))
    : [...(track ? [track] : []), ...geometry, ...thumbs.filter(name=>name.startsWith('thumbs/'+id+'-'))]
  // One low-priority fetch at a time. Stop the old queue on language change.
  for (const file of queue) {
    if (batch !== generation) return
    await collect(cache, file, saveData ? 'only-if-cached' : fresh ? 'default' : 'no-cache').catch(() => {})
  }
}

async function rememberShowroom(files) {
  const cache = await caches.open(cacheName)
  for (const file of new Set(files)) {
    if (allowed.has(file) && file.startsWith('showroom/'))
      await collect(cache, file, 'only-if-cached').catch(() => {})
  }
}

self.addEventListener('message', event => {
  if (event.data?.type === 'prime') event.waitUntil(prime(event.data).catch(() => {}))
  if (event.data?.type === 'showroom' && Array.isArray(event.data.files))
    event.waitUntil(rememberShowroom(event.data.files).catch(() => {}))
})

// Safari and Chromium request single byte ranges even for initial metadata.
// A cached full track or hero video supports open-ended and suffix seeks.
async function mediaRange(response, range) {
  const match = /^bytes=(\d*)-(\d*)$/i.exec(range)
  if (!match || (!match[1] && !match[2])) return response
  const body = await response.blob()
  const length = body.size
  const start = match[1] ? Number(match[1]) : Math.max(0, length - Number(match[2]))
  const end = match[1] && match[2] ? Math.min(Number(match[2]), length-1) : length-1
  if (start > end || start >= length) {
    return new Response(null,{status:416, headers:{'Content-Range':'bytes */' + length}})
  }
  const headers = new Headers(response.headers)
  headers.delete('Content-Encoding')
  headers.set('Content-Length', String(end - start + 1))
  headers.set('Accept-Ranges','bytes')
  headers.set('Content-Range','bytes ' + start + '-' + end + '/' + length)
  return new Response(body.slice(start,end+1), {status:206, headers})
}

// Browsers often ask for bytes=0- and receive the entire file as a 206.
// Cache Storage requires a 200. Verify the cloned body in the background
// so a truncated stream cannot become the source of later offline seeks.
async function cacheMediaRange(cache, file, live) {
  if (fills.has(file)) return
  const span = /^bytes 0-(\d+)\/(\d+)$/i.exec(live.headers.get('Content-Range'))
  const length = Number(span?.[2])
  if (!span || !Number.isSafeInteger(length) || Number(span[1]) !== length-1 || live.redirected)
    return file.startsWith('media/') ? collect(cache, file, 'default') : undefined
  const task = (async () => {
    const body = await live.clone().blob()
    if (body.size !== length) return
    const headers = new Headers(live.headers)
    headers.delete('Content-Range')
    headers.delete('Content-Encoding')
    headers.set('Content-Length', String(length))
    await cache.put(scope+file, new Response(body, {status:200,headers}))
  })()
  fills.set(file, task)
  try { await task } finally { fills.delete(file) }
}

// One cached entry supports all vehicle links. Rebase the project root
// and insert only the hints for the vehicle that was actually requested.
// Absolute scope also handles a missing final slash while offline.
async function cachedPage(directory) {
  const entry = await caches.match(scope + 'index.html', {cacheName})
  if (!entry || !directory) return entry
  const parts = directory.split('/')
  const id = build.routes.includes(parts[0] + '/') ? parts[0] : parts[1]
  const hints = [build.preload.main, build.preload.viewer, build.preload[id]].filter(Boolean)
  const html = (await entry.text()).replace('<base href="./">', '<base href="' + scope + '">' + hints.join(''))
  return new Response(html, {headers:{'Content-Type':'text/html; charset=utf-8'}})
}

async function navigate(request, directory) {
  // Always look for a new deployment on navigation. Never overwrite the old
  // offline HTML with one whose matching chunks haven't installed yet.
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 900)
  try {
    const response = await fetch(request, {cache:'no-cache', signal:controller.signal})
    if (response.ok) return response
    return await cachedPage(directory) || response
  } catch {
    return await cachedPage(directory) || Response.error()
  } finally {
    clearTimeout(timer)
  }
}

async function serve(event, file) {
  const {request} = event
  const cache = await caches.open(cacheName)
  const url = scope + file
  let response = await cache.match(url)
  if (file.startsWith('media/') || /^showroom\/hero\/.*\.(webm|mp4)$/i.test(file)) {
    if (!response) {
      if (request.headers.get('Save-Data') === 'on' || self.navigator.connection?.saveData)
        return fetch(request)
      // Playback must not queue behind a whole-file background download.
      // Stream ranges immediately. A partial response is never persisted.
      const live = await fetch(request)
      if (live.status === 206) {
        event.waitUntil(cacheMediaRange(cache, file, live).catch(() => {}))
        return live
      }
      if (live.status !== 200 || live.redirected || live.headers.has('Content-Range')) return live
      event.waitUntil(cache.put(url, live.clone()).catch(() => {}))
      if (!request.headers.has('Range')) return live
      response = live
    }
    if (!response) return fetch(request)
    return mediaRange(response, request.headers.get('Range'))
  }
  if (response) return response
  // Join an in-flight background transfer if selection happens mid-download.
  if (fills.has(file)) {
    await fills.get(file).catch(() => {})
    const filled = await cache.match(url)
    if (filled) return filled
  }
  // Stream live progress to the viewer while a separate branch persists.
  response = await fetch(request, {cache:'no-cache'})
  if (response.status === 200 && !response.redirected)
    event.waitUntil(cache.put(url, response.clone()).catch(() => {}))
  return response
}

self.addEventListener('fetch', event => {
  const {request} = event
  if (request.method !== 'GET' || !request.url.startsWith(scope)) return
  const file = request.url.slice(scope.length)
  if (request.mode === 'navigate') {
    const path = file.split('?')[0].replace(/(^|\/)index\.html$/, '$1')
    const directory = path && !path.endsWith('/') ? path + '/' : path
    if (!directory || build.routes.includes(directory)) event.respondWith(navigate(request, directory))
  } else if (allowed.has(file)) {
    event.respondWith(serve(event,file).catch(() => fetch(request)))
  }
})
