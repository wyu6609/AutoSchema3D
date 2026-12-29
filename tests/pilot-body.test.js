import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Group,Raycaster,Vector3} from 'three'
import {vehicles} from '../src/directory/vehicles.js'
import {directoryConfig} from '../src/directory/engineering.js'
import {exterior} from '../src/directory/exterior.js'
import {performanceMotor} from '../src/cars/performanceMotor.js'
import {surfaces} from '../src/directory/pilotSections.js'
import {beltRoute} from '../src/directory/pilotTiming.js'

const id='pilot',config=directoryConfig(id),vehicle=vehicles[id]
const bounds=g=>new Box3().setFromObject(g,true)
const hit=(g,o,d)=>new Raycaster(new Vector3(...o),new Vector3(...d)).intersectObject(g,true)
const near=(a,b,e=.0001)=>assert.ok(Math.abs(a-b)<e,a+' vs '+b)

test('Pilot LX bumper, cowl and glass seams follow the YG2 shoulders',()=>{
  const {fx,rx,nose,tail,side,cowl,screen,backlight,belt}=surfaces(config)
  for(const s of [-1,1]){
    for(const [x,face] of [[fx,nose],[rx,tail]])for(let i=0;i<=80;i++){
      const y=config.tire+i*(belt(x)-config.tire)/80
      face(s,y).forEach((v,j)=>near(v,side(s,x,y)[j],1e-9))
    }
    screen(0,s).forEach((v,j)=>near(v,side(s,cowl,belt(cowl))[j],1e-9))
    backlight(0,s).forEach((v,j)=>near(v,side(s,rx,belt(rx))[j],1e-9))
    for(let i=0;i<=40;i++)backlight(0,s*.84*i/40).forEach((v,j)=>
      near(v,tail(s*.75*i/40,1.202)[j],1e-8))
  }
  near(nose(0,.62)[0],config.front)
  near(tail(0,.575)[0],config.rear)
  near(config.clearance,.18542)
})

test('Pilot dual VTC timing drive stays synchronized across chapter seeks',()=>{
  const nodes=new Map()
  const animate=performanceMotor({id,config,profile:{tier:'High'},part(name){
    const p=new Group()
    assert.ok(!nodes.has(name),name)
    nodes.set(name,p)
    return p
  }})
  const names=[...nodes.keys()]
  assert.equal(names.filter(n=>n.includes('camshaft')).length,4)
  assert.equal(names.filter(n=>n.includes('valve train, cylinder')).length,12)
  assert.equal(names.filter(n=>n.includes('DOHC cylinder head')).length,2)
  assert.ok(!names.some(n=>/SOHC|timing chains|chain case/i.test(n)))
  const route=beltRoute(93/2*4.4+31,Math.PI/6)
  near(route.length,251*8,1e-6)
  for(const span of route.spans){
    assert.ok(span.arc>0&&span.run>0)
    assert.ok(Math.abs(span.sweep)<Math.PI)
  }
  const cams=route.spans.filter(w=>w.r>40)
  assert.equal(cams.length,4)
  for(const c of cams)near(c.r,2*route.spans[0].r)
  for(const n of ['251-tooth timing belt and stopper','Touch idler timing belt pulley',
    'Automatic tensioner timing belt pulley','Fixed idler timing belt pulley']){
    const g=nodes.get(n)
    assert.ok(g&&bounds(g).getSize(new Vector3()).z>.02,n)
    g.traverse(o=>{
      if(o.isMesh)assert.ok(o.geometry.attributes.position.array.every(Number.isFinite),n)
    })
  }
  const pivot=n=>nodes.get(n).children[0].children[0].children[0]
  for(const name of ['Front','Rear']){
    const number=name==='Front'?4:1
    const intake=pivot(name+' intake valve train, cylinder '+number)
    const exhaust=pivot(name+' exhaust valve train, cylinder '+number)
    const fire=config.motor.firing.indexOf(number)/3
    animate(fire+.75)
    const closed=intake.position.y
    near(exhaust.position.y,closed-10)
    for(const t of [fire+1.25,fire+5.25,fire+1.25]){
      animate(t)
      for(const type of ['intake','exhaust']){
        const cam=pivot(name+' '+type+' camshaft and dual VTC actuator')
        near(cam.rotation.z,t*Math.PI)
        cam.parent.updateMatrix()
        const center=cam.position.clone().applyMatrix4(cam.parent.matrix)
        assert.ok(cams.some(c=>Math.hypot(c.x-center.x,c.y-center.y)<.0001))
      }
      near(intake.position.y,closed-10)
      near(exhaust.position.y,closed)
      near(intake.children[0].morphTargetInfluences[0],1)
    }
  }
})

for(const tier of ['Low','High'])test(tier+' Pilot solid roof, three seat rows and upper and lower cladding',()=>{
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
  near(b.max.x-b.min.x,5.07746)
  near(b.max.y,1.8034)
  near(b.max.z-b.min.z,1.9939)
  near(m.max.z-m.min.z,2.254)
  assert.ok(b.min.y>=config.clearance)
  const roof=material('Solid roof and rear stampings','Metallic pearl')
  for(const z of [-.41,0,.41])for(const x of [-.21,.29,.66,1.164,1.696,1.981]){
    assert.ok(hit(roof,[x,2,z],[0,-1,0])[0]?.point.y>1.68)
  }
  const names=[...parts.keys()]
  assert.ok(!names.some(n=>/fog lamp|moonroof|roof rail|hitch/i.test(n)))
  for(const [row,count] of [[1,2],[2,3],[3,3]]){
    assert.equal(names.filter(n=>n.startsWith('Row '+row+' seat')).length,count)
  }
  get('Third-row shared seat cushion')
  get('Left 60 percent third-row seat back')
  get('Right 40 percent third-row seat back')
  get('Console and selector')
  get('Steering wheel and tilt column')
  get('Dashboard and climate controls')
  get('Rear lower garnish and guard')
  assert.ok(bounds(get('Fuel filler flap')).min.z>.88)
  const grille=bounds(material('Upper grille and lower cooling intake','Pilot LX grille lips'))
  assert.ok(grille.max.y>.91&&grille.max.y<1.075)
  const privacy=material('Rear window','Rear privacy glass').material
  for(const s of [-1,1]){
    const label=s>0?'Left':'Right'
    const wrap=bounds(material(label+' tail lamp','Red lens molding'))
    assert.ok(wrap.max.y>1.13&&wrap.min.y<.99)
    material(label+' headlamp','Pilot white light pipe')
    material(label+' headlamp','Pilot US reflector')
    material(label+' painted C pillar','Metallic pearl')
    material(label+' mirror','Mirror glass')
    for(const name of ['rear door glass','rear vent glass','fixed quarter light'])
      assert.equal(material(label+' '+name,'Rear privacy glass').material,privacy)
    assert.ok(privacy.opacity>material(label+' front door glass','Clear front glass').material.opacity)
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
  for(const z of [-.628,-.47,-.285,0,.285,.47,.628])for(let j=0;j<=16;j++){
    const eye=[3,.723+.028*j,z],ray=[-1,0,0]
    const skin=hit(body,eye,ray)[0],lining=hit(cab,eye,ray)[0]
    assert.ok(skin&&(!lining||skin.distance<lining.distance),'exposed cargo at '+eye)
  }
})
