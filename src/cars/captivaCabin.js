import {builder,material,seq} from './bodyKit.js'
import {moveIslands} from './fleetFit.js'

// The Captiva shell already contains the portrait stack, vents, instrument
// hood, glovebox and pedals. Keep their UVs and move the intact islands into
// the corresponding selectable assemblies, replacing the generic cockpit.
// Run only with the successfully installed donor. The fallback stays complete.
export function fitCaptivaCabin(parts){
  const get=name=>parts.find(p=>p.name===name)?.group
  const shell=get('Body shell and wheel arches')
  const dash=get('Dashboard and air vents'),cluster=get('Digital instrument cluster')
  const screen=get('Central screen and climate panel'),wheel=get('Steering wheel and intermediate shaft')
  const accelerator=get('Accelerator pedal'),brake=get('Brake pedal')
  if(!shell||!dash||!cluster||!screen||!wheel||!accelerator||!brake)return
  // Keep the native cluster and portrait stack in the Dashboard view.
  for(const [group,name] of [[cluster,'Driver instruments and cluster hood'],[screen,'Portrait display and climate controls']]){
    parts.find(p=>p.group===group).name=group.name=name
  }
  for(const group of [dash,cluster,screen,wheel,accelerator,brake]){
    for(const mesh of group.children)mesh.geometry.dispose()
    group.clear()
  }
  // Do not cut the cowl or the windshield seal. These limits are measured
  // around complete, disconnected components in the imported body.
  moveIslands(shell,dash,null,({min,max})=>
    min.x>-1.15&&max.x<-.57&&min.y>.47&&max.y<1.29&&min.z>-.665&&max.z<.665)
  for(const [pedal,lo,hi] of [[accelerator,.15,.21],[brake,.25,.42]]){
    moveIslands(dash,pedal,null,({min,max})=>min.y<.57&&max.y<.8&&min.z>lo&&max.z<hi)
  }
  moveIslands(dash,screen,null,({min,max})=>
    min.x>-.84&&max.x<-.63&&min.y>.84&&min.z>-.17&&max.z<.16)
  moveIslands(dash,cluster,null,({min,max})=>
    min.x>-.93&&min.y>1.04&&min.z>.17&&max.z<.54)
  moveIslands(dash,wheel,null,({min,max})=>
    min.x>-.9&&max.x>-.61&&min.z>.25&&max.z<.46)

  const {begin,finish,skin,box,panel,rod}=builder(group=>group)
  const soft=material('Captiva dash pad',0x282b31,.05,.64)
  const trim=material('Grained wheel leather',0x151719,.04,.66)
  const dark=material('Instrument glass',0x08121a,.19,.17)
  const satin=material('Satin aluminium',0xb5b9be,.74,.31)
  const gold=material('Bowtie inlay',0xd19b33,.62,.29)
  const needle=material('Gauge needles',0xd84230,.1,.43)
  begin(dash)
  // Continuous padded crown from the curved base of the windshield to
  // the back of the existing fascia. Its lower lip meets the knee panels.
  const cross=seq(28,t=>2*t-1)
  const rows=[[-1.31,1.059,.132],[-1.213,1.121,.106],[-1.145,1.191,.072],
    [-1.11,1.192,.072],[-1.045,1.183,.069],
    [-.905,1.16,.025],[-.855,1.156,.012],[-.819,1.127,0],[-.798,1.079,0],
    [-.783,1.02,0],[-.777,.945,0],[-.851,.769,0],[-.981,.716,0]]
  skin(soft,rows.map(([x,y,rake])=>cross.map(t=>[x+rake*t*t,y-.033*t*t,.727*t])))
  for(const side of [-1,1]){
    skin(soft,rows.map(([x,y,rake])=>[[x+rake,y-.033,.727*side],[x+rake,y-.109,.743*side]]))
  }
  box(soft,-.803,.843,-.011,.126,.365,.272,.022)
  // Carry the stack into the shifter tunnel below the climate controls.
  skin(soft,[[-.825,.746,.138],[-.739,.741,.137],[-.696,.668,.131],
    [-.647,.627,.122],[-.609,.616,.116]].map(([x,y,w])=>[
    [x,.448,-w],[x,y-.026,-w],[x,y,.016-w],[x,y,w-.016],[x,y-.026,w],[x,.448,w],
  ]))
  // The passenger-side bright strip joins the portrait surround to the vent.
  rod(satin,[-.745,1.046,-.154],[-.756,1.056,-.539],.006)
  begin(screen)
  rod(satin,[-.73,.918,.039],[-.699,.918,.039],.021,20)
  rod(trim,[-.699,.918,.039],[-.696,.918,.039],.016,20)
  begin(cluster)
  box(dark,-.823,1.132,.354,.05,.144,.307,.024)
  for(const direction of [-1,1]){
    const z=.354+.083*direction
    skin(satin,[.049,.052].map(r=>seq(32,t=>[-.794,1.134+r*Math.cos(2*Math.PI*t),z+r*Math.sin(2*Math.PI*t)])))
    rod(needle,[-.791,1.134,z],[-.791,1.147,z+.039],.0026)
  }
  begin(wheel)
  const at=(u,v,d=0)=>[-.495-.31*v+d,1.045+v,.354+u]
  rod(trim,[-.632,1.004,.354],at(0,0),.044,14)
  skin(trim,seq(44,t=>{
    const a=2*Math.PI*t
    return seq(10,u=>{
      const b=u*2*Math.PI,r=.019*Math.cos(b)
      return at((.174+r)*Math.cos(a),(.169+r)*Math.sin(a),.019*Math.sin(b))
    })
  }))
  box(trim,...at(0,0),.068,.135,.161,.03)
  for(const s of [-1,1]){
    rod(trim,at(.042*s,.002),at(.164*s,.021),.029)
    rod(trim,at(.045*s,-.031),at(.022*s,-.158),.023)
    const path=[at(.149*s,-.006,.024),at(.077*s,-.022,.031),at(.019*s,-.134,.025),at(0,-.136,.025)]
    for(let i=1;i<path.length;i++)rod(satin,path[i-1],path[i],.006)
  }
  const badge=[[-39,7],[-14,7],[-14,14],[14,14],[14,7],[46,7],
    [38,-7],[14,-7],[14,-14],[-14,-14],[-14,-7],[-46,-7]]
  panel(satin,badge,(u,v)=>at(u*.001,v*.001,.041))
  panel(gold,badge,(u,v)=>at(u*.00088,v*.0008,.042))
  finish()
}
