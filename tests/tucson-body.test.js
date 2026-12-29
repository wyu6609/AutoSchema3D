import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Group,Raycaster,Vector3} from 'three'
import {vehicles} from '../src/directory/vehicles.js'
import {directoryConfig} from '../src/directory/engineering.js'
import {exterior} from '../src/directory/exterior.js'
import {surfaces} from '../src/directory/tucsonSections.js'

const id='tucson',config=directoryConfig(id),vehicle=vehicles[id]
const bounds=g=>new Box3().setFromObject(g,true)
const hit=(g,o,d)=>new Raycaster(new Vector3(...o),new Vector3(...d)).intersectObject(g,true)
const near=(a,b,e=.0001)=>assert.ok(Math.abs(a-b)<e,a+' vs '+b)

test('NX4a SE LWB bumper offsets, panel returns and folded door surfaces',()=>{
  const {fx,rx,nose,tail,side,cowl,screen,backlight,belt,sill,crease,width}=surfaces(config)
  for(const s of [-1,1]){
    for(const [x,face] of [[fx,nose],[rx,tail]])for(let i=0;i<=80;i++){
      const y=sill(x)+i*(belt(x)-sill(x))/80
      face(s,y).forEach((v,j)=>near(v,side(s,x,y)[j],1e-9))
    }
    screen(0,s).forEach((v,j)=>near(v,side(s,cowl,belt(cowl))[j],1e-9))
    backlight(0,s).forEach((v,j)=>near(v,side(s,rx,belt(rx))[j],1e-9))
  }
  near(nose(0,.444)[0],-2.2725)
  near(tail(0,.579)[0],2.3575)
  near(config.clearance,.18)
  near(config.axis,1.3775)
  near(config.trackFront,.81)
  near(config.trackRear,.8135)
  near(config.tire,.36865)
  assert.equal(vehicle.cockpit,true)
  assert.ok(belt(cowl)<belt(0)&&belt(0)<belt(1.32))
  for(const x of [-.533,-.197,.545,.843]){
    assert.ok(width(x,crease(x))>width(x,crease(x)-.067)+.023)
  }
})

for(const tier of ['Low','Medium','High'])test(tier+' Tucson SE lighting, arch apertures, cargo bay and seat split',()=>{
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
  near(b.max.x-b.min.x,4.63)
  near(b.max.y,1.665)
  near(b.max.z-b.min.z,1.865)
  near(m.max.z-m.min.z,2.13)
  assert.ok(b.min.y>=config.clearance)
  const roof=material('Steel roof','Metallic pearl')
  for(const z of [-.514,0,.514])for(const x of [-.09,.337,.749,1.153,1.612]){
    assert.ok(hit(roof,[x,2,z],[0,-1,0])[0]?.point.y>1.532)
  }
  const names=[...parts.keys()]
  assert.ok(!names.some(n=>/moonroof|sunroof|roof rail|hybrid|fog lamp|Row 3/i.test(n)))
  for(const [row,count] of [[1,2],[2,3]]){
    assert.equal(names.filter(n=>n.startsWith('Row '+row+' seat')).length,count)
    for(let j=1;j<=count;j++){
      const seat='Row '+row+' seat '+j
      material(seat,'SE woven inserts')
    }
  }
  const wide=bounds(get('60 percent rear seatback hinge frame'))
  const narrow=bounds(get('40 percent rear seatback hinge frame'))
  near((wide.max.z-wide.min.z)/(narrow.max.z-narrow.min.z),1.5,.002)
  assert.ok(wide.max.z<narrow.min.z)
  material('Console and selector','NX4a console pockets')
  material('Dashboard and climate controls','Tucson blue display')
  material('Upper grille and lower cooling intake','SE folded grille facets')
  material('Rear glass emblem','Bright rear emblem')
  assert.ok(bounds(get('Fuel filler flap')).min.z>.851)
  assert.ok(bounds(get('Concealed rear wiper and motor')).max.y>1.45)
  near(hit(get('Carpeted load floor and pull'),[1.68,1.4,.21],[0,-1,0])[0].point.y,.73)
  for(const s of [-1,1]){
    const label=s>0?'Left':'Right'
    material(label+' headlamp','SE stacked reflectors')
    const led=material(label+' headlamp','SE LED prisms')
    for(const [z,y] of [[.577,.901],[.753,.918],[.541,.813],[.497,.738],[.473,.665]]){
      assert.ok(hit(led,[-3,y,s*z],[1,0,0]).length,'unlit segment at '+[z,y])
    }
    assert.equal(hit(led,[-3,.87,s*.31],[1,0,0]).length,0)
    material(label+' headlamp','Tucson amber wing')
    material(label+' mirror','Mirror glass')
    material(label+' front door glass','Laminated glass')
    material(label+' rear door glass','Tinted safety glass')
    material(label+' fixed quarter glass','Tinted safety glass')
    material(label+' silver roof blade','Satin silver')
    material(label+' twin rear reflectors','Side reflector')
    const lower=material('Rear bumper lamps and satin strip','Clear bumper optic')
    const inner=material('Liftgate combination lamp','Red tail lens')
    const outer=material(label+' tail lamp','Red tail lens')
    for(const [group,z,y] of [[lower,.77,.559],[inner,.598,.998],[outer,.811,1.049]]){
      assert.ok(hit(group,[3,y,z*s],[-1,0,0]).length,group.name+' '+[z,y])
    }
    for(const fore of [true,false]){
      const prefix=label+(fore?' front':' rear'),x=fore?-config.axis:config.axis
      const panels=[get(prefix+' door'),get(prefix+' arch molding'),get(prefix+(fore?' fender':' quarter panel'))]
      const [px,y]=surfaces(config).pulls[fore?0:1]
      const eye=[px,y,s*1.31],dir=[0,0,-s]
      assert.ok(hit(get(prefix+' handle'),eye,dir)[0].distance<hit(panels[0],eye,dir)[0].distance)
      for(let i=0;i<=60;i++){
        const a=Math.PI*i/60
        const o=[x+config.tire*Math.cos(a),config.tire*(1+Math.sin(a)),s*1.243]
        for(const g of panels)assert.equal(hit(g,o,dir).length,0,g.name+' covers tire')
      }
    }
  }
  for(const z of [-.58,-.54,-.285,0,.285,.54,.58])for(let j=0;j<=16;j++){
    const eye=[3,.586+.032*j,z],ray=[-1,0,0]
    const skin=hit(body,eye,ray)[0],lining=hit(cab,eye,ray)[0]
    assert.ok(skin&&(!lining||skin.distance<lining.distance),'exposed interior at '+eye)
  }
})
