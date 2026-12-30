import {BufferAttribute,CircleGeometry,Color,CylinderGeometry,InstancedMesh,Matrix4,MeshStandardMaterial} from 'three'
import {packConnections} from './evCooling.js'
import {castingKit,X,Y,Z} from './castings.js'

const signs=[-1,1],steel=0xc2cbd0,alloy=0x8898a5,graphite=0x344152,black=0x161d25
const copper=0xe18445,orange=0xff7019,blue=0x377caa,pcb=0x12584f

// The Plaid teardown gives five modules of 22 x 72. Cybertruck has
// four fields of 48 x 7. Share one can mesh across all modules and let
// each field explode and pick independently. Pitches are schematic.
function cylinderBank(part,plaid,low){
  const radius=plaid?.009:.023,height=plaid?.065:.08
  const geometry=new CylinderGeometry(radius,radius,height,low?6:plaid?9:13)
  const normals=geometry.attributes.normal
  const colors=new Float32Array(normals.count*3)
  const body=new Color(0x628ca6),cap=new Color(steel),base=new Color(0x374a60)
  for(let i=0;i<normals.count;i++){
    const ny=normals.getY(i)
    const color=ny>.5?cap:ny<-.5?base:body
    color.toArray(colors,i*3)
  }
  geometry.setAttribute('color',new BufferAttribute(colors,3))
  const material=new MeshStandardMaterial({vertexColors:true,roughness:.44,metalness:.49})
  const matrix=new Matrix4(),tint=new Color()
  return (i,point,offset,coolant,links,length,width)=>{
    const rows=plaid?22:48,columns=plaid?72:7
    const group=part('Module '+(i+1)+' cylindrical cells','battery',[offset[0],.216,offset[2]])
    const cells=new InstancedMesh(geometry,material,rows*columns)
    // Both Plaids enclose all five banks between the tray and opaque lid.
    if(plaid&&low)cells.userData.sealedCells=true
    const position=(row,col)=>{
      if(plaid){
        // Stagger adjacent pairs so that a cooling ribbon fits between
        // the two aligned rows of each pair.
        const pair=row>>1
        const a=(col-35.5)*.01925+(pair%2?.5:-.5)*.009625
        const b=(pair-5)*.03455+(row%2?.5:-.5)*.0191
        return point(a,height*.5,b)
      }
      return point((row-23.5)*.05,height*.5,(col-3)*.0466)
    }
    for(let row=0;row<rows;row++){
      tint.setHex(row%2?0xe3eaf6:0xffffff)
      for(let col=0;col<columns;col++){
        const index=row*columns+col
        cells.setMatrixAt(index,matrix.makeTranslation(...position(row,col)))
        cells.setColorAt(index,tint)
      }
      if(plaid){
        const z=((row>>1)-5)*.03455+(row%2?.5:-.5)*.0191
        links.box(copper,point(0,height+.002,z),[.005,.002,length-.025])
        if(row%2===0){
          const center=z+.0191/2
          for(const at of [.023,.046])
            coolant.box(blue,point(0,at,center),[.0009,.019,length+.014])
        }
      }else{
        const x=(row-23.5)*.05
        links.box(copper,point(x,height+.002,0),[.009,.003,width-.027])
        if(row%2===0)coolant.box(blue,point(x+.025,.036,0),[.002,.047,width])
      }
    }
    cells.computeBoundingBox()
    cells.computeBoundingSphere()
    group.add(cells)
  }
}

