import * as T from 'three'
import {savingsDuration} from './teslaSequence.js'

// Illustrative 12,000-mile US year. EIA 2025 national averages:
// eia.gov/TodayinEnergy/detail.php?id=66964 and Electric Power Annual table 2.7.
// EPA wall kWh/100 mi already include charging losses. The 2022 Plaid 20"
// is a proxy for the 2021 vehicle. Gas benchmarks are examples, not fleet MPG.
// See fueleconomy.gov/feg/noframes/{id}.shtml for each paired vehicle.
const pairs={
  model3:[26,30],     // 47908, 46528 Legacy AWD
  juniper:[27,25],    // 2026 Model Y Long Range AWD, 49508 Sorento AWD
  models:[33,25],     // 44069, illustrative 25 mpg sedan
  modelx:[34,20],     // 45021, 43206 Traverse AWD
  cybertruck:[43,20], // 50039, 50098 F-150 4WD
}
export function annualSavings(id){
  const [kWh,mpg]=pairs[id]
  const gas=Math.round(12000/mpg*3.10)
  const home=Math.round(12000/100*kWh*.1723)
  return {kWh,mpg,gas,home,saved:gas-home}
}

const labels={
  en:['Estimated annual energy savings','Gasoline','Home charging','12,000 mi · 2025 US prices','No engine oil changes','Braking recovers energy','No tailpipe emissions','Energy costs only. Local rates vary.'],
  cmn:['预计每年节省的能源费用','汽油','家用充电','12,000 英里 · 2025 年美国均价','无需更换发动机机油','制动时回收能量','零尾气排放','仅比较能源费用。各地价格不同。'],
  zh:['預計每年節省的能源費用','汽油','家用充電','12,000 英里 · 2025 年美國均價','毋須更換引擎機油','煞車時回收能量','零廢氣排放','僅比較能源費用。各地價格不同。'],
  hi:['सालाना ऊर्जा खर्च में अनुमानित बचत','पेट्रोल','घर पर चार्जिंग','12,000 मील · 2025 की अमेरिकी दरें','इंजन ऑयल बदलना नहीं पड़ता','ब्रेक लगाने पर ऊर्जा वापस मिलती है','साइलेंसर से उत्सर्जन नहीं','केवल ऊर्जा खर्च। स्थानीय दरें अलग हो सकती हैं।'],
  'bn-BD':['বার্ষিক জ্বালানি খরচে সম্ভাব্য সাশ্রয়','পেট্রোল','বাড়িতে চার্জ','১২,০০০ মাইল · ২০২৫ সালের মার্কিন দর','ইঞ্জিন অয়েল বদলাতে হয় না','ব্রেক করলে শক্তি ফেরত পাওয়া যায়','টেলপাইপ থেকে নির্গমন নেই','শুধু জ্বালানি খরচ। স্থানীয় দর ভিন্ন হতে পারে।']
}
const money=n=>'$'+n.toLocaleString('en-US')
const {smoothstep}=T.MathUtils

// Reserve a separate area for the car. Tall displays stack it over the figures.
export function savingsFrame(w,h){
  const side=w/h>=1.34
  const span=side?Math.min(w*.385,h*1.22):Math.min(.85*w,.71*h)
  const height=span*.75
  const left=side?w*.061:(w-span)/2
  const bottom=side?(h-height)/2:Math.max(4,(h-height)*.063)
  const x=side?left+span+w*.015:0
  const y=side?0:height+bottom
  return {left,bottom,span,height,x,y,width:w-x-(side?w*.02:0),h:h-y}
}

// The cabin dissolves to this same full-width shot before the comparison
// slides in. Recompute it from film time so a seek needs no previous frame.
export function drawSavingsCar({id,renderer,scene,car,camera,shadow,state},time){
  const {orbit,transparency}=state
  const turn=state.reducedMotion?.matches ? .42 : smoothstep(time,0,savingsDuration)
  const yaw=id==='juniper'?147+34*turn:33+28*turn
  const pitch=id==='juniper'?12+turn:13
  const xray=transparency>0
  car.draw({mode:'all',amount:0,xray,transparency},
    {yaw:yaw+orbit.yaw,pitch:pitch+orbit.pitch,zoom:orbit.zoom})
  shadow.visible=!xray
  shadow.material.opacity=1
  renderer.render(scene,camera)
}

