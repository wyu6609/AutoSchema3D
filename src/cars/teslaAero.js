import {BufferGeometry,Float32BufferAttribute,Group,MeshStandardMaterial,Shape,ExtrudeGeometry} from 'three'
import {Casting,circle,mountingFace,Z} from './castings.js'
import {factoryFitments} from './factoryFitments.js'
import {factoryTire} from './factoryTire.js'

const origin=[0,0,0],shadow=0x14161a,carbon=0x24262b,edge=0x535862

// B is the bead-seat radius. The flanges rise just above the mounted tire.
// Use the actual axial width on both axles, including the staggered Plaids.
export function teslaBarrel(wheel,hub,s,{B,lip},low){
  wheel.lathe(carbon,hub,[0,0,s],[
    [B-.019,-lip],[B-.011,-lip-.004],[B+.003,-lip-.004],[B+.005,-lip],
    [B,-lip+.008],[B,lip-.008],[B+.005,lip],[B+.003,lip+.004],[B-.011,lip+.004],
    [B-.019,lip-.011],[B-.019,-lip],
  ],low?48:88)
}

export function centerCap(wheel,[x,y,z],s){
  wheel.disk(shadow,[x,y,z],Z,.028,.006,32)
  const shape=new Shape()
  shape.moveTo(-.018,.009)
  shape.quadraticCurveTo(0,.016,.018,.009)
  shape.lineTo(.014,.005)
  shape.lineTo(.004,.008)
  shape.lineTo(0,-.017)
  shape.lineTo(-.004,.008)
  shape.lineTo(-.014,.005)
  shape.closePath()
  wheel.put(new ExtrudeGeometry(shape,{depth:.001,curveSegments:6,bevelEnabled:false}),
    0x9aa0a9,[x,y,z+(s>0?.003:-.004)])
}

// Separate alloy beneath the cover, with open brake vents. A section is
// [fraction of radius, sweep, half-angle, rise]. Bevel the blade shoulders
// with their own normals to keep the strong ridge under studio lighting.
function blade(part,base,B,face,sections,color){
  const rows=sections.map(([u,a,w,h])=>{
    const r=B*u
    return [[-1,-.014],[-1,-.004],[-.88,-.001],[.48,.004],[.94,0],[1,-.007],[1,-.014]]
      .map(([t,d])=>[r*Math.cos(base+a+t*w),r*Math.sin(base+a+t*w),face+h+d])
  })
  const colors=[shadow,edge,color,color,carbon,shadow,shadow]
  for(let j=0;j<colors.length;j++){
    const positions=[],indices=[]
    for(const [i,row] of rows.entries()){
      positions.push(...row[j],...row[(j+1)%row.length])
      const k=i*2
      if(i)indices.push(k-2,k,k+1,k-2,k+1,k-1)
    }
    const g=new BufferGeometry()
    g.setAttribute('position',new Float32BufferAttribute(positions,3))
    g.setIndex(indices)
    g.computeVertexNormals()
    part.put(g,colors[j])
  }
  // Close the exposed tips when the cover is detached from the wheel.
  const tip=new BufferGeometry()
  tip.setAttribute('position',new Float32BufferAttribute(rows.at(-1).flat(),3))
  tip.setIndex([0,6,1,1,6,2,2,6,3,3,6,4,4,6,5])
  tip.computeVertexNormals()
  part.put(tip,carbon)
}

// The Highland donor had a 20-inch face, the Juniper donor a 22-inch one.
// Both have a removable aero cover. Build one reusable set of meshes and
// keep the cover independent in the exploded view.
export function teslaAero(id,profile){
  const {front:spec,tread,count}=factoryFitments[id]
  const {B,lip}=spec,low=profile?.tier==='Low',crossflow=id==='juniper'
  const rim=new Casting(),cover=new Casting()
  teslaBarrel(rim,origin,1,spec,low)
  rim.put(mountingFace(.077,.03205,5,.05715,.054,low),carbon,[0,0,lip-.065])
  circle(5,a=>{
    const p=[.05715*Math.cos(a),.05715*Math.sin(a)]
    rim.disk(shadow,[...p,lip-.011],Z,.013,.006,16)
    rim.disk(edge,[...p,lip-.006],Z,.008,.009,6)
  })
  circle(count,t=>{
    const a=t+Math.PI/2
    // The two uncovered alloys have different castings. Crossflow has five
    // swept spokes. Photon has seven forked roots and fourteen slender ends.
    const gap=a+Math.PI/count
    if(crossflow)blade(rim,gap,B,lip,[
      [.272,0,.215,-.017],[.49,.052,.167,-.014],
      [.78,.101,.157,-.008],[.96,.151,.198,-.006],
    ],0x272a30)
    else for(const k of [-1,1])blade(rim,gap,B,lip,[
      [.291,.112*k,.137,-.018],[.52,.114*k+.016,.073,-.011],
      [.84,.128*k+.068,.056,-.008],[.96,.133*k+.099,.062,-.006]
    ],0x343841)
    // Crossflow has five swept, concave vanes. Photon has seven narrower
    // tapers with a clean slot cut through to the underlying split rim.
    blade(cover,a,B,lip,crossflow?[
      [.085,-.036,.611,.006],[.26,.015,.246,.008],[.49,.062,.339,.012],
      [.78,.098,.438,.016],[.93,.142,.441,.011],[1,.202,.359,.006],
    ]:[
      [.086,0,.447,.007],[.28,.006,.365,.008],[.49,.012,.299,.012],
      [.76,.045,.277,.013],[.952,.092,.292,.009],[1,.104,.285,.006],
    ],crossflow?0x42454d:0x43474f)
  })
  centerCap(cover,[0,0,lip+.009],1)
  const material=new MeshStandardMaterial({vertexColors:true,metalness:.62,roughness:.34})
  const root=new Group()
  return {
    rim:rim.bake(root,material),
    cover:cover.bake(root,new MeshStandardMaterial({vertexColors:true,metalness:.37,roughness:.41})),
    tire:factoryTire({...spec,low,tread}),
  }
}
