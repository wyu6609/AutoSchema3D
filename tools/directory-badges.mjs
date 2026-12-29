// Produce compact outlines for the raised grille emblems from the menu SVGs.
// Run with the same environment as tools/showroom-cards.mjs.
import {createRequire} from 'node:module'
import {readFile,writeFile} from 'node:fs/promises'
import {createServer} from 'vite'
import {vehicles} from '../src/directory/vehicles.js'
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH||'playwright')
const server=await createServer({configFile:false,cacheDir:'node_modules/.vite-badges',
  server:{port:0,host:'127.0.0.1',watch:null,hmr:false}})
let browser
try{
  await server.listen()
  browser=await chromium.launch({executablePath:process.env.CHROME_PATH,headless:true})
  const page=await browser.newPage()
  await page.route('**/badges.html',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><body></body>'}))
  await page.goto(server.resolvedUrls.local[0]+'badges.html')
  const shapes={}
  for(const make of new Set(Object.values(vehicles).map(v=>v.make))){
    const svg=await readFile('public/makes/'+make.toLowerCase()+'.svg','utf8')
    shapes[make]=await page.evaluate(async xml=>{
      const {SVGLoader}=await import('/node_modules/three/examples/jsm/loaders/SVGLoader.js')
      const loader=new SVGLoader()
      const points=p=>p.getPoints(3).map(({x,y})=>[Math.round((x-12)*100),Math.round((12-y)*100)])
        .filter(([x,y],i,a)=>!i||a[i-1][0]!==x||a[i-1][1]!==y)
      return loader.parse(xml).paths.flatMap(p=>SVGLoader.createShapes(p))
        .map(s=>[points(s),...s.holes.map(points)])
    },svg)
    if(!shapes[make].length)throw Error(make)
    console.log(make,shapes[make].length)
  }
  await writeFile('src/directory/emblems.json',JSON.stringify(shapes)+'\n')
}finally{
  await browser?.close()
  await server.close()
}
