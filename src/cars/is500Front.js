import {builder,material,seq} from './bodyKit.js'
import {moveIslands} from './fleetFit.js'
import {MathUtils,Vector3} from 'three'
import {TessellateModifier} from 'three/addons/modifiers/TessellateModifier.js'

const {smoothstep}=MathUtils
// The existing 4,720 mm IS 350 mesh has 885 mm ahead of the axle.
// Keep the axle, wheel opening and cowl fixed. Shift the grille, corner
// lamps and adjoining seams together to reach the IS 500's 923 mm.
const nose=x=>x-.038*smoothstep(-x,1.81,2.15)

// Two diverging character lines start behind the grille and disappear at
// the cowl. Taper the rise across each shoulder to meet the original hem.
// Dimensions of the contours are estimated from the Lexus launch photos.
function rise(x,z){
  const t=(x+2.035)/1.024
  if(t<=0||t>=1)return 0
  const u=Math.abs(z)-(.227+.219*t)
  const crown=.044+.005*smoothstep(u,-.09,0)
  const run=Math.sin(Math.PI*t)**1.45
  const shoulder=.76*smoothstep(u,-.012,.101)+.24*smoothstep(u,0,.20)
  return crown*run*(1-shoulder)
}

export function is500Front(groups,materials){
  const n=new Vector3(),e=.001
  const bumper=groups.get('nose')
  const graphite=material('Dark chrome window moulding',0x343840,.78,.21)
  const mirror=material('Black mirror cap',0x17191e,.49,.19)
  const sill=material('Front sill return',0x191b20,.28,.31)
  const led=material('IS daytime light guide',0xeaf3ff,.23,.24,0x9eb9cf)
  for(const key of ['roof','shell','frontL','frontR','rearL','rearR']){
    for(const mesh of groups.get(key).children)if(mesh.material===materials.get(1))mesh.material=graphite
  }
  for(const side of ['L','R']){
    for(const m of groups.get('mirror'+side).children)if(m.material.userData.bodyPaint)m.material=mirror
    for(const m of groups.get('fender'+side).children){
      if(m.material===materials.get(58))m.material=sill
    }
    const lamp=groups.get('head'+side)
    for(const k of [2,3])moveIslands(lamp,bumper,materials.get(k),b=>b.max.y<.52)
    for(const m of lamp.children)if(m.material===materials.get(8))m.material=led
  }
  for(const key of ['shell','nose','headL','headR','fenderL','fenderR','hood']){
    const hood=key==='hood'
    for(const mesh of groups.get(key).children){
      if(hood){
        // The original liner spans the entire bay in a few triangles.
        // Subdivide both surfaces before shaping them so they lift together.
        const original=mesh.geometry
        mesh.geometry=new TessellateModifier(mesh.material.userData.bodyPaint ? .026 : .079,16).modify(original)
        original.dispose()
      }
      const upper=key==='nose'&&mesh.material===materials.get(0)
      const {position:p,normal}=mesh.geometry.attributes
      for(let i=0;i<p.count;i++){
        const x=p.getX(i),z=p.getZ(i)
        // Free the V8 intake and strut towers from the donor's wide
        // inner wheel tubs. Keep their outboard seams and lower mounts.
        const w=Math.abs(z)
        if(key==='shell'&&mesh.material===materials.get(2)&&x> -1.86&&x<-.94&&w>.32&&w<.81){
          const k=smoothstep(p.getY(i),.32,.48)
          const inner=Math.min(.77,.624+.146*(w-.36)/.41)
          if(w<.77)p.setZ(i,z+Math.sign(z)*k*(inner-w))
          // The upper tub must sit below the painted apron, with room
          // over the tire. Feather back into the outer arch return.
          const y=p.getY(i)
          const roof=.675+.052*smoothstep(x,-1.755,-1.51)
          const excess=Math.max(0,y-roof)
          p.setY(i,y-.92*excess*(1-smoothstep(w,.757,.81)))
        }
        if(!hood&&x>=-1.81)continue
        const dx=(nose(x+e)-nose(x-e))/(2*e)
        const slope=hood?(rise(x+e,z)-rise(x-e,z))/(2*e):0
        const cross=hood?(rise(x,z+e)-rise(x,z-e))/(2*e):0
        p.setXYZ(i,nose(x),p.getY(i)+(hood?rise(x,z):0),z)
        // Transform the authored normals by the inverse transpose of the
        // local deformation. This preserves UV seams and sharp panel edges.
        n.fromBufferAttribute(normal,i)
        n.set((n.x-slope*n.y)/dx,n.y,n.z-cross*n.y).normalize()
        // The narrow painted bridge above the grille has unevenly
        // decimated facets. Match its highlight across the centre line.
        const y=p.getY(i)
        if(upper&&p.getX(i)<-2.14+.59*z*z&&Math.abs(z)<.346&&y>.691&&y<.74&&n.x<-.28&&n.y>.33){
          n.set(-.53+.08*smoothstep(y,.694,.74),.85,z*.78).normalize()
        }
        normal.setXYZ(i,n.x,n.y,n.z)
      }
      mesh.geometry.boundingBox=mesh.geometry.boundingSphere=null
    }
  }
  // The donor has body-coloured aftermarket extensions. Finish the front
  // splitter separately, keeping its paint out of the body colour picker.
  const splitter=bumper.children.find(m=>m.material===materials.get(58))
  if(splitter){
    const dark=materials.get(3).clone()
    dark.name='IS 500 lower lip'
    dark.color.setHex(0x191b20)
    dark.roughness=.31
    splitter.material=dark
    const p=splitter.geometry.attributes.position
    for(let i=0;i<p.count;i++){
      const y=p.getY(i)
      p.setY(i,y+.024*(1-smoothstep(y,.14,.207)))
    }
  }
  // The IS 350 mesh has paint behind the two mesh intakes. Fit dark
  // back panels between the painted recess and the diamond grille.
  const liner=material('IS corner intake recess',0x101216,.07,.78)
  const {begin,skin,finish,rod,bead}=builder(key=>groups.get(key))
  begin('nose')
  for(const s of [-1,1]){
    skin(liner,[
      [.222,.669,.793,-2.072,-1.965],
      [.262,.674,.799,-2.067,-1.956],
      [.365,.665,.802,-2.073,-1.963],
      [.420,.676,.795,-2.058,-1.974],
      [.464,.708,.780,-2.040,-1.992],
      [.501,.742,.760,-2.020,-2.009],
    ].map(([y,z0,z1,x0,x1])=>[[x0,y,s*z0],[x1,y,s*z1]]))
  }
  // Stamped metal around each upper double-wishbone damper mount. The
  // centre stays open for the damper adjuster, studs and wiring.
  begin('shell')
  const paint=materials.get(0)
  const rubber=material('Cowl and engine bay seals',0x1c1e22,.12,.61)
  for(const sign of [-1,1]){
    skin(paint,seq(40,t=>{
      const x=Math.cos(t*Math.PI*2),z=Math.sin(t*Math.PI*2)
      return [[.063,.737],[.074,.74],[.093,.737],[.117,.722],[.134,.69],[.149,.625],[.155,.5]]
        .map(([r,y])=>[-1.355+r*x,y,sign*(.5895+r*z)])
    }))
    // Painted apron tucked below the fender and the rubber edge strip.
    const apron=[[-1.738,.687],[-1.59,.752],[-1.41,.785],[-1.24,.798],[-1.07,.819]]
    skin(paint,apron.map(([x,y])=>
      [[x,y-.104,sign*.615],[x,y-.025,sign*.641],[x,y,sign*.696],[x,y-.004,sign*.793]]))
    bead(rubber,apron.map(([x,y])=>[x,y+.003,sign*.697]),.009)
  }
  rod(rubber,[-1.014,.848,-.686],[-1.014,.848,.686],.015)
  finish()
}
