import {CanvasTexture,Float32BufferAttribute,SRGBColorSpace} from 'three'

// Static parked illustrations. The UVs follow the instrument faces already
// present in the supplied panels. No extra planes, text meshes or render loop.
const accent={g700:'#9acaff',chiron:'#56acff',divo:'#28eafa',durango:'#ff4332',ioniq5n:'#48d7ff',velostern:'#7ac9ff',
  sto:'#ff962e',gt63:'#4fb9ff',wrx:'#ff4e48',grgt:'#f94242',gt86:'#ff862f',santafe:'#86d6ff'}
const ink='#f3f9ff',dark='#07101c'
const aspect={
  screen:{wrx:.73,sto:.63,divo:.19,gt86:2.1,santafe:2.4},
  cluster:{g700:5.04,gt63:6,ioniq5n:5.25,wrx:.6,velostern:.55,durango:2.8,divo:3.85,chiron:3.86,santafe:2.2},
  dial:{divo:1,chiron:1.06,gt86:2.45},
}
function line(c,color,weight,...points){
  c.beginPath()
  c.moveTo(points[0],points[1])
  for(let i=2;i<points.length;i+=2)c.lineTo(points[i],points[i+1])
  c.strokeStyle=color
  c.lineWidth=weight
  c.stroke()
}

function gauge(c,x,y,r,tint,display=false){
  c.save()
  c.translate(x,y)
  c.scale(r/50,r/50)
  for(const [color,offset,width] of [[tint,0,3],[ink,4,1.6]]){
    c.beginPath()
    c.arc(0,0,47-offset,.75*Math.PI,2.25*Math.PI)
    c.strokeStyle=color
    c.lineWidth=width
    c.stroke()
  }
  for(let i=0;i<=40;i++){
    const angle=(.75+1.5*i/40)*Math.PI
    const dx=Math.cos(angle),dy=Math.sin(angle),len=i%5?38:32
    line(c,i>32?tint:ink,i%5?1:2,dx*42,dy*42,dx*len,dy*len)
  }
  if(display){
    c.font='bold 39px Arial, sans-serif'
    c.textAlign='center'
    c.fillStyle=ink
    c.fillText('0',0,12)
  }
  c.restore()
}

function indicators(c,x,y,w,tint){
  for(let i=0;i<7;i++){
    c.fillStyle=i<4?tint:'#384d60'
    c.fillRect(x+i*w/7,y,w/9,5)
  }
}

// Draw onto a normalized region so the same figures fit the sloped console,
// the wide infotainment panels and the smaller secondary climate controls.
function centerPanel(c,x,y,w,h,tint,climate=false){
  c.save()
  c.translate(x,y)
  c.scale(w/150,h/100)
  c.fillStyle='#122134'
  c.fillRect(5,6,140,88)
  line(c,tint,2,6,20,144,20)
  if(climate){
    gauge(c,38,55,25,'#3facff')
    gauge(c,112,55,25,'#ff5148')
    indicators(c,52,83,46,ink)
  }else{
    c.fillStyle='#324960'
    c.fillRect(12,29,34,34)
    for(let i=0;i<6;i++){
      const dy=[9,6,12,8,4,7][i]
      line(c,ink,2,19+4*i,46-dy,19+4*i,46+dy)
    }
    // Parked audio source with seek controls and a row of app icons.
    c.fillStyle=ink
    c.font='bold 11px Arial, sans-serif'
    c.fillText('AUDIO',55,39)
    for(const [start,dir] of [[72,-1],[94,1],[116,1]]){
      c.beginPath()
      c.moveTo(start-5*dir,47)
      c.lineTo(start+5*dir,53)
      c.lineTo(start-5*dir,59)
      c.fill()
      if(start!==94)c.fillRect(start+5*dir,47,2*dir,12)
    }
    for(let i=0;i<6;i++){
      c.fillStyle=i===1?tint:'#75899e'
      c.fillRect(14+22*i,73,12,10)
    }
  }
  c.restore()
}

// Portrait centre stack with a status strip, launcher and climate controls.
function wrxPanel(c,w,tint){
  c.fillStyle='#192a40'
  c.fillRect(0,0,w,16)
  c.fillRect(0,76,w,24)
  c.fillStyle=ink
  c.font='bold 5px Arial, sans-serif'
  c.textAlign='center'
  c.fillText('12:00',w/2,10)
  indicators(c,4,5,13,ink)
  line(c,'#5dbffa',.8,0,16,w,16)
  const apps=[
    ['#bf433d','M3 6H13V12H3Z M3 6L12 3 M6 9H7 M10 8V10'],
    ['#286ac2','M5 4L12 8L5 12Z'],
    ['#289d82','M3 4L6 3L7 6L5 7L9 11L10 9L13 10L12 13Q4 12 3 4Z'],
    ['#306d9a','M3 4H13V12H3Z M8 6V10 M6 8H10'],
    ['#566479','M3 5H13 M3 8H13 M3 11H13 M6 3V7 M10 6V10 M6 9V13'],
    ['#27769b','M3 11V8L5 5H11L13 8V11Z M3 8H13 M5 11V13 M11 11V13'],
    ['#4666ab','M8 4V5 M6 7H8V12 M6 12H10'],
    ['#365786','M4 12V6L8 3L12 6V12Z M7 12V9H9V12'],
  ]
  for(const [i,[color,path]] of apps.entries()){
    c.save()
    c.translate(7+21*(i%3),20+18*Math.floor(i/3))
    c.beginPath()
    c.roundRect(0,0,16,16,3)
    c.fillStyle=color
    c.fill()
    c.strokeStyle=ink
    c.lineWidth=1.2
    c.stroke(new Path2D(path))
    c.restore()
  }
  line(c,'#40a9ff',1.8,3,78,23,78)
  line(c,tint,1.8,w-23,78,w-3,78)
  c.font='bold 8px Arial, sans-serif'
  for(const x of [13,w-13])c.fillText('70°',x,91)
  indicators(c,w/2-10,86,20,'#7cd8ff')
}

