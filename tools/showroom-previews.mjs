// Regenerate the lightweight placeholders for the large showroom cutaway.
// PLAYWRIGHT_PATH and CHROME_PATH can point to existing local installations.
import {createRequire} from 'node:module'
import {readFile,writeFile,readdir} from 'node:fs/promises'
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH||'playwright')
const dir='public/showroom/hero/'
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH,headless:true})
try{
  const page=await browser.newPage()
  const files=process.argv.slice(2)
  const ids=files.length?files:(await readdir(dir)).filter(n=>/^[a-z0-9]+\.webp$/.test(n)).map(n=>n.slice(0,-5))
  for(const id of ids){
    const src=(await readFile(dir+id+'.webp')).toString('base64')
    const data=await page.evaluate(async src=>{
      const img=new Image()
      img.src='data:image/webp;base64,'+src
      await img.decode()
      const canvas=document.createElement('canvas')
      canvas.width=192
      canvas.height=96
      const ctx=canvas.getContext('2d')
      ctx.imageSmoothingQuality='high'
      const scale=Math.min(192/img.width,96/img.height),w=img.width*scale,h=img.height*scale
      ctx.drawImage(img,(192-w)/2,(96-h)/2,w,h)
      return canvas.toDataURL('image/webp',.77).split(',')[1]
    },src)
    await writeFile(dir+id+'-small.webp',Buffer.from(data,'base64'))
  }
  console.log('Generated '+ids.length+' showroom previews.')
}finally{await browser.close()}
