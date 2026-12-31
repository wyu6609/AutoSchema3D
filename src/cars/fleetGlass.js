import {fitCivicWindshield} from './civicWindshield.js'
import {builder,material,seq,mix} from './bodyKit.js'

// The imported glass stops at the camera cutout. The corresponding opaque
// ceramic mask was missing. Follow the actual notch, then roll its backing
// under the roof seal. Dimensions are in metres in the fitted vehicle frame.
// Half width of notch, upper edge X at centre, crown height.
const mounts={
  rs7r:[.188,-.353,1.315],elantran:[.196,-.405,1.306],
  m2:[.106,-.208,1.272],civictyper:[.133125,-.378,1.325],
  gryaris:[.147,-.438,1.367],zr1:[.211,-.054,1.153],gt3rs:[.112,-.254,1.215],
}

export function fitSensorMount(id,group){
  if(id==='civictyper')fitCivicWindshield(group)
  if(id==='everest'||id==='fk8'){
    // Only the narrow weatherstrip at the roof header is absent here.
    const {begin,skin,finish}=builder(()=>group)
    begin('Windshield')
    const rubber=material('Upper windshield seal',0x13171c,.05,.71)
    const [x,y]=id==='everest'?[-.276,1.632]:[-.35,1.344]
    skin(rubber,[[-.018,-.017],[.016,-.011],[.043,-.024]].map(([dx,dy])=>
      seq(24,t=>{const z=(t-.5)*.88;return [x+dx+.21*z*z,y+dy-.097*z*z,z]})))
    finish()
    return
  }
  if(!mounts[id])return
  const [radius,end,top]=mounts[id]
  const pane=group.children.find(m=>m.material.transparent)
  const pos=pane.geometry.attributes.position,index=pane.geometry.index.array
  // Intersect the indexed glass with longitudinal planes. Selecting the
  // rearmost intersection also handles asymmetric wiper/sensor cutouts.
  function border(z){
    let x=-Infinity,y,front=Infinity,low
    for(let j=0;j<index.length;j+=3){
      for(let k=0;k<3;k++){
        const a=index[j+k],b=index[j+(k+1)%3],p=pos.getZ(a),q=pos.getZ(b)
        if(p===q||z<Math.min(p,q)||z>Math.max(p,q))continue
        const f=(z-p)/(q-p),next=mix(pos.getX(a),pos.getX(b),f)
        if(next>x){x=next;y=mix(pos.getY(a),pos.getY(b),f)}
        if(next<front){front=next;low=mix(pos.getY(a),pos.getY(b),f)}
      }
    }
    return [x,y,z,front,low]
  }
  const edge=seq(52,t=>border((2*t-1)*radius))
  if(edge.some(([x])=>!Number.isFinite(x)))return
  const {begin,skin,finish}=builder(()=>group)
  begin('Windshield')
  const frit=material('Windshield ceramic sensor mask',0x0d131a,.17,.25)
  // The outer surface closes the notch with matching glass reflections.
  // Turn the inner edge back into the opaque sensor housing on the cabin side.
  const surface=seq(5,t=>edge.map(([x,y,z])=>{
    const u=end+.21*z*z,v=top-.085*z*z
    return [mix(x,u,t),mix(y,v,t)+.15*t*(1-t)*Math.max(0,u-x),z]
  }))
  skin(pane.material,surface)
  const backing=surface.map(row=>row.map(([x,y,z])=>[x,y-.004,z]))
  backing.unshift(edge.map(([x,y,z])=>[x-.01,y-.011,z*1.04]))
  backing.push(backing.at(-1).map(([x,y,z])=>[x+.046,y-.003,z*1.035]))
  skin(frit,backing)
  // These donors also omit the header return and the black tray below
  // the wipers. Follow both edges until the last bend under each A-post.
  const limits={rs7r:[.628,.69],elantran:[.634,.705],m2:[.582,.66],
    civictyper:[.62835,.727395],gryaris:[.549,.623],zr1:[.605,.69],gt3rs:[.582,.648]}
  const [span,base]=limits[id]
  const header=seq(64,t=>{
    const [x,y,z]=border(span*(2*t-1))
    return [Math.max(x,end+.18*z*z),Math.max(y,top-.108*z*z),z]
  })
  const tray=seq(64,t=>border(base*(2*t-1)))
  const seal=material('Glazing seal and wiper trough',0x15191d,.06,.66)
  skin(seal,[[-.012,-.015],[.018,-.008],[.077,-.013],[.118,-.043],[.105,-.074]].map(([dx,dy])=>
    header.map(([x,y,z])=>[x+dx,y+dy,z])))
  skin(seal,[[.016,-.031],[-.025,-.046],[-.159,-.125],[-.218,-.16],[-.22,-.205]].map(([dx,dy])=>
    tray.map(([,,z,x,y])=>[x+dx,y+dy,z])))
  finish()
}
