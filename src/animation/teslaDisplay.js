import * as T from 'three'
import {teslaDrive} from './teslaRoad.js'

// An illustrative driving visualization, mapped onto each car's existing
// touchscreen. World and display use the same speed, path and vehicle gap.
export function createDriveDisplay([x,y,z,w,h,tilt],instruments,{parked=false}={}){
  const canvas=document.createElement('canvas')
  canvas.width=640
  canvas.height=instruments?600:384
  const c=canvas.getContext('2d',{alpha:false})
  const texture=new T.CanvasTexture(canvas)
  texture.colorSpace=T.SRGBColorSpace
  texture.generateMipmaps=false
  texture.minFilter=T.LinearFilter
  const panel=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:texture,toneMapped:false}))
  panel.rotation.set(0,Math.PI/2,tilt,'ZYX')
  panel.position.set(x,y,z)
  // The Plaid's instrument cluster sits behind the yoke. Share the same
  // texture and clock as the centre display, including on reverse seeks.
  let cluster
  if(instruments){
    const [ix,iy,iz,iw,ih]=instruments
    cluster=new T.Mesh(new T.PlaneGeometry(iw,ih),panel.material)
    cluster.position.copy(panel.worldToLocal(new T.Vector3(ix,iy,iz)))
    panel.add(cluster)
    for(const [mesh,top,height] of [[panel,0,384],[cluster,386,214]]){
      const uv=mesh.geometry.attributes.uv
      for(let i=0;i<uv.count;i++)uv.setY(i,1-(top+(1-uv.getY(i))*height)/canvas.height)
    }
  }
  const blue='#0971ff',black='#111b28'
  function box(x,y,w,h,color,r=0){
    c.fillStyle=color
    c.beginPath()
    c.roundRect(x,y,w,h,r)
    c.fill()
  }
  function label(text,x,y,size,color=black,weight=600){
    c.fillStyle=color
    c.font=weight+' '+size+'px Arial,sans-serif'
    c.fillText(text,x,y)
  }
  function stroke(color,width,...path){
    c.beginPath()
    for(const [x,y] of path)c.lineTo(x,y)
    c.strokeStyle=color
    c.lineWidth=width
    c.stroke()
  }
  function vehicle(x,y,k,paint,lit=false,profile='hatch'){
    c.save()
    c.translate(x,y)
    c.scale(k,k)
    box(-28,-12,56,19,'#a1acb6',6)
    const van=profile==='van',pickup=profile==='pickup'
    const roof=van?-45:pickup?-41:-35
    box(-24,roof,48,32,paint,van?5:10)
    if(!van)box(-21,roof+3,42,16,'#344454',5)
    if(pickup)box(-25,-25,50,10,'#707880',2)
    box(-28,pickup?-17:-21,56,pickup?19:23,paint,van||pickup?3:7)
    if(van)box(-1,-39,2,30,'#313e51')
    box(-23,-4,46,5,'#263141',2)
    for(const s of [-1,1]){
      if(van||pickup)box(s*24-2,-15,4,10,'#aa4141',1)
      else box(s*18-8,-16,16,4,lit?'#ff2600':'#aa4141',2)
    }
    c.restore()
  }
  function drivingView({speed,gap,braking,distance,adjacent},mph){
    // Lane projection and nearby traffic.
    const pix=d=>[193+720/(d+8),82+2000/(d+8)]
    for(const s of [-1,1]){
      const point=d=>{const [x,y]=pix(d);return [x+s*980/(d+8),y]}
      stroke('#abb8c4',3,point(60),point(0))
      for(let d=7-distance%7;d<52;d+=7){
        stroke('#ffffff',6,point(d),point(d+3))
      }
    }
    stroke(blue,11,pix(gap-2.9),pix(1))
    const [targetX,targetY]=pix(gap)
    const size=39*16/(gap+8)
    const accent=braking?'#de561c':blue
    for(const side of [-1,1]){
      const x=targetX+size*side
      stroke(accent,4,[x-side*10,targetY-size],[x,targetY-size],[x,targetY+4],[x-side*10,targetY+4])
    }
    vehicle(...pix(gap),16/(gap+8),'#729099',braking)
    for(const [i,x] of adjacent.entries()){
      if(x>-.5 || x< -45)continue
      const [cx,cy]=pix(-x)
      vehicle(cx+(i?1:-1)*1570/(8-x),cy,14/(8-x),['#eeeae3','#b96639','#495b75'][i],false,['pickup','hatch','van'][i])
    }
    vehicle(...pix(.65),1.55,'#d9e1e9')
    label(mph,18,61,54,speed<16&&speed>8?'#c4491a':black)
    // Mirror the reduction in speed as the following gap changes.
    box(18,104,94,7,'#b4bfce',3)
    box(18,104,94*speed/16,7,accent,3)
    label('MPH',93,58,16)
    label('D',21,90,20)
    label('FSD',145,38,22,blue)
    label('SUPERVISED',145,58,14,'#415369')
  }
  let last
  function update(seconds){
    const frame=parked?0:Math.floor(seconds*24)
    if(frame===last)return
    last=frame
    const drive=parked?null:teslaDrive(frame/24)
    const mph=parked?0:Math.round(drive.speed*2.23694)
    const distance=drive?.distance??0
    c.fillStyle='#eff2f6'
    c.fillRect(0,0,640,384)
    if(parked){
      label(0,18,61,54)
      label('MPH',61,58,16)
      box(19,76,33,30,black,6)
      label('P',28,99,21,'#fff')
      box(91,250,203,16,'#d6dde5',8)
      vehicle(192,236,3.3,'#e0e7ef')
    }else drivingView(drive,mph)
    box(316,24,45,19,'#c5d0db',4)
    box(319,27,33,13,'#24a979',2)
    // Vector street map scrolls with the same odometer as the road.
    c.save()
    c.beginPath()
    c.rect(385,0,255,341)
    c.clip()
    c.fillStyle='#d4e1e4'
    c.fillRect(385,0,255,341)
    c.translate(510,210)
    c.rotate(-.28)
    c.translate(0,distance*.42)
    box(-133,-245,95,158,'#b3d6bd',12)
    box(89,-126,60,150,'#b3d6bd',15)
    for(let i=-6;i<=5;i++){
      stroke('#fff',5,[-300,i*52],[300,i*52])
      stroke('#fff',5,[i*60,-350],[i*60,350])
    }
    stroke('#f9fcfa',19,[0,255],[0,-104],[-120,-104],[-120,-325])
    if(!parked)stroke(blue,10,[0,-distance*.42],[0,-104],[-120,-104],[-120,-325])
    c.restore()
    if(!parked){
      box(402,17,213,45,'#192936',12)
      stroke('#fff',4,[440,51],[440,33],[418,33])
      stroke('#fff',4,[428,24],[418,33],[428,42])
      label(Math.round((800-distance*3.28)/10)*10+' ft',463,48,24,'#fff')
    }
    c.fillStyle=blue
    c.beginPath()
    c.moveTo(510,192);c.lineTo(526,228);c.lineTo(510,221);c.lineTo(494,228);c.fill()
    box(0,338,640,46,black)
    label('68°',27,370,22,'#fff')
    label('68°',566,370,22,'#fff')
    for(let i=0;i<7;i++)box(147+i*53,350,23,23,['#3c94ff','#818d9b','#20b386','#ed5757','#dac5ac','#74819b','#509ae8'][i],7)
    if(cluster){
      c.save()
      c.translate(0,384)
      box(0,0,640,216,'#101a27')
      label(mph,45,122,86,'#f9fbfd')
      label('MPH',49,156,22,'#afc0d4')
      label(parked?'P':'D',47,39,23,'#43b4ff')
      if(parked)vehicle(320,154,2.4,'#e5ecf4')
      else{
        for(const side of [-1,1])stroke('#8596a9',4,[340+side*125,216],[340+side*28,29])
        stroke('#278dff',12,[340,183],[340,75])
        vehicle(340,101-drive.gap,1.1,'#729099',drive.braking)
        vehicle(340,194,1.7,'#e5ecf4')
      }
      box(509,38,84,28,'#7a8a9d',6)
      box(512,41,61,22,'#32c788',4)
      box(594,46,5,12,'#7a8a9d',2)
      c.restore()
    }
    texture.needsUpdate=true
  }
  if(parked)update(0)
  return {panel,update,dispose(){panel.material.dispose();panel.geometry.dispose();cluster?.geometry.dispose();texture.dispose()}}
}
