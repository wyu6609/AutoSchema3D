// The build prepends {version, shell, files}. All names are relative to the
// registration scope, including on a case-sensitive GitHub Pages project.
const scope = self.registration.scope
const prefix = 'autoschema3d-static:' + scope + ':'
const cacheName = prefix + build.version
const allowed = new Set([...build.shell, ...build.files])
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
    if (response.status !== 200 || response.redirected) throw Error('Asset unavailable: ' + file)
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
async function prime({lang, small, saveData}) {
  const batch = ++generation
  const cache = await caches.open(cacheName)
  // The viewer owns the Juniper preload. Recover early first-visit downloads
  // from HTTP cache only, without starting a second geometry transfer.
  const fresh = firstInstall
  if (firstInstall) {
    firstInstall = false
    for (const file of build.files.filter(name => name.startsWith('juniper/'))) {
      await collect(cache, file, 'only-if-cached').catch(() => {})
    }
  }
  const thumbs = build.files.filter(name => name.startsWith('thumbs/'))
  const tracks = ['rav4','juniper'].map(id => 'media/' + id + '-' + lang + '.mp3')
  const queue = small || saveData
    ? thumbs.filter(name => name.startsWith('thumbs/rav4-'))
    : [...tracks.filter(name => allowed.has(name)), ...thumbs]
  // One low-priority fetch at a time. Stop the old queue on language change.
  for (const file of queue) {
    if (batch !== generation) return
    await collect(cache, file, saveData ? 'only-if-cached' : fresh ? 'default' : 'no-cache').catch(() => {})
  }
}

self.addEventListener('message', event => {
  if (event.data?.type === 'prime') event.waitUntil(prime(event.data).catch(() => {}))
})

// Safari and Chromium request single byte ranges even for initial metadata.
// A cached full track can satisfy open-ended and suffix seeks while offline.
async function audioRange(response, range) {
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

async function navigate(request) {
  // Always look for a new deployment on navigation. Never overwrite the old
  // offline HTML with one whose matching chunks haven't installed yet.
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 3500)
  try {
    const response = await fetch(request, {cache:'no-cache', signal:controller.signal})
    if (response.ok) return response
    return await caches.match(scope + 'index.html', {cacheName}) || response
  } catch {
    return await caches.match(scope + 'index.html', {cacheName}) || Response.error()
  } finally {
    clearTimeout(timer)
  }
}

async function serve(event, file) {
  const {request} = event
  const cache = await caches.open(cacheName)
  const url = scope + file
  let response = await cache.match(url)
  if (file.startsWith('media/')) {
    if (!response) {
      if (request.headers.get('Save-Data') === 'on' || self.navigator.connection?.saveData)
        return fetch(request)
      await collect(cache, file)
      response = await cache.match(url)
    }
    if (!response) return fetch(request)
    return audioRange(response, request.headers.get('Range'))
  }
  if (response) return response
  // Stream live progress to the viewer while a separate branch persists.
  response = await fetch(request, {cache:'no-cache'})
  if (response.status === 200 && !response.redirected)
    event.waitUntil(cache.put(url, response.clone()).catch(() => {}))
  return response
}

self.addEventListener('fetch', event => {
  const {request} = event
  if (request.method !== 'GET' || !request.url.startsWith(scope)) return
  const file = request.url.slice(scope.length).split('?')[0]
  if (request.mode === 'navigate' && (file === '' || file === 'index.html')) {
    event.respondWith(navigate(request))
  } else if (allowed.has(file) && request.url === scope + file) {
    event.respondWith(serve(event,file).catch(() => fetch(request)))
  }
})
