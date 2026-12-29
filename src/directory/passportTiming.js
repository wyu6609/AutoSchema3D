import {joint} from '../cars/motorCore.js'

// YF8 SOHC V6. Each cam drives both valve rows via two rocker shafts.
// All local dimensions below are illustrative mm. See reference 16.
const {PI,sin,cos,atan2,hypot,acos}=Math,turn=PI*2
const steel=0xb9c2ca,iron=0x535d66,cast=0x949fab,brass=0xd7b06b,black=0x242529
const camHeight=79
// The J-series plug wells angle towards the exhaust edge of each bank.
// A central vertical tube would pass through the single camshaft.
function covers({surface,head,side,row,deck,crankEnd}){
  const lid=head('valve cover and coil packs',.25,.39,true)
  const plugs=head('spark plugs and insulators',.17,.32)
  const angle=-side*.465
  const tangent=(x,y)=>[side*x,deck+y]
  surface(lid,({box,disk,tube})=>{
    const top=deck+119
    for(const s of [-1,1]){
      box(black,s*72,deck+85,0,8,43,2*crankEnd+13)
      box(iron,s*63,deck+108,0,27,8,2*crankEnd+13,-s*.73)
      for(let i=-2;i<=2;i++)disk(steel,s*72,deck+81,i*crankEnd*.456,5,9,0,6)
    }
    box(iron,0,top-4,0,107,7,2*crankEnd+13)
    for(const a of [-34,-25,15,23])box(cast,a,top,0,4,5,2*crankEnd-2)
    for(const a of [-1,1])box(iron,0,deck+89,a*(crankEnd+3),136,46,6)
    tube(black,5,[[side*49,top+12,-crankEnd],[side*49,top+9,0],[side*49,top+12,crankEnd]])
    if(side<0){
      disk(black,...tangent(-29,127),-crankEnd+48,21,19,0)
      box(steel,...tangent(-29,138),-crankEnd+48,28,5,6)
    }
  },true)
  for(const {z} of row){
    const well=joint(plugs,0,deck,z,angle)
    surface(well,({disk})=>{
      disk(steel,0,23,0,5,29,0)
      disk(iron,0,45,0,7,19,0,6)
      disk(0xe9e6cb,0,68,0,6,28,0)
      disk(black,0,99,0,9,38,0)
    })
    const coil=joint(lid,0,deck,z,angle)
    surface(coil,({disk,box})=>{
      disk(cast,0,118,0,15,23,0)
      disk(black,0,132,0,13,12,0)
      box(black,0,143,0,32,15,36)
      box(steel,-17*side,143,0,12,8,21)
      box(0xa02e2b,-17*side,148,0,7,4,14)
    },true)
  }
}
function bank({surface,head,row,deck,side,crankEnd,moving}){
  const cam=joint(head('SOHC camshaft and timing pulley',.193,.362),0,deck+camHeight,0)
  const pivot=head('Paired valve train rocker shafts',.173,.304)
  surface(pivot,({disk,beam})=>{
    for(const s of [-1,1])disk(iron,28*s,deck+89,0,6,2*crankEnd)
    for(const {z} of row){
      disk(cast,0,deck+camHeight,z+36,14,10)
      beam(cast,z+36,[-31,deck+89],[31,deck+89],12,10)
    }
  })
  surface(cam,({disk,sleeve,circle,box})=>{
    disk(steel,0,0,-10,10,2*crankEnd+27)
    const f=-crankEnd-23
    sleeve(cast,0,0,f,60,52,18)
    circle(steel,0,0,f,60,4,4.4,18,48)
    circle(cast,0,0,f,32,43,12,11,6)
    disk(iron,0,0,f,17,21)
    disk(steel,0,0,f-13,10,6,'z',6)
    box(brass,0,56,f-10,3,7,2)
    for(const {z,number,fire} of row)for(const s of [-1,1]){
      const inlet=s===-side
      const center=fire+PI*(inlet?2.5:1.5)
      const lobe=-s*.42-center/2
      const action=inlet?'intake':'exhaust'
      const valves=joint(head(action+' valve train, cylinder '+number,.139,.254),s*21,deck+11,z,-s*.284)
      const pair=surface(valves,({disk,spring})=>{
        for(const a of [-16,16]){
          disk(steel,0,0,a,12.4,4,0)
          disk(steel,0,24,a,3,48,0)
          spring(a)
          disk(iron,0,47,a,10,6,0)
          disk(steel,0,56,a,3,14,0)
        }
      })
      const rocker=joint(head(action+' rocker pair, cylinder '+number,.153,.293),s*28,deck+89,z)
      surface(rocker,({beam,disk,sleeve})=>{
        for(const a of [-16,16]){
          const q=a+(inlet?-7:7)
          sleeve(iron,0,0,q,9,6,10)
          beam(cast,q,[-s*21,5],[0,0],7,10)
          beam(cast,q,[0,0],[s*9,-10],8,9)
          disk(steel,-s*21,5,q,5.5,9)
          disk(cast,s*9,-10,(a+q)/2,4,14)
          disk(steel,s*9,-12,a,3,10,0)
        }
      })
      for(const a of [-16,16]){
        const q=z+a+(inlet?-7:7)
        disk(iron,0,0,q,11,10)
        disk(steel,-sin(lobe)*10,cos(lobe)*10,q,9,10)
      }
      moving.push(({theta})=>{
        const phase=(theta-center+5*turn)%(2*turn)-turn
        const lift=Math.abs(phase)<1.63?cos(phase*PI/3.26)**2:0
        rocker.rotation.z=-s*.395*lift
        valves.position.y=deck+11-6.2*lift
        valves.position.x=s*(21-6.2*lift*Math.tan(.284))
        if(pair.morphTargetInfluences)pair.morphTargetInfluences[0]=.62*lift
      })
    }
  })
  moving.push(({theta})=>{cam.rotation.z=theta/2})
}

