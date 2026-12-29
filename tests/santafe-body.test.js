import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Group,Raycaster,Vector3} from 'three'
import {vehicles} from '../src/directory/vehicles.js'
import {directoryConfig} from '../src/directory/engineering.js'
import {exterior} from '../src/directory/exterior.js'
import {surfaces} from '../src/directory/santafeSections.js'

const id='santafe',config=directoryConfig(id),vehicle=vehicles[id]
const bounds=g=>new Box3().setFromObject(g,true)
const hit=(g,o,d)=>new Raycaster(new Vector3(...o),new Vector3(...d)).intersectObject(g,true)
const near=(a,b,e=.0001)=>assert.ok(Math.abs(a-b)<e,a+' vs '+b)

test('MX5a gasoline shell registers the flared door returns, windscreen and fascia joins',()=>{
  const {fx,rx,side,nose,tail,belt,sill,screen,backlight,cowl,fold,crease,width}=surfaces(config)
  for(const s of [-1,1]){
    for(const [x,face] of [[fx,nose],[rx,tail]])for(let i=0;i<=80;i++){
      const y=sill(x)+i*(belt(x)-sill(x))/80
      face(s,y).forEach((v,j)=>near(v,side(s,x,y)[j],1e-9))
    }
    screen(0,s).forEach((v,j)=>near(v,side(s,cowl,belt(cowl))[j],1e-9))
    backlight(0,s).forEach((v,j)=>near(v,side(s,rx,belt(rx))[j],1e-9))
  }
  near(nose(0,.494)[0],-2.3225)
  near(tail(0,.614)[0],2.5075)
  near(2*config.axis,2.815)
  near(2*config.trackFront,1.646)
  near(2*config.trackRear,1.656)
  near(-config.front-config.axis,.915)
  near(config.rear-config.axis,1.1)
  near(config.clearance,.178)
  for(const x of [-1.733,-1.41,-1.153,1.211,1.447,1.73]){
    const edge=fold(x)
    assert.ok(width(x,edge-.154)>width(x,edge)+.013,'flare at '+x)
  }
  assert.ok(fold(-1.08)>fold(-.816)+.223)
  assert.ok(fold(1.764)>fold(2.041)+.148)
  assert.ok(crease(1.128)>crease(-.819))
  assert.equal(vehicle.cockpit,true)
})

