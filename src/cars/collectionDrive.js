import {X,Y,Z,add,axis,circle,lerp,rot} from './castings.js'

const black=0x1f2429,steel=0xa1acb9,iron=0x505963,bronze=0xbb8f49

// ZN6 has one transverse silencer with two short tailpipe elbows.
export function gt86Silencer({item,join,axis,running}){
  const [tx,ty,tz]=running.tip, r=running.tipRadius
  const x=tx-.303, y=ty+.039
  const rear=item('Transverse rear silencer and inlet pipe','exhaust',[.355,-.135,0])
  const inlet=[x-.103,y,-.223]
  rear.path(steel,[join,[axis,.372,-.218],[axis+.145,.352,-.226],inlet],.029,24,12)
  rear.box(steel,[x,y,0],[.262,.148,.805],.057)
  for(const s of [-1,1]){
    rear.box(iron,[x,y,s*.387],[.267,.153,.015],.007)
    rear.rod(steel,[x,y+.037,s*.315],[x,y+.09,s*.44],.008)
    rear.disk(black,[x,y+.09,s*.436],Z,.023,.022)
    const pipe=item((s>0?'Left':'Right')+' tailpipe and rolled trim','exhaust',[.504,-.046,s*.451])
    pipe.path(iron,[[x,y,s*.4],[x+.024,y,s*.459],[x+.091,ty,s*tz],[tx-.076,ty,s*tz]],.034,18,12)
    pipe.lathe(running.tipColor,[tx,ty,s*tz],X,[[.033,-.09],[r,-.071],[r,-.004],[r-.003,0],
      [r-.006,0],[r-.006,-.065],[.033,-.09]],32)
    pipe.disk(black,[tx-.059,ty,s*tz],X,r-.006,.004,24)
  }
}

// The teeth are a display approximation. The drive clock uses the selected
// published reduction. EV tooth pairs use a common pitch and actual ratios.
export function spur(mesh,p,dir,r,n,w,color=steel,shift=0){
  const depth=Math.min(.004,r*1.4/n)
  mesh.disk(color,p,dir,r-depth,w,Math.max(16,n))
  circle(n,a=>{
    const theta=a+shift
    const v=dir===Z?[Math.cos(theta),Math.sin(theta),0]:[0,Math.cos(theta),Math.sin(theta)]
    const pitch=Math.PI*r/n*.88
    mesh.box(color,add(p,v,r-depth*.069),dir===Z?[depth*2.4,pitch,w]:[w,depth*2.4,pitch],0,rot(dir,theta))
  })
}

function propeller(c,label,from,to,rate){
  const dir=axis(from,to)
  const shaft=c.item(label+' propeller shaft and joints','drive',[0,-.242,.267],{pivot:from,dir,speed:rate})
  shaft.rod(iron,from,to,.026,.026,20)
  for(const [end,v] of [[from,1],[to,-1]]){
    shaft.disk(steel,end,dir,.041,.041)
    shaft.disk(black,add(end,dir,v*.04),dir,.034,.018)
    shaft.disk(steel,end,Y,.012,.094)
    shaft.disk(iron,end,Z,.012,.094)
  }
}

// One rigid hub attitude on each side of a differential in straight-line
// running. Their drive paths remain physically distinct when separated.
export function axleDrives(c){
  const {item,id,axles,axis:a}=c
  const ev=id==='ioniq5n'
  for(const axle of axles){
    if(!axle.driven)continue
    const {x,radius:y,label,sign,z,front}=axle
    const remote=id==='grgt'
    const p=[x,y,remote?.212:0]
    const diff=item(label+(remote?'mechanical limited-slip differential':'differential carrier and side gears'),'drive',[sign*.284,-.24,.208],{pivot:p,dir:Z})
    diff.disk(iron,p,Z,.052,.094,26)
    for(const s of [-1,1]){
      diff.disk(bronze,add(p,Z,.045*s),Z,.044,.019,24)
      diff.disk(steel,add(p,Y,.047*s),Y,.027,.023,16)
      diff.disk(steel,add(p,Z,.074*s),Z,.031,.06,20)
      const from=add(p,Z,.115*s),to=[x,y,(z-.061)*s]
      const shaft=item(label+(s>0?'left':'right')+(ev?' integrated drive axle':' half shaft and CV joints'),
        'drive',[sign*.126,-.132,.447*s],{pivot:p,dir:Z})
      shaft.rod(steel,add(p,Z,.092*s),[x,y,z*s],.016,.016,16)
      shaft.disk(iron,lerp(from,to,.48),Z,.024,.079)
      for(const [u,t] of [[from,s],[to,-s]]){
        shaft.disk(iron,u,Z,.046,.067,20)
        for(let j=0;j<6;j++)shaft.disk(black,add(u,Z,t*(.039+j*.009)),Z,.041-j*.003,.007,18)
        shaft.disk(steel,add(u,Z,t*.092),Z,.023,.006)
      }
    }
    if(ev)continue
    const ratio=c.motor.finalDrive
    const housing=item(label+'final drive case','drive',[sign*.29,.274,-.225],{housing:true})
    housing.box(iron,p,[.262,.25,.206],.041)
    for(const s of [-1,1])housing.disk(steel,add(p,Z,.104*s),Z,.058,.024,18)
    const w16=c.motor.layout==='W16'
    const zOffset=w16&&!front?-.175:0
    const pinion=remote?[x+.113,y,.212]:[x-sign*.119,y,zOffset]
    spur(diff,add(p,Z,zOffset),Z,.099,44,.02)
    const gear=item(label+'drive pinion','drive',[sign*.203,.112,.154],{pivot:pinion,dir:X,speed:remote?-1:ratio})
    gear.disk(steel,pinion,X,.021,.123,16)
    gear.disk(bronze,pinion,X,.043,.031,20)
    if(w16){
      // Transmission between the seats, front takeoff to the adjustable
      // clutch and a second shaft returning down the right of the engine.
      const route=front?[.204,.337,0]:[.615,.306,-.312]
      const destination=front?pinion:[a-.244,.293,-.313]
      propeller(c,label,route,destination,ratio)
      if(!front)propeller(c,'Rear offset coupling',destination,pinion,ratio)
      const pack=item(front?'Front axle coupling plates':'Rear differential lock plates',
        'drive',[sign*.269,.201,-.313],{pivot:pinion,dir:X,speed:ratio})
      for(let i=0;i<9;i++)pack.disk(i%2?bronze:steel,add(pinion,X,-sign*(.048+.006*i)),X,.055,.004)
    }
    if(id==='grgt'){
      for(const s of [-1,1])for(let i=0;i<4;i++)diff.disk(i%2?steel:bronze,add(p,Z,s*(.058+i*.006)),Z,.055,.004,19)
      propeller(c,'Forward return',[a+.446,y,.212],pinion,-1)
    }
  }
}