// Draw the information directly into the film so sharing, offline playback
// and exports use the same localised, seekable composition as the viewer.
export function createSavingsScene(){
  const canvas=document.createElement('canvas')
  canvas.width=960
  canvas.height=720
  const ctx=canvas.getContext('2d')
  ctx.scale(2.5,2.5)
  const texture=new T.CanvasTexture(canvas)
  texture.colorSpace=T.SRGBColorSpace
  texture.generateMipmaps=false
  texture.minFilter=T.LinearFilter
  const page=new T.Scene()
  const lens=new T.OrthographicCamera(-1,1,1,-1,0,2)
  lens.position.z=1
  const card=new T.Mesh(new T.PlaneGeometry(2,2),new T.MeshBasicMaterial({
    map:texture,toneMapped:false,transparent:true,depthTest:false,depthWrite:false
  }))
  page.add(card)
  const ink='#171c25',green='#007659',muted='#495666'
  let last
  function line(text,x,y,size,weight,color=ink,right=false,width=380){
    ctx.font=weight+' '+size+'px DM, system-ui, sans-serif'
    ctx.fillStyle=color
    ctx.textAlign=right?'right':'left'
    ctx.fillText(text,x,y,width)
  }
  function rect(x,y,w,h,r,fill){
    ctx.beginPath()
    ctx.roundRect(x,y,w,h,r)
    ctx.fillStyle=fill
    ctx.fill()
  }
  function paint(id,lang,t){
    const progress=smoothstep(t,.6,1.9)
    const swap=smoothstep(t,7.22,7.78)
    const beat=smoothstep(t,7.45,12.9)
    const key=[id,lang,progress,swap,beat].join(':')
    if(key===last)return
    last=key
    const [title,fuel,charging,prices,...benefits]=labels[lang]??labels.en
    const {gas,home,saved,kWh,mpg}=annualSavings(id)
    ctx.clearRect(0,0,384,288)
    line(title,2,23,21,650)
    line(money(saved),0,89,67,750,green)
    if(swap<1){
      ctx.globalAlpha=1-swap
      for(const [i,label,amount,color] of [[0,fuel+'  ·  '+mpg+' mpg',gas,'#59636f'],[1,charging+'  ·  '+kWh+' kWh/100 mi',home,green]]){
        const y=125+54*i
        line(label,2,y,17,600,ink,false,285)
        line(money(amount),380,y,20,750,ink,true,88)
        rect(2,y+10,378,9,5,'#dce2e8')
        rect(2,y+10,378*amount/gas*(.04+.96*progress),9,5,color)
      }
      ctx.globalAlpha=1
    }
    if(swap>0){
      for(let i=0;i<3;i++){
        const y=121+i*36
        ctx.globalAlpha=swap*(.45+.55*smoothstep(beat,.32*i,.32*i+.20))
        rect(2,y-18,23,23,12,'#d2f2e8')
        ctx.strokeStyle=green
        ctx.lineWidth=2.3
        ctx.beginPath()
        ctx.moveTo(8,y-7)
        ctx.lineTo(12,y-3)
        ctx.lineTo(19,y-11)
        ctx.stroke()
        line(benefits[i],35,y,19,600,ink,false,345)
      }
      ctx.globalAlpha=1
    }
    line(prices+'  ·  $3.10/gal  ·  17.23¢/kWh',2,240,15,550,muted)
    line(benefits[3],2,265,15,500,muted)
    texture.needsUpdate=true
  }
  function draw({id,renderer,scene,car,camera,shadow,state,time,w,h}){
    const {markers}=state
    if(markers)for(const tag of markers.children)tag.hidden=true
    const layout=savingsFrame(w,h)
    const still=state.reducedMotion?.matches
    const settle=still?1:T.MathUtils.smootherstep(time,0,1.2)
    const width=T.MathUtils.lerp(w,layout.width,settle)
    const height=T.MathUtils.lerp(h,layout.h,settle)
    const restore=renderer.autoClear
    try{
      camera.aspect=width/height
      renderer.setViewport(layout.x*settle,layout.y*settle,width,height)
      drawSavingsCar({id,renderer,scene,car,camera,shadow,state},time)
      card.material.opacity=still?1:smoothstep(time,.81,1.35)
      if(!card.material.opacity)return
      paint(id,state.lang,still?(time<7.5?4:14):time)
      renderer.autoClear=false
      renderer.setViewport(layout.left,layout.bottom,layout.span,layout.height)
      renderer.render(page,lens)
    }finally{
      renderer.autoClear=restore
      renderer.setViewport(0,0,w,h)
      camera.aspect=w/h
    }
  }
  draw.dispose=()=>{
    texture.dispose()
    card.geometry.dispose()
    card.material.dispose()
  }
  return draw
}