for(const tier of ['Low','Medium','High'])test(tier+' Santa Fe SE glass band, squared arches, H lamps and split benches',()=>{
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
  near(b.max.x-b.min.x,4.83)
  near(b.max.y,1.72)
  near(b.max.z-b.min.z,1.9)
  near(m.max.z-m.min.z,2.145)
  assert.ok(b.min.y>=config.clearance)
  const roof=material('Pressed steel roof','Metallic pearl')
  for(const z of [-.53,-.288,0,.288,.53])for(const x of [-.137,.331,.746,1.283,1.981]){
    assert.ok(hit(roof,[x,2,z],[0,-1,0])[0]?.point.y>1.59)
  }
  const names=[...parts.keys()]
  assert.ok(!names.some(n=>/fog lamp|sunroof|roof rail|captain|hitch|mirror repeater/i.test(n)))
  for(const [row,count,wide,narrow] of [[1,2],[2,3,60,40],[3,2,50,50]]){
    assert.equal(names.filter(n=>n.startsWith('Row '+row+' seat')).length,count)
    for(let j=1;j<=count;j++)material('Row '+row+' seat '+j,'Light gray woven cloth')
    assert.equal(names.filter(n=>n.endsWith('row '+row+' belt and anchor')).length,2)
    if(row===1)continue
    const l=bounds(get('Left '+wide+' percent row '+row+' seatback'))
    const r=bounds(get('Right '+narrow+' percent row '+row+' seatback'))
    near(l.min.z,r.max.z,.009)
    near((l.max.z-l.min.z)/(l.max.z-r.min.z),wide/100,.006)
  }
  get('Cargo floor and recessed pull')
  get('Liftgate threshold and striker')
  get('Scissor jack and lug wrench')
  material('Dashboard and climate controls','MX5a ccNC Lite')
  material('Upper grille and lower cooling intake','MX5a Hyper Silver grille inserts')
  material('Upper grille and lower cooling intake','SE grille lamp 92209-R6000')
  material('Rear badge and lettering','Satin rear emblems')
  const wiper=bounds(get('Concealed rear wiper and motor'))
  const glass=bounds(get('Liftgate glass'))
  assert.ok(wiper.min.y>glass.min.y+.7*(glass.max.y-glass.min.y))
  const flap=bounds(get('Fuel filler flap'))
  near((flap.max.x+flap.min.x)/2,1.58,.0005)
  near((flap.max.y+flap.min.y)/2,1.028,.0005)
  const fuel=hit(body,[1.58,1.028,1.28],[0,0,-1])[0]
  assert.equal(fuel.object.name,'Fuel filler flap')
  assert.equal(fuel.object.material.name,'Metallic pearl')
  assert.ok(fuel.face.normal.z>0)
  for(const s of [-1,1]){
    const label=s>0?'Left':'Right'
    material(label+' headlamp','Santa Fe H light guide')
    material(label+' headlamp','Santa Fe LED projector')
    material(label+' front side marker','Amber side marker')
    material(label+' rear side marker','Red side marker')
    material(label+' C pillar','Gloss black')
    material(label+' mirror','Mirror glass')
    material(label+' triangular fender insert','Gloss black')
    const glass=material(label+' front door glass','Laminated glass')
    for(const pane of ['rear door glass','rear door fixed pane','fixed quarter glass']){
      const m=material(label+' '+pane,'Rear privacy glass')
      assert.ok(m.material.opacity>glass.material.opacity)
    }
    for(const [z,y] of [[.426,.777],[.426,.845],[.542,.816],[.802,.842]]){
      const lamp=hit(body,[3,y,z*s],[-1,0,0])[0]
      assert.equal(lamp?.object.name,label+' tail lamp',[y,z*s].join('/'))
      assert.equal(lamp.object.material.name,'Red light guide')
    }
    for(const fore of [true,false]){
      const prefix=label+(fore?' front':' rear'),x=fore?-config.axis:config.axis
      const panels=[get(prefix+' door'),get(prefix+' arch molding'),get(prefix+(fore?' fender':' quarter panel'))]
      const wheelhouse=get(prefix+' inner wheelhouse'),dir=[0,0,-s]
      const crown=[]
      for(let j=-21;j<=21;j++){
        const ray=hit(wheelhouse,[x+j*.01,.747,s*1.2],dir)
        assert.ok(ray.length>0,prefix+' liner split at '+j)
        const top=hit(panels[1],[x+j*.01,.601,s*.916],[0,1,0])
        if(top[0])crown.push(top[0].point.y)
      }
      assert.ok(crown.length===43,prefix+' arch crown coverage '+crown.length)
      assert.ok(Math.max(...crown)-Math.min(...crown)<.006,prefix+' flat crown')
      const [px,y]=surfaces(config).pulls[fore?0:1]
      const eye=[px,y,s*1.31]
      assert.ok(hit(get(prefix+' handle'),eye,dir)[0].distance<hit(panels[0],eye,dir)[0].distance)
      for(let i=0;i<=60;i++){
        const a=Math.PI*i/60
        const o=[x+config.tire*Math.cos(a),config.tire*(1+Math.sin(a)),s*1.243]
        for(const g of panels)assert.equal(hit(g,o,dir).length,0,g.name+' covers tire')
      }
    }
  }
  for(const z of [-.554,-.51,-.285,0,.285,.51,.554])for(let j=0;j<=16;j++){
    const eye=[3,.591+.038*j,z],ray=[-1,0,0]
    const skin=hit(body,eye,ray)[0],lining=hit(cab,eye,ray)[0]
    assert.ok(skin&&(!lining||skin.distance<lining.distance),'exposed cargo at '+eye)
  }
})