// The Highland reference is from an earlier battery revision. Keep a
// labeled cell window on that variant instead of assuming supplier counts.
function moduleStack(item,part,pack,plaid,truck,low){
  const {L,W,base,h}=pack
  const n=plaid?5:4,across=plaid
  const length=across?1.404:truck?2.407:L-.13,pitch=across?.404:(W-.106)/n
  const width=across?.39:pitch-.012,y=base+(truck?.057:.023)
  const diameter=plaid?.018:truck?.046:.021, height=plaid?.065:truck?.08:.07
  const bank=plaid||truck?cylinderBank(part,plaid,low):null
  const terminal=!bank&&new CircleGeometry(diameter*.34,low?6:9).rotateX(-Math.PI/2)
  const coolant=item('Module cooling ribbons and manifolds','battery',[0,-.315,0])
  const links=item('Battery bus bars and insulated terminals','battery',[0,.36,0])
  const monitors=item('Module monitoring boards and sense harness','battery',[0,.49,-.16])
  for(let i=0;i<n;i++){
    const u=(i-(n-1)/2)*pitch
    const point=(a,b,c)=>across?[u+c,y+b,a]:[a,y+b,u+c]
    const size=(a,b,c)=>across?[c,b,a]:[a,b,c]
    const offset=across?[u*.35,.065,0]:[0,.065,u*.54]
    const mod=item('High-voltage cell module '+(i+1)+' (cutaway)','battery',offset)
    mod.box(graphite,point(0,-.004,0),size(length,.008,width))
    if(bank)bank(i,point,offset,coolant,links,length,width)
    else{
      const sample=(low?3:6)*(diameter+.001)
      const can=item('Module '+(i+1)+' cylindrical cells (sample)','battery',[offset[0],.216,offset[2]])
      const opening=-length*.25
      const left=opening-sample*.5-.003,right=opening+sample*.5+.003
      for(const [a,b] of [[-length/2,left],[right,length/2]]){
        mod.box(0x466378,point((a+b)*.5,height/2,0),size(b-a,height,width-.012))
        const count=Math.max(2,Math.floor((b-a)/.116))
        for(let j=0;j<count;j++){
          const x=a+(j+.5)*(b-a)/count
          mod.box(j%2?0x8097a3:0x627e90,point(x,height+.002,0),size((b-a)/count-.007,.004,width-.025))
          mod.box(steel,point(x,height+.005,0),size(.015,.003,width-.06))
        }
      }
      const rows=Math.floor((width-.026)/(diameter+.001))
      for(let j=0;j<(low?3:6);j++)for(let l=0;l<rows;l++){
        const x=opening-sample*.5+(j+.5)*(diameter+.001),z=(l-(rows-1)/2)*(diameter+.001)
        can.disk(j%2?0x7c99ac:0x456680,point(x,height/2,z),Y,diameter*.487,height,low?6:9)
        can.put(terminal.clone(),steel,point(x,height+.0005,z))
      }
    }
    for(const s of signs){
      const wall=bank?.003:.01,edge=s*(width-wall)/2
      mod.box(alloy,point(0,height/2,edge),size(length,height+.01,wall))
      coolant.box(blue,point(0,height*.48,s*(width/2+.001)),size(length,.04,.004))
      links.box(copper,point(0,height+.009,s*(width*.5-.023)),size(length-.018,.006,.018))
      for(const t of signs){
        links.box(orange,point(t*(length*.5-.026),height+.011,s*(width*.5-.023)),size(.046,.012,.036))
        links.disk(steel,point(t*(length*.5-.026),height+.018,s*(width*.5-.023)),Y,.008,.004,6)
      }
    }
    const end=length*.5-.071
    monitors.box(pcb,point(end,height+.011,0),size(.078,.008,width-.096))
    for(let j=-2;j<=2;j++){
      monitors.box(black,point(end,height+.018,j*.04),size(.033,.008,.024))
      monitors.box(steel,point(end-.027,height+.018,j*.04),size(.009,.006,.022))
    }
    monitors.path(0xebb658,[point(end+.025,height+.02,0),point(end+.05,height+.02,-width*.23),point(end+.05,height+.02,-width*.5)],.004,7,5)
  }
  for(const s of signs){
    const z=s*(length*.5+.008)
    coolant.disk(blue,across?[0,y+.031,z]:[z,y+.031,0],across?X:Z,.01,pitch*n,12)
  }
  packConnections(coolant,pack,length,W,plaid,truck)
  const lid=item(truck?'Structural pack top and seat crossmembers':'Sealed battery lid and perimeter gasket','battery',[-.27,1.05,-1.09],{housing:true,inspection:'battery'})
  lid.box(truck?0x956643:0x7e8e98,[0,base+h,0],[L-.018,.009,W-.04],.004)
  for(const s of signs)lid.box(black,[0,base+h-.006,s*(W/2-.025)],[L-.036,.006,.01])
  for(let i=-4;i<=4;i++)lid.box(truck?0xa37351:alloy,[i*L*.093,base+h+.006,0],[truck?.084:.031,truck?.018:.005,W-.118])
}

