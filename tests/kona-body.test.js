import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Group,Raycaster,Vector3} from 'three'
import {vehicles} from '../src/directory/vehicles.js'
import {directoryConfig} from '../src/directory/engineering.js'
import {exterior} from '../src/directory/exterior.js'
import {surfaces} from '../src/directory/konaSections.js'

const id='kona',config=directoryConfig(id),vehicle=vehicles[id]
const bounds=g=>new Box3().setFromObject(g,true)
const hit=(g,o,d)=>new Raycaster(new Vector3(...o),new Vector3(...d)).intersectObject(g,true)
const near=(a,b,e=.0001)=>assert.ok(Math.abs(a-b)<e,a+' vs '+b)

test('SX2 joins both bumper returns and swept glazing to the door shoulders',()=>{
  const {fx,rx,nose,tail,side,cowl,screen,backlight,belt,sill,crease,blade,skirt,width}=surfaces(config)
  for(const s of [-1,1]){
    for(const [x,face] of [[fx,nose],[rx,tail]])for(let i=0;i<=80;i++){
      const y=sill(x)+i*(belt(x)-sill(x))/80
      face(s,y).forEach((v,j)=>near(v,side(s,x,y)[j],1e-9))
    }
    screen(0,s).forEach((v,j)=>near(v,side(s,cowl,belt(cowl))[j],1e-9))
    backlight(0,s).forEach((v,j)=>near(v,side(s,rx,belt(rx))[j],1e-9))
  }
  near(nose(0,.346)[0],-2.19)
  near(tail(0,.528)[0],2.16)
  near(config.clearance,.17)
  near(-config.front-config.axis,.86)
  near(config.rear-config.axis,.83)
  for(const v of [-.7,-.5,0,.5,.7])near(backlight(0,v)[2],v,1e-7)
  // The wedge rises toward the rear handle, with a true fold across
  // the center shut line and another ridge above it.
  for(const x of [-.26,.018,.222,.467]){
    const y=blade(x)
    assert.ok(crease(x)>y&&y>skirt(x))
    assert.ok(width(x,y)-Math.max(width(x,y-.026),width(x,y+.026))>.0008)
    assert.ok(width(x,crease(x))>width(x,y))
  }
})

for(const tier of ['Low','Medium','High'])test(tier+' Kona SE envelope, cloth bench, compound arches and lamp apertures',()=>{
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
  near(b.max.x-b.min.x,4.35)
  near(b.max.y,1.58)
  near(b.max.z-b.min.z,1.825)
  near(m.max.z-m.min.z,2.1)
  assert.ok(b.min.y>=config.clearance)
  const roof=material('Solid steel roof','Metallic pearl')
  for(const z of [-.32,0,.32])for(const x of [-.144,.127,.489,.803,1.139,1.331]){
    assert.ok(hit(roof,[x,2,z],[0,-1,0])[0]?.point.y>1.44)
  }
  const names=[...parts.keys()]
  assert.ok(!names.some(n=>/fog lamp|moonroof|sunroof|roof rail|hitch|Row 3/i.test(n)))
  for(const [row,count] of [[1,2],[2,3]]){
    assert.equal(names.filter(n=>n.startsWith('Row '+row+' seat')).length,count)
    for(let j=1;j<=count;j++)material('Row '+row+' seat '+j,'SE woven insert')
  }
  const wide=bounds(get('Left 60 percent rear seatback'))
  const narrow=bounds(get('Right 40 percent rear seatback'))
  near(wide.min.z,narrow.max.z)
  near((wide.max.z-wide.min.z)/(wide.max.z-narrow.min.z),.6,.002)
  get('Rear center seat and folding armrest')
  get('Dual-level load floor and handle')
  material('Console and selector','Kona cable shift boot')
  material('Steering wheel and tilt column','Kona SE urethane')
  material('Dashboard and climate controls','Kona 4.2 instrument panel')
  material('Upper grille and lower cooling intake','SX2 shutter blades')
  material('Rear badge and lettering','Satin emblem')
  const flap=bounds(get('Fuel filler flap'))
  near((flap.max.x+flap.min.x)/2,1.42,.0005)
  near((flap.max.y+flap.min.y)/2,1.07,.0005)
  const door=hit(body,[1.42,1.07,1.25],[0,0,-1])[0]
  assert.equal(door.object.name,'Fuel filler flap')
  assert.ok(door.point.z>.86)
  for(const s of [-1,1]){
    const label=s>0?'Left':'Right'
    material(label+' headlamp','Kona SE projector optics')
    material(label+' headlamp','Kona marker reflector')
    material(label+' C pillar','Gloss black')
    material(label+' mirror','Mirror glass')
    const glass=material(label+' front door glass','Laminated glass')
    for(const pane of ['rear door glass','fixed quarter glass']){
      const m=material(label+' '+pane,'Tinted safety glass')
      assert.equal(m.material.opacity,glass.material.opacity)
    }
    // The SE has two DRLs and a continuous rear light guide. Verify the
    // visible lenses in the assembled body, including the low turn lamps.
    for(const z of [0,.27,.48,.6]){
      const surface=hit(body,[-3,.869,z*s],[1,0,0])[0]
      assert.equal(surface.object.material.name==='Kona partial LED ribbon',z>.4)
    }
    for(const [z,y,finish] of [[0,1.078,'LED light guide'],[.623,1.078,'LED light guide'],
      [.802,1.078,'LED light guide'],[.802,.789,'LED light guide'],[.802,.59,'Clear reflector']]){
      assert.equal(hit(body,[3,y,z*s],[-1,0,0])[0]?.object.material.name,finish,[y,z*s].join('/'))
    }
    for(const y of [.302,.353,.405]){
      const lining=hit(get(label+' rear inner wheelhouse'),[.95,y,s*1.2],[0,0,-s])[0]
      assert.ok(lining&&s*lining.point.z>.7,'liner above trailing-arm bracket')
    }
    for(const fore of [true,false]){
      const prefix=label+(fore?' front':' rear'),x=fore?-config.axis:config.axis
      const panels=[get(prefix+' door'),get(prefix+' arch molding'),get(prefix+(fore?' fender':' quarter panel'))]
      const wheelhouse=get(prefix+' inner wheelhouse')
      for(let j=-22;j<=22;j++){
        const ray=hit(wheelhouse,[x+j*.01,.658,s*1.2],[0,0,-s])
        assert.ok(ray.length>0,prefix+' liner split at '+j)
      }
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
    assert.ok(skin&&(!lining||skin.distance<lining.distance),'exposed cargo at '+eye)
  }
})
