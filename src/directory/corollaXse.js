import {material,seq} from '../cars/bodyKit.js'

// Sedan only. Positions in the imported E210 chassis frame, +Z at the driver.
// Toyota's 2020 Corolla sedan launch notes describe the nested headrests,
// broad shoulder wings and contrasting black/blue sport seat inserts.
export function corollaXse({begin,box,rod,skin,bead,panel,black,seal,trim,reduced}){
  const hide=material('XSE leather bolsters',0x252934,.03,.52)
  const fabric=material('Sport seat fabric',0x454956,.01,.85)
  const blue=material('Blue piping',0x3078bd,.16,.43)
  const red=material('Buckle release',0xb61622)
  const carpet=material('Pile carpet',0x191b20,.01,.94)
  const lcd=material('XSE display',0x102238,.08,.22,0x08192e)
  const light=material('Ice blue backlight',0xb9eaff,0,.38,0x6199ca)
  const sides=[-1,1]
  const circle=(fn,n=reduced?16:32)=>seq(n,t=>fn(Math.cos(t*2*Math.PI),Math.sin(t*2*Math.PI)))
  const cab=(name,offset)=>begin(name,offset,'cab')

  cab('Cabin carpet and rear shelf',[0,.47,0])
  box(carpet,.04,.251,0,1.73,.025,1.45)
  box(carpet,.86,.335,0,.52,.12,1.28,.04)
  box(material('Parcel shelf felt',0x1d2026,.01,.94),1.505,.932,0,.48,.048,1.2,.022)
  skin(carpet,[[1.05,.36],[1.25,.918],[1.7,.918]].map(([x,y])=>sides.map(s=>[x,y,s*.59])))
  for(const s of sides){
    rod(seal,[1.46,.955,.4*s],[1.46,.96,.4*s],.083,20)
    for(const x of [-.51,.399]){
      box(seal,x,.275,.39*s,.415,.014,.456,.006)
      for(let i=-3;i<=3;i++)box(carpet,x,.284,.39*s+i*.05,.35,.005,.008)
    }
    bead(seal,[[.219,.32,.704*s],[.23,.82,.697*s],[.245,1.205,.601*s]],.023)
    box(trim,.245,1.178,.601*s,.045,.068,.026,.009)
    // The webbing stays on the B-pillar when either door swings out.
    skin(carpet,[[.245,1.18,.585],[.175,.811,.678],[.123,.31,.695]].map(([x,y,z])=>sides.map(d=>[x+d*.022,y,s*z])))
  }

  // Sweep an upholstered section from the hip through the shoulder. Each
  // station controls half-width, recline and the depth of the side bolsters.
  function pad(stations,at,face=1){
    const point=([u,h,w],v,d)=>at(u,h+face*d,w*v)
    const outline=[[-1,-.055],[-.99,-.014],[-.9,.74],[-.77,1],[-.68,.51],[-.6,0],[.6,0],[.68,.51],[.77,1],[.9,.74],[.99,-.014],[1,-.055],[.93,-.095],[-.93,-.095],[-1,-.055]]
    const rows=stations.map(row=>outline.map(([v,d])=>point(row,v,d>0?d*row[3]:d)))
    skin(hide,rows)
    for(const row of [rows[0],rows.at(-1)])skin(hide,[row,row.map(()=>row[5])])
    skin(fabric,stations.map(row=>seq(8,t=>point(row,1.2*t-.6,.003+.005*Math.sin(Math.PI*t)))))
    for(const s of sides)bead(blue,stations.map(row=>point(row,s*.68,row[3]*.51+.002)),.0025)
    for(const row of stations.slice(1,-1)){
      bead(seal,seq(8,t=>point(row,1.18*t-.59,.003+.005*Math.sin(Math.PI*t))),.0016)
    }
  }
  for(const rear of [0,1]){
    const centers=rear?[-.432,0,.432]:[-.394,.394]
    centers.forEach((z,i)=>{
      const s=Math.sign(z),w=rear?.215:.238,x=rear?.594:-.34,y=rear?.502:.465
      cab('Row '+(rear+1)+' seat '+(i+1),[rear*.43-.17,.79+.35*rear,z*1.73])
      if(!rear){
        for(const side of sides){
          box(black,-.085,.315,z+side*.156,.51,.083,.043,.01)
          box(trim,-.085,.354,z+side*.156,.43,.016,.038)
        }
        box(hide,-.1,.363,z,.44,.069,.453,.03)
        box(trim,-.132,.37,z+s*.23,.091,.022,.016,.007)
      }
      const b=s?(rear?.032:.061):.008
      pad([[0,-.024,w*.92,b*.3],[.04,.014,w,b*.63],[.16,.012,w,b],[.31,-.008,w,b],[.443,-.013,w,b*.6]],
        (u,h,v)=>[x+u,y+h,z+v])
      const base=x+.428
      pad([[0,0,w*.96,b],[.12,.015,w,b*1.52],[.235,.044,w*.94,b*1.3],
        [.36,.08,w*.92,b],[.462,.101,w*.99,b*.84],[.535,.119,w*.76,b*.38],[.555,.12,w*.5,0]],
        (u,h,v)=>[base+h,y+u,z+v],-1)
      const hx=base+.159,hy=y+(rear?(s?.588:.561):.633)
      for(const d of sides)rod(trim,[hx,y+.528,z+d*.06],[hx,hy,z+d*.06],.007)
      box(hide,hx,hy,z,.136,rear?.15:.188,.238,.054)
      box(fabric,hx-.057,hy,z,.026,rear?.092:.122,.169,.013)
      if(!rear)box(hide,base+.146,y+.19,z,.027,.19,.349,.012)
      const latch=z-(s||1)*(w-.02)
      box(black,base-.047,y+.01,latch,.051,.079,.029,.01)
      box(red,base-.047,y+.05,latch,.036,.009,.022)
      if(rear){
        const belt=z+(s||1)*.155
        skin(seal,[[base-.052,y],[base-.046,y+.12],[base+.03,y+.36],[base+.069,y+.462],[base+.106,y+.52],[1.267,.958]].map(([a,h])=>sides.map(d=>[a,h,belt+d*.021])))
      }
    })
  }

  for(const s of sides)for(const rear of [false,true]){
    const x=rear?.719:-.333,row=rear?'rear':'front',w=rear?.89:1.06
    const card=cab((s>0?'Driver ':'Passenger ')+row+' door trim',[rear?.26:-.26,.12,s*1.24])
    Object.assign(card.userData,{door:row,doorSide:s})
    const path=[[-.48,.34],[rear?.19:.46,.34],[.485,rear?.76:.445],[.485,.914],[-.48,.881]]
    panel(seal,path,(u,y,d)=>[x+w*u,y,s*(.757+d)],.028)
    box(hide,x,.737,s*.748,w*.88,.222,.036,.018)
    box(hide,x,.622,s*.714,w*.65,.065,.099,.031)
    bead(blue,[[x-w*.39,.681,s*.728],[x+.095,.681,s*.728],[x+w*.41,.771,s*.728]],.003)
    box(black,x-.19,.79,s*.728,.164,.055,.02,.009)
    rod(trim,[x-.24,.8,s*.712],[x-.135,.781,s*.712],.009)
    for(let i=0;i<(!rear&&s>0?4:1);i++)box(black,x-.19+.032*i,.657,s*.698,.024,.009,.031)
    rod(black,[x-.256,.474,s*.757],[x-.256,.474,s*.739],.082,20)
    for(let i=-3;i<=3;i++)box(seal,x-.256,.474+.018*i,s*.738,.12,.005,.004)
  }

  cab('Dashboard and climate controls',[-.44,1.03,0])
  box(hide,-.758,.765,0,.354,.259,1.429,.063)
  box(seal,-.796,.884,0,.463,.093,1.403,.043)
  box(fabric,-.592,.722,-.39,.045,.178,.451,.022)
  box(black,-.566,.76,-.39,.014,.023,.094,.005)
  const sweep=seq(24,t=>[-.56,.805-.05*Math.sin(Math.PI*t),1.36*t-.68])
  bead(trim,sweep,.008)
  bead(blue,sweep.map(([x,y,z])=>[x,y-.016,z]),.0025)
  for(const z of [-.638,-.075,.075,.638]){
    box(black,-.559,.849,z,.058,.068,.135,.019)
    for(let i=-1;i<=1;i++)box(fabric,-.529,.849+.014*i,z,.007,.006,.114)
    box(trim,-.525,.85,z,.008,.009,.035)
  }
  box(black,-.567,.967,0,.066,.169,.274,.019)
  box(lcd,-.531,.972,0,.009,.105,.183)
  for(const s of sides){
    for(const [y,z] of [[.922,.113],[.711,.099]]){
      rod(trim,[-.56,y,z*s],[-.507,y,z*s],.019,18)
      rod(black,[-.509,y,z*s],[-.503,y,z*s],.015,18)
    }
    for(let i=0;i<4;i++)box(fabric,-.531,.953+i*.021,.113*s,.01,.016,.029)
  }
  for(let i=0;i<3;i++){
    const z=(i-1)*.056
    box(blue,-.525,.972,z,.004,.058,.05)
    box(light,-.521,.951,z,.003,.003,.032)
    rod(light,[-.525,.98,z],[-.52,.98,z],.009)
  }
  box(seal,-.561,.676,0,.09,.168,.277,.022)
  box(lcd,-.514,.712,0,.01,.038,.124)
  for(let i=-3;i<=3;i++){
    box(black,-.512,.661,.032*i,.014,.019,.028)
    box(light,-.508,.711,.015*i,.005,.005,.01)
  }
  box(black,-.638,.916,.394,.169,.139,.355,.046)
  for(const i of [-1,0,1]){
    const z=.394+.103*i,r=i?.038:.056
    rod(lcd,[-.566,.915,z],[-.546,.915,z],r,32)
    bead(i?trim:blue,circle((a,b)=>[-.544,.915+a*r,z+b*r]),.003)
    rod(light,[-.54,.915,z],[-.54,.915-r*.49,z+r*.63],.002)
    for(let j=0;j<=12;j+=reduced?2:1){
      const angle=(j/12-.5)*4.5
      const tick=d=>[-.542,.915+d*r*Math.cos(angle),z+d*r*Math.sin(angle)]
      rod(light,tick(.8),tick(.94),.0012)
    }
  }
  rod(seal,[-.539,1.264,0],[-.367,1.192,0],.014)
  box(black,-.355,1.19,0,.037,.075,.236,.018)
  box(trim,-.335,1.19,0,.006,.062,.22,.003)
  for(const z of [.301,.436]){
    rod(black,[-.771,.624,z],[-.712,.383,z],.013)
    box(trim,-.705,.383,z,.024,z>.4?.065:.116,z>.4?.111:.052,.01)
    for(let i=-2;i<=2;i++)box(seal,-.69,.383+i*.011,z,.008,.006,z>.4?.09:.038)
  }

  cab('Steering wheel and tilt column',[-.28,1.14,.62])
  const wheel=(y,z,d=0)=>[-.371-.38*y+d,.836+y,.394+z]
  rod(seal,[-.633,.735,.394],wheel(0,0),.047,18)
  bead(hide,circle((a,b)=>wheel(.158*a,.17*b),reduced?28:52),.018,9)
  for(const s of sides){
    rod(seal,wheel(0,0),wheel(.018,s*.163),.023)
    rod(trim,wheel(-.067,0),wheel(.013,s*.141),.009)
    box(black,-.36,.846,.394+s*.106,.038,.054,.068,.014)
    for(const d of sides)box(fabric,-.338,.845,.394+s*.106+d*.014,.009,.026,.018)
    rod(black,[-.469,.804,.394],[-.477,.873,.394+s*.18],.012)
  }
  rod(trim,wheel(0,0),wheel(-.152,0),.021)
  box(hide,-.348,.829,.394,.073,.129,.163,.036)
  bead(trim,circle((a,b)=>wheel(.014*a,.023*b,.076),18),.002)
  bead(trim,circle((a,b)=>wheel(.013*a,.007*b,.076),12),.0016)

  cab('Console and selector',[0,.69,.066])
  box(seal,-.163,.382,0,.899,.166,.233,.039)
  box(black,-.26,.467,0,.615,.022,.196,.01)
  for(const s of sides)box(trim,-.262,.474,.098*s,.603,.009,.008)
  box(hide,.157,.489,0,.26,.203,.202,.037)
  box(hide,.157,.599,0,.268,.06,.214,.028)
  for(const x of [-.119,-.018]){
    rod(trim,[x,.476,0],[x,.483,0],.049,24)
    rod(carpet,[x,.482,0],[x,.484,0],.043,24)
  }
  box(trim,-.355,.481,0,.167,.012,.126,.006)
  skin(hide,[[.487,.062],[.509,.041],[.567,.016]].map(([y,r])=>circle((a,b)=>[-.355+r*a,y,r*.84*b])))
  rod(trim,[-.355,.56,0],[-.355,.593,0],.014)
  box(hide,-.355,.609,0,.069,.062,.056,.022)
  box(fabric,-.216,.484,0,.05,.015,.068,.006)
  box(red,-.216,.493,0,.005,.004,.028)

  // Keep service items separate from the moving engine and its air filter.
  begin('Engine cradle splash shield',[0,-.32,0],'frame')
  panel(seal,[[-1.97,-.49],[-1.97,.49],[-1.66,.49],[-1.51,.372],[-1.09,.372],[-.935,.47],[-.935,-.47],[-1.09,-.372],[-1.51,-.372],[-1.66,-.49]],
    (x,z,d)=>[x,.148+d,z],.009,[[[-1.62,-.238],[-1.62,.032],[-1.302,.032],[-1.302,-.238]]])
  for(const s of sides)box(seal,-1.46,.158,s*.31,.813,.011,.036)
  begin('12 V starter battery and hold-down',[-.36,.47,.73],'frame')
  box(seal,-1.626,.614,.423,.242,.201,.175,.012)
  box(black,-1.626,.717,.423,.251,.025,.183,.009)
  box(trim,-1.626,.735,.423,.022,.011,.198)
  for(const s of sides){
    rod(trim,[-1.626,.51,.423+s*.095],[-1.626,.748,.423+s*.095],.005)
    const x=-1.626+s*.093
    rod(trim,[x,.723,.46],[x,.746,.46],.013)
    box(s>0?red:seal,x,.748,.46,.047,.028,.039,.007)
    bead(seal,[[x,.741,.46],[x,.738,.508],[x,.627,.544],[-1.298,.644,.542]],.008)
  }
  begin('Engine bay fuse and relay box',[.12,.38,.72],'frame')
  box(black,-1.257,.675,.492,.256,.104,.147,.012)
  for(let i=-3;i<=3;i++)box(seal,-1.257+i*.028,.729,.492,.01,.007,.117)
  begin('Coolant expansion tank and return hose',[-.35,.36,-.64],'cooling')
  const nylon=material('Reservoir nylon',0xd7d9ce,.02,.63)
  box(nylon,-1.598,.616,-.459,.211,.168,.123,.033)
  box(nylon,-1.598,.614,-.459,.22,.012,.131,.006)
  rod(black,[-1.635,.69,-.459],[-1.635,.723,-.459],.036,16)
  bead(seal,[[-1.635,.706,-.442],[-1.77,.676,-.401],[-1.886,.568,-.354],[-1.976,.568,-.262]],.009)
}
