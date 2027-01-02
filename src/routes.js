import {ids as cars,models} from './cars/models.js'
export function vehicleDirectory(id) {
  if (!cars.includes(id)) throw new RangeError('Unknown vehicle')
  const make = models[id]?.make ?? ({rav4:'Toyota',juniper:'Tesla'})[id]
  return make.toLowerCase().replace(/[^a-z0-9]+/g,'-') + '/' + id
}
const languages = ['en', 'cmn', 'zh', 'hi', 'bn-BD']

// Return a project-relative directory. The current document may itself be
// several levels down, so callers resolve these paths against document.baseURI.
export function routePath(id, film, lang = null) {
  if (!cars.includes(id)) throw new RangeError('Unknown vehicle')
  const directory = vehicleDirectory(id)
  if (!film) return directory + '/exploded/'
  if (lang === null) return directory + '/animation/'
  if (!languages.includes(lang)) throw new RangeError('Unknown narration language')
  return directory + '/animation/' + lang + '/'
}

export function knollPath(id) {
  if (!cars.includes(id)) throw new RangeError('Unknown vehicle')
  return vehicleDirectory(id) + '/knolling/'
}

export function engineLink(id,film,params) {
  return !!models[id]?.part && !film && new URLSearchParams(params).get('part')===models[id].part
}

export const routeDirectories = cars.flatMap(id => [
  ...['', 'exploded/', 'knolling/', 'animation/', ...languages.map(lang=>'animation/'+lang+'/')].flatMap(suffix=>[id+'/'+suffix,vehicleDirectory(id)+'/'+suffix]),
])

export function parseRoute(pathname, basePath = '/') {
  if (typeof pathname !== 'string' || typeof basePath !== 'string') return null
  const root = basePath.endsWith('/') ? basePath : basePath + '/'
  if (!pathname.startsWith(root)) return null
  const relative = pathname.slice(root.length).replace(/\/index\.html$/, '/')
  const directory = relative.endsWith('/') ? relative : relative + '/'
  if (!routeDirectories.includes(directory)) return null
  const parts = directory.split('/')
  if (!cars.includes(parts[0])) parts.shift()
  const [id, mode, lang] = parts
  if (mode === 'knolling') return {id, film:false, knoll:true, lang:null}
  return {id, film:mode === 'animation', lang:lang || null}
}
