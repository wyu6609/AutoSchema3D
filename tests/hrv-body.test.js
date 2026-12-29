import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Group,Raycaster,Vector3} from 'three'
import {vehicles} from '../src/directory/vehicles.js'
import {directoryConfig} from '../src/directory/engineering.js'
import {exterior} from '../src/directory/exterior.js'
import {surfaces} from '../src/directory/hrvSections.js'

const id='hrv',config=directoryConfig(id),vehicle=vehicles[id]
const bounds=g=>new Box3().setFromObject(g,true)
const hit=(g,o,d)=>new Raycaster(new Vector3(...o),new Vector3(...d)).intersectObject(g,true)
const near=(a,b,e=.0001)=>assert.ok(Math.abs(a-b)<e,a+' vs '+b)

test('RZ1H3 wheelbase, tracks and overhang estimate register to the US LX body',()=>{
  near(config.axis,1.32715)
  near(config.trackFront,.79502)
  near(config.trackRear,.80264)
  near(config.clearance,.1778)
  near(-config.front-config.axis,1.91262*980/1915)
  near(config.rear-config.axis,1.91262*935/1915)
  const {fx,rx,nose,tail,side,cowl,screen,backlight,belt}=surfaces(config)
  for(const s of [-1,1]){
    for(const [x,face,base] of [[fx,nose,.253],[rx,tail,.298]]){
      for(let i=0;i<=60;i++){
        const y=base+i*(belt(x)-base)/60
        face(s,y).forEach((v,j)=>near(v,side(s,x,y)[j],1e-9))
      }
    }
    screen(0,s).forEach((v,j)=>near(v,side(s,cowl,belt(cowl))[j],1e-9))
    backlight(0,s).forEach((v,j)=>near(v,side(s,rx,belt(rx))[j],1e-9))
  }
  near(nose(0,.476)[0],config.front)
  near(tail(0,.537)[0],config.rear)
})

for(const tier of ['Low','High'])test(tier+' HR-V LX glass, apertures, trim and cargo lining',()=>{
  const parts=new Map(),body=new Group(),cab=new Group(),mirrors=new Group()
  exterior({id,config,vehicle,profile:{tier},part(name,system,offset){
    assert.ok(!parts.has(name),name)
    assert.ok(offset.every(Number.isFinite),name)
    const group=new Group()
    group.name=name
    parts.set(name,group)
    if(system==='cab')cab.add(group)
    else if(system==='body')(/ mirror$/.test(name)?mirrors:body).add(group)
    return group
  }})
  const get=name=>{
    const g=parts.get(name)
    assert.ok(g?.children.length,name)
    return g
  }
  const material=(name,mat)=>{
    const mesh=get(name).children.find(o=>o.material.name===mat)
    assert.ok(mesh,name+' / '+mat)
    return mesh
  }
  for(const g of parts.values()){
    for(const m of get(g.name).children){
      for(const attr of ['position','normal'])assert.ok(m.geometry.attributes[attr].array.every(Number.isFinite),g.name)
    }
  }
  const b=bounds(body),m=bounds(mirrors)
  near(b.min.x,config.front)
  near(b.max.x,config.rear)
  near(b.max.x-b.min.x,4.56692)
  near(b.max.y,1.61036)
  near(b.max.z-b.min.z,1.83896)
  assert.ok(b.min.y>=config.clearance)
  near(m.max.z-m.min.z,2.0885,.0002)
  const roof=material('Laser-brazed roof','Metallic pearl')
  for(const x of [-.02,.193,.582,.875,1.202,1.414])for(const z of [-.54,0,.54]){
    const [ray]=hit(roof,[x,2,z],[0,-1,0])
    assert.ok(ray&&ray.point.y>1.44,'solid steel roof')
  }
  const hood=material('Hood','Metallic pearl')
  for(const z of [-.319,0,.319]){
    const heights=[-2.11,-1.928,-1.681,-1.374,-1.112].map(x=>hit(hood,[x,1.4,z],[0,-1,0])[0].point.y)
    assert.ok(heights.slice(1).every((h,i)=>h>heights[i]),'hood leading edge')
  }
  const cells=material('Upper grille and lower cooling intake','LX graphite honeycomb')
  const grid=bounds(cells)
  assert.ok(grid.max.y<.83&&grid.min.y<.608)
  assert.ok(bounds(get('Fuel filler flap')).min.z>.83)
  get('Console and selector')
  get('Steering wheel and tilt column')
  get('Dashboard and climate controls')
  for(const s of [-1,1]){
    const label=s>0?'Left':'Right'
    const wrap=bounds(material(label+' tail lamp','Red LED light guide'))
    assert.ok(wrap.max.y>1&&wrap.min.y<.99)
    material(label+' tail lamp','Clear rear lens')
    material(label+' headlamp','HR-V LED light guide')
    const marker=material(label+' headlamp','HR-V side marker')
    assert.ok(bounds(marker).max.x> -1.775)
    for(const name of ['front door glass','rear door glass','fixed quarter light']){
      const g=material(label+' '+name,'Clear green glass')
      assert.equal(g.material,material('Windshield','Clear green glass').material)
    }
    assert.ok(bounds(get(label+' rear door')).max.x<config.axis)
    assert.ok(bounds(get(label+' rear door')).max.x>config.axis-.15)
    for(const fore of [true,false]){
      const prefix=label+(fore?' front':' rear'),x=fore?-config.axis:config.axis
      const panels=[get(prefix+' door'),get(prefix+' arch molding'),get(prefix+(fore?' fender':' quarter panel'))]
      for(let i=0;i<=30;i++){
        const a=Math.PI*i/30
        const o=[x+config.tire*Math.cos(a),config.tire*(1+Math.sin(a)),s*1.205]
        for(const g of panels)assert.equal(hit(g,o,[0,0,-s]).length,0,g.name+' covers tire')
      }
    }
  }
  // The cargo deck and jack access once poked through either side of the hatch.
  for(const z of [-.599,-.47,-.285,0,.285,.47,.599])for(let j=0;j<=16;j++){
    const eye=[3,.651+.026*j,z],ray=[-1,0,0]
    const skin=hit(body,eye,ray)[0],lining=hit(cab,eye,ray)[0]
    assert.ok(skin&&(!lining||skin.distance<lining.distance),'cargo at '+eye)
  }
})
