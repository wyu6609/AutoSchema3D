import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Group,Raycaster,Vector3} from 'three'
import {vehicles} from '../src/directory/vehicles.js'
import {directoryConfig} from '../src/directory/engineering.js'
import {exterior} from '../src/directory/exterior.js'
import {performanceMotor} from '../src/cars/performanceMotor.js'
import {surfaces} from '../src/directory/passportSections.js'

const id='passport',config=directoryConfig(id),vehicle=vehicles[id]
const bounds=g=>new Box3().setFromObject(g,true)
const hit=(g,o,d)=>new Raycaster(new Vector3(...o),new Vector3(...d)).intersectObject(g,true)
const near=(a,b,e=.0001)=>assert.ok(Math.abs(a-b)<e,a+' vs '+b)

test('YF8 bumper corners, cowl and liftgate share continuous side boundaries',()=>{
  const {fx,rx,nose,tail,side,cowl,screen,backlight,belt}=surfaces(config)
  for(const s of [-1,1]){
    for(const [x,face,base] of [[fx,nose,.355],[rx,tail,.367]]){
      for(let i=0;i<=80;i++){
        const y=base+i*(belt(x)-base)/80
        face(s,y).forEach((v,j)=>near(v,side(s,x,y)[j],1e-9))
      }
    }
    screen(0,s).forEach((v,j)=>near(v,side(s,cowl,belt(cowl))[j],1e-9))
    backlight(0,s).forEach((v,j)=>near(v,side(s,rx,belt(rx))[j],1e-9))
    for(let i=0;i<=40;i++)backlight(0,s*.84*i/40).forEach((v,j)=>
      near(v,tail(s*.753*i/40,1.266)[j],1e-8))
  }
  near(nose(0,.609)[0],config.front)
  near(tail(0,.593)[0],config.rear)
  near(config.clearance,.20574)
})

test('Passport windshield bows toward the hood from cowl to header, with an even rake',()=>{
  const {screen}=surfaces(config)
  const run=v=>screen(1,v)[0]-screen(0,v)[0]
  // The YF8 profile places the centre of the cowl forward of the outer posts.
  const [x]=screen(0,0)
  assert.ok(x> -1.28&&x< -1.21,'cowl centre at '+x)
  assert.ok(Math.abs(run(0)/run(.938)-1)<.07,'pinched centre')
  for(let i=0;i<=24;i++){
    const t=i/24,centre=screen(t,0)
    let prev=centre
    for(let j=1;j<=24;j++){
      const v=j/24,[x,y,z]=screen(t,v)
      assert.ok(x>prev[0]&&z>prev[2],'reversed curve at '+[t,v])
      screen(t,-v).forEach((p,k)=>near(p,[x,y,-z][k],1e-9))
      if(i)assert.ok(x>screen((i-1)/24,v)[0]&&y>screen((i-1)/24,v)[1])
      prev=[x,y,z]
    }
  }
})

test('One camshaft per Passport bank operates both valve rows and repeats on a seek',()=>{
  const nodes=new Map()
  const animate=performanceMotor({id,config,profile:{tier:'High'},part(name){
    const p=new Group()
    assert.ok(!nodes.has(name),name)
    nodes.set(name,p)
    return p
  }})
  const names=[...nodes.keys()]
  assert.equal(names.filter(n=>n.includes('camshaft')).length,2)
  assert.equal(names.filter(n=>n.includes('rocker pair')).length,12)
  assert.equal(names.filter(n=>n.includes('valve train, cylinder')).length,12)
  assert.ok(!names.some(n=>/DOHC|timing chains|chain case/i.test(n)))
  for(const n of ['Toothed timing belt and hydraulic adjuster','Water pump timing belt pulley',
    'Automatic tensioner timing belt pulley','Fixed idler timing belt pulley']){
    const g=nodes.get(n)
    assert.ok(g&&bounds(g).getSize(new Vector3()).z>.015,n)
    g.traverse(o=>{
      if(o.isMesh)assert.ok(o.geometry.attributes.position.array.every(Number.isFinite),n)
    })
  }
  const pivot=n=>nodes.get(n).children[0].children[0].children[0]
  for(const name of ['Front','Rear']){
    const cam=pivot(name+' SOHC camshaft and timing pulley')
    const plugs=nodes.get(name+' spark plugs and insulators').children[0].children[0]
    assert.equal(plugs.children.length,3)
    for(const tube of plugs.children){
      assert.ok(Math.sign(tube.rotation.z)===(name==='Front'?1:-1))
      assert.ok(Math.abs(Math.tan(tube.rotation.z)*79)>28,'plug tube must clear the camshaft')
    }
    const number=name==='Front'?4:1
    const intake=pivot(name+' intake valve train, cylinder '+number)
    const exhaust=pivot(name+' exhaust valve train, cylinder '+number)
    const lever=pivot(name+' intake rocker pair, cylinder '+number)
    const fire=config.motor.firing.indexOf(number)/3
    animate(fire+.75)
    const closed=intake.position.y
    near(exhaust.position.y,closed-6.2)
    for(const t of [fire+1.25,fire+5.25,fire+1.25]){
      animate(t)
      near(cam.rotation.z,t*Math.PI)
      near(intake.position.y,closed-6.2)
      near(exhaust.position.y,closed)
      near(Math.abs(lever.rotation.z),.395)
      near(intake.children[0].morphTargetInfluences[0],.62)
    }
  }
})