function paint(c,id,kind,width){
  const tint=accent[id]
  c.fillStyle=dark
  c.fillRect(0,0,width,100)
  if(kind==='dial'){
    // Face centres and diameters are fractions of the original dial bank.
    const dials=id==='gt86'?[[.16,60,38],[.50,46,44],[.84,60,38]]
      :id==='divo'||id==='chiron'?[[.5,48,44]]:[[.174,50,46],[.826,50,46]]
    for(const [u,y,r] of dials)gauge(c,u*width,y,r,tint)
  }else if(kind==='screen'){
    if(id==='wrx'){
      wrxPanel(c,width,tint)
    }else if(id==='divo'){
      for(const y of [7,35,63,93])gauge(c,width*.55,y,6,tint)
    }else if(id==='sto'){
      gauge(c,width/2,26,22,tint,true)
      centerPanel(c,0,48,width,52,tint,true)
    }else centerPanel(c,0,0,width,100,tint)
  }else if(id==='santafe'){
    gauge(c,width*.25,50,41,tint,true)
    gauge(c,width*.75,50,41,tint)
    indicators(c,width*.41,85,width*.18,tint)
  }else if(id==='gt63'||id==='g700'||id==='ioniq5n'){
    // Both front displays share the same material and span. On the AMG
    // the rear climate panel also occupies this mesh, using the gap below.
    const w=width*.44
    gauge(c,w*.27,50,40,tint,true)
    gauge(c,w*.73,50,40,tint)
    indicators(c,w*.38,84,w*.24,tint)
    centerPanel(c,width-w,0,w,100,tint)
    if(id==='gt63')centerPanel(c,w,32,width-2*w,36,tint,true)
  }else if(id==='sto'||id==='grgt'){
    gauge(c,width*.5,50,44,tint,true)
    for(const u of [.06,.7]){
      line(c,ink,3,width*u,42,width*(u+.19),42)
      indicators(c,width*u,55,width*.23,tint)
    }
  }else if(id==='chiron'){
    for(const u of [.155,.845])gauge(c,width*u,50,43,tint)
  }else if(id==='durango'||id==='divo'){
    for(const u of [.124,.876])gauge(c,width*u,50,width*.113,tint)
  }else{
    indicators(c,width*.18,42,width*.64,tint)
    indicators(c,width*.18,55,width*.64,ink)
  }
}

export function instrumentFinish(mesh,id,kind){
  if(!Object.hasOwn(aspect,kind))return
  const {geometry:g,material:m}=mesh
  const p=g.attributes.position
  const uv=new Float32BufferAttribute(new Float32Array(p.count*2),2)
  const rear=i=>id==='gt63'&&kind==='cluster'&&p.getX(i)>0
  // +X points back toward the occupants. Screen-right runs toward -Z.
  // Reserve the centre gap between the AMG panels for its rear console.
  for(const back of [false,true]){
    const indices=[]
    let top=-Infinity,bottom=Infinity,left=Infinity,right=-Infinity
    for(let i=0;i<p.count;i++)if(rear(i)===back){
      indices.push(i)
      left=Math.min(left,-p.getZ(i));right=Math.max(right,-p.getZ(i))
      bottom=Math.min(bottom,p.getY(i));top=Math.max(top,p.getY(i))
    }
    if(!indices.length)continue
    for(const i of indices){
      const u=(-p.getZ(i)-left)/(right-left||1),v=(p.getY(i)-bottom)/(top-bottom||1)
      if(back)uv.setXY(i,.44+.12*u,.32+.36*v)
      else uv.setXY(i,u,v)
    }
  }
  g.setAttribute('uv',uv)
  if(typeof document==='undefined'||m.map)return
  const canvas=document.createElement('canvas')
  const ratio=aspect[kind][id]??(kind==='screen'?1.8:2.9)
  canvas.height=128
  canvas.width=Math.round(canvas.height*ratio)
  const c=canvas.getContext('2d')
  if(!c)return
  c.scale(canvas.width/(100*ratio),canvas.height/100)
  paint(c,id,kind,ratio*100)
  const texture=new CanvasTexture(canvas)
  texture.colorSpace=SRGBColorSpace
  texture.anisotropy=4
  m.color.setHex(0x717880)
  m.emissive.setHex(0xffffff)
  m.emissiveIntensity=.78
  m.map=m.emissiveMap=texture
  m.addEventListener('dispose',()=>texture.dispose())
}
