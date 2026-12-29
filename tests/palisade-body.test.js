import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Group,Raycaster,Vector3} from 'three'
import {vehicles} from '../src/directory/vehicles.js'
import {directoryConfig} from '../src/directory/engineering.js'
import {exterior} from '../src/directory/exterior.js'
import {surfaces} from '../src/directory/palisadeSections.js'

const id='palisade',config=directoryConfig(id),vehicle=vehicles[id]
const bounds=g=>new Box3().setFromObject(g,true)
const hit=(g,o,d)=>new Raycaster(new Vector3(...o),new Vector3(...d)).intersectObject(g,true)
const near=(a,b,e=.0001)=>assert.ok(Math.abs(a-b)<e,a+' vs '+b)

test('LX2 PE ties the bumper, cowl, backlight and door pressings to the US shell',()=>{
  const {fx,rx,side,sill,nose,tail,belt,screen,backlight,cowl,ledge,returnLine,crease,width}=surfaces(config)
  for(const s of [-1,1]){
    for(const [x,face] of [[fx,nose],[rx,tail]])for(let i=0;i<=80;i++){
      const y=sill(x)+i*(belt(x)-sill(x))/80
      face(s,y).forEach((v,j)=>near(v,side(s,x,y)[j],1e-9))
    }
    screen(0,s).forEach((v,j)=>near(v,side(s,cowl,belt(cowl))[j],1e-9))
    backlight(0,s).forEach((v,j)=>near(v,side(s,rx,belt(rx))[j],1e-9))
  }
  near(nose(0,.403)[0],-2.415)
  near(tail(0,.697)[0],2.58)
  near(2*config.axis,2.9)
  near(2*config.trackFront,1.708)
  near(2*config.trackRear,1.716)
  near(-config.front-config.axis,.965)
  near(config.rear-config.axis,1.13)
  near(config.clearance,.201)
  for(const x of [-.334,.137,.464,.731]){
    const ridge=crease(x),recess=ledge(x)
    assert.ok(ridge>recess&&recess>returnLine(x))
    assert.ok(width(x,ridge)>width(x,ridge-.023)+.007)
    assert.ok(width(x,recess)<width(x,recess+.023)-.007)
    assert.ok(width(x,recess)<width(x,returnLine(x))-.034)
  }
  near(ledge(.879),returnLine(.879))
})

for(const tier of ['Low','Medium','High'])test(tier+' Palisade SE body, eight seats, split benches and bulb lamps',()=>{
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
  near(b.max.x-b.min.x,4.995)
  near(b.max.y,1.75)
  near(b.max.z-b.min.z,1.975)
  near(m.max.z-m.min.z,2.213)
  assert.ok(b.min.y>=config.clearance)
  const roof=material('Solid roof and longitudinal ribs','Metallic pearl')
  for(const z of [-.47,-.212,0,.212,.47])for(const x of [-.141,.206,.638,1.117,1.494,2.011]){
    assert.ok(hit(roof,[x,2,z],[0,-1,0])[0]?.point.y>1.592)
  }
  const names=[...parts.keys()]
  assert.ok(!names.some(n=>/fog lamp|moonroof|sunroof|roof rail|hitch|captain/i.test(n)))
  for(const [row,count] of [[1,2],[2,3],[3,3]]){
    assert.equal(names.filter(n=>n.startsWith('Row '+row+' seat')).length,count)
    for(let j=1;j<=count;j++)material('Row '+row+' seat '+j,'Gray woven cloth')
    assert.equal(names.filter(n=>n.endsWith('row '+row+' belt and anchor')).length,2)
    if(row===1)continue
    const wide=bounds(get('Left 60 percent row '+row+' seatback'))
    const narrow=bounds(get('Right 40 percent row '+row+' seatback'))
    near(wide.min.z,narrow.max.z)
    near((wide.max.z-wide.min.z)/(wide.max.z-narrow.min.z),.6,.002)
  }
  get('Cargo well and jack tray')
  get('Scissor jack and lug wrench')
  get('Cargo deck and recessed pull')
  material('Steering wheel and tilt column','Palisade SE urethane')
  material('Dashboard and climate controls','Palisade map')
  material('Upper grille and lower cooling intake','LX2 satin grille tiles')
  material('Rear badge and lettering','Bright emblem')
  const flap=bounds(get('Fuel filler flap'))
  near((flap.max.x+flap.min.x)/2,1.642,.0005)
  near((flap.max.y+flap.min.y)/2,1.056,.0005)
  const fuel=hit(body,[1.642,1.056,1.25],[0,0,-1])[0]
  assert.equal(fuel.object.name,'Fuel filler flap')
  assert.equal(fuel.object.material.name,'Metallic pearl')
  assert.ok(fuel.face.normal.z>0)
  for(const s of [-1,1]){
    const label=s>0?'Left':'Right'
    material(label+' headlamp','LX2 upper running lamp')
    material(label+' fender reflector','Amber side marker')
    material(label+' painted C pillar','Metallic pearl')
    material(label+' mirror','Mirror glass')
    material(label+' mirror','Mirror repeater')
    const glass=material(label+' front door glass','Laminated glass')
    for(const pane of ['rear door glass','fixed quarter glass']){
      const m=material(label+' '+pane,'Rear privacy glass')
      assert.ok(m.material.opacity>glass.material.opacity)
    }
    for(const [z,y,finish] of [[.754,1,'Satin lamp insert'],[.844,.87,'Clear reflector'],
      [.844,1,'Red bulb lens'],[.844,1.127,'Red bulb lens']]){
      assert.equal(hit(body,[3,y,z*s],[-1,0,0])[0]?.object.material.name,finish,[y,z*s].join('/'))
    }
    for(const fore of [true,false]){
      const prefix=label+(fore?' front':' rear'),x=fore?-config.axis:config.axis
      const panels=[get(prefix+' door'),get(prefix+' arch molding'),get(prefix+(fore?' fender':' quarter panel'))]
      const wheelhouse=get(prefix+' inner wheelhouse')
      for(let j=-22;j<=22;j++){
        const ray=hit(wheelhouse,[x+j*.01,.757,s*1.2],[0,0,-s])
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
  for(const z of [-.584,-.517,-.286,0,.286,.517,.584])for(let j=0;j<=16;j++){
    const eye=[3,.578+.036*j,z],ray=[-1,0,0]
    const skin=hit(body,eye,ray)[0],lining=hit(cab,eye,ray)[0]
    assert.ok(skin&&(!lining||skin.distance<lining.distance),'exposed cargo at '+eye)
  }
})
