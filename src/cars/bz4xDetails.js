import {Group} from 'three'
import {builder,material,seq,spline} from './bodyKit.js'

// The converted 2023 Limited donor already contains the curved panoramic
// pane (material 23), but its generic blend opacity makes it look absent.
// Preserve its exact geometry and isolate it from the roof frame.
export function bz4xRoof(groups,donorGlass){
  const roof=groups.get('roof')
  const pane=roof?.children.find(mesh=>mesh.material===donorGlass)
  if(!pane)throw new Error('Missing bZ4X panoramic roof pane')
  const m=pane.material
  m.name='Tinted panoramic moonroof glass'
  m.color.setHex(0x132330)
  Object.assign(m,{metalness:.36,roughness:.11,transparent:true,opacity:.86,depthWrite:false})
  const glass=new Group()
  glass.add(pane)
  groups.set('sunroof',glass)
}

// The donor has the exterior arch lips but no complete inner tubs. Fit the
// returns from just inside those lips down to the recessed inboard wall.
// Positions are measured from the imported body and 235/50R20 axle stations.
export function bz4xWheelhouses(part){
  const {begin,skin,panel,finish}=builder(part)
  const liner=material('Moulded black wheelhouse liner',0x15171a,.025,.84)
  const radius=[
    spline([[-30,.437],[0,.42],[30,.44],[60,.455],[90,.45],[130,.46],[180,.435],[210,.45]]),
    spline([[-30,.43],[0,.425],[30,.445],[60,.46],[90,.461],[130,.455],[180,.435],[210,.46]])
  ]
  const inset=[
    spline([[-30,.845],[0,.887],[30,.906],[90,.912],[150,.907],[180,.894],[210,.845]]),
    spline([[-30,.835],[0,.872],[30,.89],[90,.902],[130,.896],[180,.87],[210,.82]])
  ]
  for(const s of [1,-1])for(let i=0;i<2;i++){
    const x=i?1.425:-1.425, y=.3715
    const side=s>0?'Driver':'Passenger',axle=i?'rear':'front'
    begin(side+' '+axle+' wheelhouse liner',[i?.42:-.42,.17,s*.92])
    const stations=seq(60,t=>-30+240*t)
    const point=(angle,r,z)=>{
      const a=angle*Math.PI/180,dy=Math.max(.23-y,r*Math.sin(a))
      // Trim the return at the sill without reducing its radial clearance.
      const dx=Math.sign(Math.cos(a))*Math.sqrt(Math.max(0,r*r-dy*dy))
      return [x+dx,y+dy,s*z]
    }
    const rows=stations.map(a=>{
      const r=radius[i](a),z=inset[i](a)
      return [point(a,r,z),point(a,r+.012,z-.045),point(a,r+.026,.655),point(a,r+.026,.623)]
    })
    skin(liner,rows)
    // The inboard tub is behind the tire's inner sidewall, not in its
    // swept volume. It closes oblique views into the opposite wheelhouse.
    const wall=[[-.59,.23],[.59,.23],[.60,.43],[.55,.72],[.40,.88],
      [.20,.96],[0,.986],[-.20,.96],[-.40,.88],[-.55,.72],[-.60,.43]]
    panel(liner,wall.map(([u,v])=>[u+x,v]),(u,v)=>[u,v,s*.623])
  }
  finish()
}
