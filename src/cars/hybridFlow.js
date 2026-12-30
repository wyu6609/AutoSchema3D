import * as T from 'three'

// US 2026 Sport Touring FDU reduction ratios. The direct-drive chapter
// is highway lock-up. Only the free-running motor speed is illustrative.
export const crvRatio={motor:2.231,low:1.409,high:.708,final:4.438}
export const crvMotorRate=phase=>phase==='low'?crvRatio.motor/crvRatio.low
  :phase==='direct'?crvRatio.motor/crvRatio.high:1.62

// One shared centreline keeps animated current on the physical HV loom.
export const crvCable=[[1.437,.704,-.164],[1.409,.703,-.305],[1.379,.684,-.318],
  [1.264,.6,-.291],[1.123,.401,-.255],[1.078,.297,-.258],
  [1.025,.25,-.432],[.974,.239,-.521],[.76,.252,-.521],[.476,.285,-.521],
  [-.094,.294,-.521],[-.278,.304,-.417],[-.321,.307,-.284],[-.339,.366,-.141],
  [-.389,.377,-.016],[-.451,.372,.115],[-.734,.303,.154],[-.921,.32,.192],
  [-1.136,.357,.211],[-1.135,.609,.29],[-1.23,.71,.306]]

// Points follow the high-voltage cable, inverter and drive-unit terminals.
// Blue for power delivery, green for recuperation, amber for mechanical drive.
export function flow(scene) {
  const group=new T.Group()
  scene.add(group)
  const battery=[...crvCable,[-1.43,.757,.264]]
  const motor=[[-1.36,.646,.30],[-1.36,.529,.308]]
  const drive=[[-1.435,.425,.198],[-1.31,.371,.16],[-1.35,.371,.50],[-1.35,.371,.804]]
  const routes={
    ev:[...battery,...motor,...drive],
    regen:[...drive].reverse().concat([...motor].reverse(),[...battery].reverse()),
    series:[[-1.553,.62,-.182],[-1.553,.462,.308],[-1.553,.646,.30],battery.at(-1),...motor,...drive],
    // The low and highway drive pairs lie in different transverse planes.
    low:[[-1.553,.462,-.182],[-1.553,.462,.132],[-1.435,.425,.132],...drive],
    direct:[[-1.553,.462,-.182],[-1.553,.462,.071],[-1.435,.425,.071],...drive],
  }
  for(const [key,points] of Object.entries(routes)){
    routes[key]=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)))
  }
  const geometry=new T.SphereGeometry(.033,10,8)
  const material=new T.MeshBasicMaterial({depthTest:false,depthWrite:false,transparent:true,toneMapped:false})
  for(let i=0;i<12;i++){
    const bead=new T.Mesh(geometry,material)
    bead.renderOrder=100
    group.add(bead)
  }
  group.visible=false
  return {
    show(mode,t=0){
      const route=routes[mode]
      group.visible=!!route
      if(!route)return
      const lock=mode==='direct'||mode==='low'
      material.color.setHex(mode==='regen'?0x00da86:lock?0xffa117:0x008ff5)
      const count=lock?5:mode==='series'?8:12
      for(const [i,bead] of group.children.entries()){
        bead.visible=i<count
        if(bead.visible)route.getPointAt((t*.36+i/count)%1,bead.position)
      }
    },
    dispose(){material.dispose();geometry.dispose();group.removeFromParent()},
  }
}
