import * as T from 'three'

// Points follow the high-voltage cable, inverter and drive-unit terminals.
// Blue for power delivery, green for recuperation, amber for mechanical drive.
export function flow(scene) {
  const group=new T.Group()
  scene.add(group)
  const battery=[[1.51,.71,.363],[1.414,.682,.363],[1.24,.594,.411],[.982,.368,.432],[.781,.326,.416],
    [-.751,.326,.416],[-1.079,.393,.416],[-1.154,.606,.352],[-1.23,.71,.306],[-1.43,.757,.264]]
  const motor=[[-1.36,.646,.30],[-1.36,.529,.308]]
  const drive=[[-1.31,.371,.16],[-1.35,.371,.50],[-1.35,.371,.804]]
  const routes={
    ev:[...battery,...motor,...drive],
    regen:[...drive].reverse().concat([...motor].reverse(),[...battery].reverse()),
    series:[[-1.553,.62,-.182],[-1.553,.462,.308],[-1.553,.646,.30],battery.at(-1),...motor,...drive],
    direct:[[-1.553,.46,-.182],[-1.553,.462,.135],...drive],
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
      material.color.setHex(mode==='regen'?0x00da86:mode==='direct'?0xffa117:0x008ff5)
      const count=mode==='direct'?5:mode==='series'?8:12
      for(const [i,bead] of group.children.entries()){
        bead.visible=i<count
        if(bead.visible)route.getPointAt((t*.36+i/count)%1,bead.position)
      }
    },
    dispose(){material.dispose();geometry.dispose();group.removeFromParent()},
  }
}
