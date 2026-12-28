import {defineConfig} from 'vite'
import react from '@vitejs/plugin-react'
import {createHash} from 'node:crypto'
import {readFileSync, readdirSync, writeFileSync} from 'node:fs'
import {join} from 'node:path'

// Include copied public files as well as Vite's hashed chunks. An audio-only
// or geometry-only deployment must also trigger a new worker installation.
function offlineAssets() {
  return {
    name: 'autoschema3d-offline-assets',
    apply: 'build',
    // Start the default car and renderer alongside React, without
    // speculatively loading the optional second car or its export.
    transformIndexHtml: {
      order: 'post',
      handler(_, {bundle}) {
        return Object.values(bundle ?? {}).filter(chunk => chunk.type === 'chunk' &&
          ['viewer','rav4'].includes(chunk.name)).map(chunk => ({
          tag: 'link', attrs: {rel:'modulepreload', crossorigin:'', href:'./'+chunk.fileName},
        }))
      },
    },
    writeBundle({dir}, bundle) {
      const worker = readFileSync(new URL('./tools/cache-worker.js', import.meta.url), 'utf8')
      const shell = Object.keys(bundle).filter(path => /\.(html|js|css)$/.test(path))
        .concat('fonts/dm-sans.woff2', 'mark.svg').sort()
      const files = ['thumbs','juniper','media'].flatMap(folder =>
        readdirSync(join(dir, folder)).map(name => folder + '/' + name)).sort()
      const hash = createHash('sha256').update(worker)
      for (const path of [...shell, ...files]) hash.update(path).update(readFileSync(join(dir,path)))
      const version = hash.digest('hex').slice(0,20)
      const header = 'const build = ' + JSON.stringify({version, shell, files}) + '\n'
      writeFileSync(join(dir,'sw.js'), header + worker)
    },
  }
}

export default defineConfig({ base: './', plugins: [react(),offlineAssets()] })
