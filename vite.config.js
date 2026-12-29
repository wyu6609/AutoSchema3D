import {ids,modelName} from './src/cars/models.js'
import {defineConfig} from 'vite'
import react from '@vitejs/plugin-react'
import {createHash} from 'node:crypto'
import {cpSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {parseRoute, routeDirectories} from './src/routes.js'

// Serve the same entry at clean URLs in development. Let Vite handle its
// normal module transforms, HMR and query parameters.
function devRoutes() {
  return {
    name: 'autoschema3d-dev-routes',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use((req, _res, next) => {
        const path = req.url.split('?')[0]
        if (parseRoute(path)) req.url = '/index.html' + req.url.slice(path.length)
        next()
      })
    },
    transformIndexHtml() {
      return [{tag:'base', attrs:{href:'/'}, injectTo:'head-prepend'}]
    },
  }
}

// Write a small HTML entry per Pages directory. Every entry uses the same
// chunks, but starts fetching only the renderer and its selected vehicle.
export function routeDocument(template, directory, preload) {
  const base = '../'.repeat(directory.split('/').length - 1) || './'
  const route = parseRoute('/' + directory)
  const id = route?.id ?? 'rav4'
  if (route) {
    // Link previews request static HTML without running React.
    const vehicle = modelName(id)
    const names = {en:'English',cmn:'Mandarin',zh:'Cantonese',hi:'Hindi','bn-BD':'Bengali'}
    const mode = route.film ? 'Animation' : 'Exploded view'
    const title = [vehicle, mode, names[route.lang]].filter(Boolean).join(' · ') + ' | AutoSchema3D'
    template = template.replace('<title>AutoSchema3D</title>', '<title>' + title + '</title>')
  }
  const tags = ['<base href="' + base + '">', preload.viewer, preload[id]]
  return template.replace('<head>', '<head>\n  ' + tags.filter(Boolean).join('\n  '))
}

function offlineAssets() {
  return {
    name: 'autoschema3d-offline-assets',
    apply: 'build',
    writeBundle({dir}, bundle) {
      const preload = {}
      for (const chunk of Object.values(bundle)) {
        if (chunk.type === 'chunk' && ['viewer',...ids].includes(chunk.name)) {
          preload[chunk.name] = '<link rel="modulepreload" crossorigin href="./' + chunk.fileName + '">'
        }
      }
      const template = readFileSync(join(dir, 'index.html'), 'utf8')
      for (const directory of ['', ...routeDirectories]) {
        const folder = join(dir, directory)
        mkdirSync(folder, {recursive:true})
        writeFileSync(join(folder, 'index.html'), routeDocument(template, directory, preload))
      }

      // Publish the reviewed studies separately from the offline app shell.
      // Gallery downloads are opt-in and do not compete with vehicle loading.
      for(const id of ids){
        const input=join('docs','vehicles',id)
        if(!existsSync(input+'.html'))continue
        const out=join(dir,'docs','vehicles')
        mkdirSync(out,{recursive:true})
        cpSync(input+'.html',join(out,id+'.html'))
        if(existsSync(input))cpSync(input,join(out,id),{recursive:true})
      }

      // Include copied public files and route metadata so changes to model
      // assets, audio or the list of links also install a new worker.
      const worker = readFileSync(new URL('./tools/cache-worker.js', import.meta.url), 'utf8')
      const logos = readdirSync(join(dir, 'makes')).filter(name => name.endsWith('.svg')).map(name => 'makes/' + name)
      const shell = Object.keys(bundle).filter(path => /\.(html|js|css)$/.test(path))
        .concat(logos, 'fonts/dm-sans.woff2', 'mark.svg','favicon.ico','apple-touch-icon.png').sort()
      const files = ['thumbs','juniper','media'].flatMap(folder =>
        readdirSync(join(dir, folder), {withFileTypes:true})
          .filter(entry => entry.isFile() && entry.name !== 'index.html')
          .map(entry => folder + '/' + entry.name)).sort()
      const metadata = {shell, files, routes:routeDirectories, preload}
      const hash = createHash('sha256').update(worker).update(JSON.stringify(metadata))
      for (const path of [...shell, ...files]) hash.update(path).update(readFileSync(join(dir,path)))
      const version = hash.digest('hex').slice(0,20)
      const header = 'const build = ' + JSON.stringify({version, ...metadata}) + '\n'
      writeFileSync(join(dir,'sw.js'), header + worker)
    },
  }
}

export default defineConfig({ base: './', plugins: [react(),devRoutes(),offlineAssets()] })
