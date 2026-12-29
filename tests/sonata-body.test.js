import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Group,Raycaster,Vector3} from 'three'
import {vehicles} from '../src/directory/vehicles.js'
import {directoryConfig} from '../src/directory/engineering.js'
import {exterior} from '../src/directory/exterior.js'
import {surfaces} from '../src/directory/sonataSections.js'

const id='sonata',config=directoryConfig(id),vehicle=vehicles[id]
const bounds=g=>new Box3().setFromObject(g,true)
const hit=(g,o,d)=>new Raycaster(new Vector3(...o),new Vector3(...d)).intersectObject(g,true)
const near=(a,b,e=.0001)=>assert.ok(Math.abs(a-b)<e,a+' vs '+b)

test('DN8 PE gas SEL axle split, cowl, returns and pressed highlights',()=>{
  const {fx,rx,nose,tail,side,cowl,screen,backlight,belt,sill,crease,lower,width}=surfaces(config)
  for(const s of [-1,1]){
    for(const [x,face] of [[fx,nose],[rx,tail]])for(let i=0;i<=80;i++){
      const y=sill(x)+i*(belt(x)-sill(x))/80
      face(s,y).forEach((v,j)=>near(v,side(s,x,y)[j],1e-9))
    }
    screen(0,s).forEach((v,j)=>near(v,side(s,cowl,belt(cowl))[j],1e-9))
    backlight(0,s).forEach((v,j)=>near(v,side(s,rx,belt(rx))[j],1e-9))
  }
  near(nose(0,.336)[0],-2.37)
  near(tail(0,.545)[0],2.54)
  near(config.clearance,.135)
  near(config.axis,1.42)
  near(config.trackFront,.8115)
  near(config.trackRear,.815)
  near(config.tire,.33415)
  assert.equal(vehicle.cockpit,true)
  assert.ok(belt(cowl)<belt(0)&&belt(0)<belt(1.32))
  for(const x of [-.533,-.197,.545,.843]){
    assert.ok(width(x,crease(x))>width(x,crease(x)-.104)+.01)
    assert.ok(width(x,lower(x))>width(x,lower(x)+.05)+.009)
  }
})

for(const tier of ['Low','Medium','High'])test(tier+' Sonata SEL face, flanks, 60/40 seats and rear optics',()=>{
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
  near(b.max.x-b.min.x,4.91)
  near(b.max.y,1.445)
  near(b.max.z-b.min.z,1.86)
  near(m.max.z-m.min.z,2.055)
  assert.ok(b.min.y>=config.clearance)
  const roof=material('Steel roof','Metallic pearl')
  for(const z of [-.514,0,.514])for(const x of [-.115,.354,.785,.928]){
    assert.ok(hit(roof,[x,2,z],[0,-1,0])[0]?.point.y>1.301)
  }
  const names=[...parts.keys()]
  assert.ok(!names.some(n=>/moonroof|sunroof|roof rail|hybrid|fog lamp|Row 3/i.test(n)))
  for(const [row,count] of [[1,2],[2,3]]){
    assert.equal(names.filter(n=>n.startsWith('Row '+row+' seat')).length,count)
    for(let j=1;j<=count;j++){
      const seat='Row '+row+' seat '+j
      material(seat,'SEL cloth inserts')
      if(row!==2||j!==2)material(seat,'Woven silver stripe')
    }
  }
  const wide=bounds(get('60 percent rear seatback hinge frame'))
  const narrow=bounds(get('40 percent rear seatback hinge frame'))
  near((wide.max.z-wide.min.z)/(narrow.max.z-narrow.min.z),1.5,.002)
  assert.ok(wide.max.z<narrow.min.z)
  material('Console and selector','DN8 console pockets')
  material('Steering wheel and tilt column','Sonata SEL urethane')
  for(const colour of ['blue','bronze'])material('Dashboard and climate controls','Sonata '+colour+' display')
  material('Upper grille and lower cooling intake','DN8 diamond grille')
  material('Rear badge and lettering','Satin rear emblem')
  assert.ok(bounds(get('Fuel filler flap')).min.z>.851)
  const center=hit(body,[-3,.706,0],[1,0,0])[0]
  assert.ok(center&&center.object.material.name!=='Sonata outer LED guides')
  for(const s of [-1,1]){
    const label=s>0?'Left':'Right'
    material(label+' headlamp','Sonata projector cups')
    const led=material(label+' headlamp','Sonata outer LED guides')
    const limits=bounds(led)
    near(s>0?limits.min.z:-limits.max.z,.421,.005)
    assert.ok(hit(led,[-3,.706,s*.498],[1,0,0]).length)
    material(label+' headlamp','Sonata signal element')
    material(label+' mirror','Mirror glass')
    material(label+' front door glass','Laminated glass')
    material(label+' rear door glass','Tinted safety glass')
    material(label+' fixed quarter glass','Tinted safety glass')
    const reverse=material('Trunk lamp and reversing lenses','Reverse lens')
    assert.ok(hit(reverse,[3,.856,.501*s],[-1,0,0]).length)
    for(const [z,y] of [[.231,.904],[.681,.909]]){
      assert.equal(hit(body,[3,y,z*s],[-1,0,0])[0]?.object.material.name,'Red guide')
    }
    for(const fore of [true,false]){
      const prefix=label+(fore?' front':' rear'),x=fore?-config.axis:config.axis
      const panels=[get(prefix+' door'),get(prefix+' arch pressing'),get(prefix+(fore?' fender':' quarter panel'))]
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
    const eye=[3,.58+.02625*j,z],ray=[-1,0,0]
    const skin=hit(body,eye,ray)[0],lining=hit(cab,eye,ray)[0]
    assert.ok(skin&&(!lining||skin.distance<lining.distance),'exposed interior at '+eye)
  }
})