for(const tier of ['Low','High'])test(tier+' Passport EX-L shell, moonroof opening, mirrors, cabin and wheels',()=>{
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
  near(b.max.x-b.min.x,4.80314)
  near(b.max.y,1.83388)
  near(b.max.z-b.min.z,1.99644)
  near(m.max.z-m.min.z,2.279,.0003)
  assert.ok(b.min.y>=config.clearance)
  const windshield=material('Windshield','Clear front glass')
  const frit=material('Windshield','Windshield ceramic border')
  const camera=get('Camera pod and rearview mirror')
  for(const z of [-.54,0,.54]){
    const eye=[-3,1.44,z],ray=[1,0,0]
    assert.ok(hit(windshield,eye,ray).length)
    assert.equal(hit(frit,eye,ray).length,0,'clear central sightline')
  }
  const aim=[-3,1.655,0],ray=[1,0,0]
  const pane=hit(windshield,aim,ray)[0].distance
  const mask=hit(frit,aim,ray)[0].distance
  const pod=hit(camera,aim,ray)[0].distance
  assert.ok(mask>pane&&mask-pane<.008,'frit on the inside face of the glass')
  assert.ok(pod>mask&&pod-mask<.012,'camera housing against the mask')
  const roof=material('Stamped roof and drain channels','Metallic pearl')
  const moon=material('Power moonroof','Solar glass')
  for(const z of [-.32,0,.32]){
    for(const x of [-.196,0,.227]){
      assert.equal(hit(roof,[x,2,z],[0,-1,0]).length,0)
      assert.ok(hit(moon,[x,2,z],[0,-1,0])[0]?.point.y>1.69)
    }
    for(const x of [-.366,.424,.801,1.103,1.438])
      assert.ok(hit(roof,[x,2,z],[0,-1,0])[0]?.point.y>1.68)
  }
  const grille=bounds(material('Upper grille and lower cooling intake','Passport satin grille facets'))
  near(grille.min.y,.405)
  assert.ok(grille.max.y>.945&&grille.max.y<.988)
  const wing=bounds(material('Upper grille and lower cooling intake','Passport EX-L chrome wing'))
  near(wing.max.y,1.078)
  assert.ok(bounds(get('Fuel filler flap')).min.z>.88)
  get('Console and selector')
  get('Steering wheel and tilt column')
  get('Dashboard and climate controls')
  get('Rear hitch cover and skid garnish')
  const rear=material('Rear window','Rear privacy glass').material
  for(const s of [-1,1]){
    const label=s>0?'Left':'Right'
    const wrap=bounds(material(label+' tail lamp','Dark red optic'))
    assert.ok(wrap.max.y>1.1&&wrap.min.y<.98)
    material(label+' mirror','Mirror indicator lens')
    material(label+' headlamp','Passport hooked LED')
    material(label+' headlamp','Passport amber front reflector')
    for(const name of ['rear door glass','rear vent glass','fixed quarter light'])
      assert.equal(material(label+' '+name,'Rear privacy glass').material,rear)
    assert.ok(rear.opacity>material(label+' front door glass','Clear front glass').material.opacity)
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