// The separate onboard charging case already sits on the left in each
// chassis. Fit the switchgear and its removable cover alongside that case.
function ancillary(item,{L,base,h},truck){
  const x=L*.5-.172,y=base+h+.021
  const box=(name,offset,housing=false)=>item(name,'battery',offset,{housing,inspection:'switchgear'})
  const bay=box('Ancillary bay and insulated bus supports',[.07,.45,0])
  bay.box(graphite,[x,y,-.13],[.303,.012,.898],.005)
  for(const s of signs){
    bay.box(alloy,[x+s*.146,y+.055,-.13],[.012,.103,.88])
    bay.box(orange,[x+s*.065,y+.017,-.13],[.038,.016,.79])
    bay.box(copper,[x+s*.065,y+.026,-.13],[.022,.004,.79])
  }
  const cover=box('Ancillary bay service cover',[.35,1.02,.18],true)
  cover.box(alloy,[x,y+.119,-.13],[.306,.012,.898],.005)
  for(const s of signs)for(let j=-4;j<=4;j++)cover.disk(steel,[x+s*.144,y+.128,j*.101-.13],Y,.006,.006,6)
  for(const s of signs){
    const z=s*.057-.114
    const contact=box((s>0?'Positive':'Negative')+' pack contactor',[.31,.605,s*.16])
    contact.disk(black,[x,y+.051,z],Y,.048,.073,20)
    contact.box(graphite,[x,y+.083,z],[.116,.03,.085],.006)
    for(const t of signs){
      contact.box(copper,[x+t*.067,y+.064,z],[.046,.013,.041])
      contact.disk(steel,[x+t*.067,y+.077,z],Y,.012,.015,6)
      contact.disk(graphite,[x+t*.067,y+.086,z],Y,.006,.003,6)
    }
    contact.box(black,[x+.047,y+.055,z+.052],[.036,.046,.024])
  }
  const hvc=box('High voltage controller and signal connectors',[-.18,.705,-.28])
  hvc.box(pcb,[x,y+.098,-.393],[.257,.01,.252],.005)
  for(let i=-2;i<=2;i++){
    hvc.box(black,[x+i*.046,y+.109,-.4],[.033,.009,.066])
    hvc.box(0xb6b2a5,[x+i*.046,y+.107,-.492],[.036,.012,.041])
    for(let j=0;j<4;j++)hvc.box(steel,[x+i*.046-.014+j*.009,y+.114,-.492],[.003,.002,.027])
  }
  const fast=box('DC fast charge switching assembly',[.19,.72,.39])
  fast.box(black,[x,y+.059,.217],[.227,.073,.114],.012)
  for(const s of signs){
    fast.disk(orange,[x+s*.062,y+.092,.217],Y,.034,.014,18)
    fast.disk(steel,[x+s*.062,y+.102,.217],Y,.011,.01,6)
  }
  for(const s of truck?signs:[-1]){
    const z=-.352+s*.063
    const pyro=box((truck?(s<0?'Low-side ':'High-side '):'')+'Pyro disconnect',[.31,.56,s*.09])
    pyro.box(black,[x,y+.058,z],[.116,.046,.052],.007)
    for(const t of signs){
      pyro.box(orange,[x+t*.083,y+.05,z],[.063,.032,.057])
      pyro.disk(steel,[x+t*.081,y+.074,z],Y,.012,.018,6)
    }
    for(let i=-3;i<=3;i++)pyro.box(0x58616c,[x+i*.009,y+.083,z],[.003,.004,.038])
  }
  const shunt=box(truck?'High and low side current shunts':'Pack current shunt and sense terminals',[.16,.62,-.36])
  for(const z of truck?[-.516,-.238]:[-.516]){
    shunt.box(copper,[x,y+.054,z],[.203,.012,.038])
    shunt.box(steel,[x,y+.054,z],[.055,.013,.039])
    for(const t of signs)shunt.disk(steel,[x+t*.075,y+.066,z],Y,.01,.016,6)
  }
  if(truck){
    const change=box('Series / parallel pack switch actuator',[.43,.69,.1])
    change.disk(alloy,[x,y+.069,.042],Z,.033,.087,18)
    change.box(graphite,[x,y+.064,.106],[.155,.061,.044],.008)
    change.bar(copper,[x-.065,y+.03,.026],[x-.065,y+.064,.106],.016,.01)
    change.bar(copper,[x+.065,y+.03,.026],[x+.065,y+.064,.106],.016,.01)
    change.disk(orange,[x,y+.097,.106],Y,.026,.013,16)
  }
}

function powerElectronics(item,{label,ax,y,z,ax1,y1,k,s,split,zo},truck){
  const options={inspection:k<0?'frontUnit':'rearUnit'}
  const board=item(label+' inverter power stage and phase terminals','hybrid',[k*.16,.397,s*.21],options)
  board.box(pcb,[ax1,y1+.198,z],[.215,.009,.225])
  for(let i=-1;i<=1;i++){
    const zz=z+.069*i
    board.box(black,[ax1,y1+.21,zz],[.13,.014,.048])
    for(const t of signs){
      board.box(copper,[ax1+t*.076,y1+.216,zz],[.066,.004,.026])
      board.disk(steel,[ax1+t*.088,y1+.222,zz],Y,.007,.008,6)
    }
    board.box(copper,[ax1+.107,y1+.161,zz],[.006,.112,.022])
  }
  if(truck){
    const dog=item(label+' locking differential actuator','gearbox',[k*.08,-.17,-.33],options)
    dog.disk(graphite,[ax,y,zo-.094],Z,.055,.032,24)
    dog.disk(steel,[ax,y,zo-.105],Z,.044,.028,22)
    dog.bar(alloy,[ax,y,zo-.094],[ax,y+.104,zo-.094],.021,.018)
    dog.disk(black,[ax,y+.104,zo-.126],Z,.039,.111,16)
  }
}

export function addTeslaEquipment({part,profile,id},pack,units){
  const {item,finish}=castingKit(part)
  const truck=id==='cybertruck'
  moduleStack(item,part,pack,id==='models'||id==='modelx',truck,profile?.tier==='Low')
  ancillary(item,pack,truck)
  for(const unit of units)powerElectronics(item,unit,truck)
  finish()
}