// Signed pulley radii select the toothed face or the smooth return.
// Connect the straight common tangents with arcs at the same normals.
function drive({unit,surface,deck,halfAngle,crankEnd,moving}){
  const u=sin(halfAngle)*(deck+camHeight),v=cos(halfAngle)*(deck+camHeight)
  const f=-crankEnd-23
  const wheels=[[0,0,33],[u*.473,v*.556,-28],[u,v,63],
    [-.055*u,v*.681,-38],[-u,v,63],[-u*.215,v*.422,-29]]
  const angles=wheels.map(([x,y,r],i)=>{
    const [a,b,q]=wheels[(i+1)%wheels.length]
    return atan2(b-y,a-x)-acos((r-q)/hypot(a-x,b-y))
  })
  const belt=unit('Toothed timing belt and hydraulic adjuster',[-.071,.085,-.274])
  surface(belt,({beam,disk,box})=>{
    const path=[]
    wheels.forEach(([x,y,r],i)=>{
      const a=angles.at(i-1),sign=Math.sign(r)
      const sweep=sign*((sign*(angles[i]-a)+turn*2)%turn)
      const n=Math.max(4,Math.ceil(Math.abs(sweep)*12))
      for(let j=0;j<=n;j++){
        const t=a+sweep*j/n
        path.push([x+r*cos(t),y+r*sin(t)])
      }
      if(r<0)disk(steel,x,y,f-13,8,6,'z',6)
    })
    path.forEach((p,i)=>beam(black,f,p,path.at(i-1),4,20))
    const [x,y]=wheels[1]
    beam(cast,f+9,[x,y],[x+51,y+14],22,9)
    box(iron,x+70,y-28,f,91,22,22,.61)
    beam(steel,f,[x+32,y-51],[x+3,y-72],10,10)
    disk(steel,x+51,y+14,f,10,22)
  },true)
  for(const [i,name] of [[1,'Automatic tensioner'],[3,'Water pump'],[5,'Fixed idler']]){
    const [x,y,r]=wheels[i]
    const pulley=joint(unit(name+' timing belt pulley',[x*.001,.109,-.251]),x,y,f)
    surface(pulley,({disk,sleeve,circle})=>{
      sleeve(iron,0,0,0,-r-2,-r-5,20)
      disk(cast,0,0,2,-r-4,8)
      disk(iron,0,0,0,11,19)
      circle(steel,0,0,-3,-r*.58,6,3,3,6)
    })
    moving.push(({theta})=>{pulley.rotation.z=31.5*theta/r})
  }
}
export const passportTiming={bank,drive,covers}
