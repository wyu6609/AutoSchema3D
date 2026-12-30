// Run after changing showroom artwork. Uses the same local Chromium as showroom-previews.mjs.
import {createRequire} from 'node:module'
import {readFile,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {slides} from '../src/showroom.js'

const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH||'playwright')
const ids=slides.map(s=>s.id).sort()
const columns=10,rows=Math.ceil(ids.length*2/columns)
const root='public/showroom/'
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH,headless:true})
try{
  const page=await browser.newPage()
  const files=ids.flatMap(id=>['hero/'+id+'-small.webp','strip/'+id+'.webp'])
  const images=await Promise.all(files.map(file=>readFile(root+file,'base64')))
  const data=await page.evaluate(async({images,columns,rows})=>{
    const canvas=document.createElement('canvas')
    const w=72,h=36
    canvas.width=w*columns
    canvas.height=h*rows
    const ctx=canvas.getContext('2d')
    ctx.imageSmoothingQuality='high'
    for(const [i,src] of images.entries()){
      const img=new Image()
      img.src='data:image/webp;base64,'+src
      await img.decode()
      const scale=Math.min(w/img.width,h/img.height)
      const width=img.width*scale,height=img.height*scale
      ctx.drawImage(img,i%columns*w+(w-width)/2,Math.floor(i/columns)*h+(h-height)/2,width,height)
    }
    // Quantize the shadow alpha. WebP stores alpha losslessly, so tiny noise
    // in the transparent backgrounds otherwise costs more than the cars.
    const pixels=ctx.getImageData(0,0,canvas.width,canvas.height)
    for(let i=3;i<pixels.data.length;i+=4)pixels.data[i]=Math.round(pixels.data[i]/17)*17
    ctx.putImageData(pixels,0,0)
    return canvas.toDataURL('image/webp',.42).split(',')[1]
  },{images,columns,rows})
  const bytes=Buffer.from(data,'base64')
  const hash=createHash('sha256').update(bytes).digest('hex').slice(0,12)
  const file='hero/atlas-'+hash+'.webp'
  await writeFile(root+file,bytes)
  await writeFile('src/showroomAtlas.json',JSON.stringify({file,columns,rows,ids})+'\n')
  console.log(file,bytes.length,'bytes for',ids.length,'vehicles')
}finally{await browser.close()}
