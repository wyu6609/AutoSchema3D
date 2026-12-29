import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Group,Raycaster,Vector3} from 'three'
import {vehicles} from '../src/directory/vehicles.js'
import {directoryConfig} from '../src/directory/engineering.js'
import {exterior} from '../src/directory/exterior.js'
import {surfaces} from '../src/directory/civicSections.js'

const id='civic',vehicle=vehicles[id],config=directoryConfig(id)
const near=(a,b,eps=.0001)=>assert.ok(Math.abs(a-b)<eps,a+' vs '+b)
const bounds=g=>new Box3().setFromObject(g,true)
const hits=(g,o,d)=>new Raycaster(new Vector3(...o),new Vector3(...d)).intersectObject(g,true)
const sample=(g,f)=>g.children.filter(m=>m.material.name===f)

test('FE2 overhang estimate reconciles the bracket and pre-test body with US LX specifications',()=>{
  near(config.axis,1.36779)
  near(config.trackFront,.77343)
  near(config.trackRear,.7874)
  near(-config.front-config.axis,.018+1.92002*943/1905)
  near(config.rear-config.axis,1.92002*962/1905)
  assert.equal(vehicle.clearance,null)
  near(config.clearance,.134)
  const {fx,rx,nose,tail,side,screen,backlight,belt,cowl}=surfaces(config)
  for(const s of [-1,1]){
    for(const [edge,fn,lo] of [[fx,nose,.166],[rx,tail,.221]]){
      for(let i=0;i<=80;i++){
        const y=lo+i*(belt(edge)-lo)/80
        fn(s,y).forEach((v,k)=>near(v,side(s,edge,y)[k],1e-9))
      }
    }
    screen(0,s).forEach((v,k)=>near(v,side(s,cowl,belt(cowl))[k],1e-9))
    backlight(0,s).forEach((v,k)=>near(v,side(s,rx,belt(rx))[k],1e-9))
    near(backlight(0,s*.775)[2],s*.606)
  }
  near(nose(0,.425,.018)[0],config.front)
  near(tail(0,.518)[0],config.rear)
})

for(const tier of ['Low','High']){
  test(tier+' FE2 LX keeps the plate bracket, rolled arches, hooked lamp tips and open mirror span',()=>{
    const shell=new Group(),mirrors=new Group(),parts=new Map()
    exterior({id,vehicle,config,profile:{tier},part(name,system,offset){
      assert.ok(!parts.has(name),name)
      const g=new Group()
      g.name=name
      parts.set(name,g)
      assert.ok(offset.every(Number.isFinite))
      if(system==='body')(/ mirror$/.test(name)?mirrors:shell).add(g)
      return g
    }})
    const b=bounds(shell),m=bounds(mirrors)
    near(b.min.x,config.front)
    near(b.max.x,config.rear)
    near(b.max.x-b.min.x,4.6736)
    near(b.max.z-b.min.z,1.80086)
    near(b.max.y,1.41478)
    assert.ok(b.min.y>=.134)
    near(m.max.z-m.min.z,2.081,.0003)
    const get=name=>{
      const g=parts.get(name)
      assert.ok(g?.children.length,name)
      return g
    }
    const finish=(name,mat)=>{
      const [o]=sample(get(name),mat)
      assert.ok(o,name+' / '+mat)
      return o
    }
    const roof=finish('Roof panel','Metallic pearl')
    for(const x of [-.04,.34,.79,.992])for(const z of [-.6,-.27,0,.27,.6]){
      const [p]=hits(roof,[x,2,z],[0,-1,0])
      assert.ok(p&&p.point.y>1.26,'open steel roof')
    }
    const hood=finish('Hood','Metallic pearl'),{screen}=surfaces(config)
    for(const z of [-.54,0,.54]){
      // Follow the rear edge of the hood, which now curves forward at centre.
      const [end,height]=screen(0,z/screen(0,1)[2])
      const line=[-2.063,-1.89,-1.65,-1.328,end-.002].map(x=>hits(hood,[x,1.31,z],[0,-1,0])[0].point.y)
      near(line.at(-1),height,.001)
      assert.ok(line.slice(1).every((y,i)=>y>line[i]),'reversed hood sweep')
    }
    const plate=bounds(get('Front plate bracket'))
    near(plate.min.x,config.front)
    assert.ok(plate.min.x<bounds(get('Front bumper cover')).min.x)
    const grille=finish('Upper grille and lower cooling intake','Civic horizontal intake ribs')
    assert.ok(bounds(grille).min.y<.36)
    assert.ok(bounds(get('Trunk carpet and parcel shelf')).min.y>.49)
    assert.ok(bounds(get('Fuel filler flap')).min.z>.825)
    for(const s of [-1,1]){
      const name=s>0?'Left':'Right'
      const marker=finish(name+' headlamp','Civic amber reflector')
      assert.ok(bounds(marker).max.x>-1.811)
      const light=finish(name+' tail lamp','Deep red lens')
      const wrap=bounds(light)
      assert.ok(wrap.max.x-wrap.min.x>.29)
      assert.ok(wrap.min.y<.759&&wrap.max.y>.929)
      for(const row of ['front','rear']){
        const prefix=name+' '+row
        const door=finish(prefix+' door','Metallic pearl')
        const handle=get(prefix+' handle')
        assert.ok(bounds(door).intersectsBox(bounds(handle)))
        const ring=get(prefix+' arch lip')
        const hub=row==='front'?-config.axis:config.axis
        const [rim]=hits(ring,[hub,config.tire+.385,s*1.1],[0,0,-s])
        assert.ok(rim&&Math.abs(rim.point.z)>.875,prefix+' crown')
        assert.ok(bounds(get(prefix+' door glass')).max.y>1.27)
      }
      const door=finish(name+' rear door','Metallic pearl')
      const p=door.geometry.attributes.position
      for(let i=0;i<p.count;i++)assert.ok(Math.hypot(p.getX(i)-config.axis,p.getY(i)-config.tire)>config.tire+.04)
    }
    const glass=get('Windshield')
    const mirror=get('Rearview mirror and camera')
    for(const x of [-.393,-.338]){
      const [wind]=hits(glass,[x,2,0],[0,-1,0])
      const [pad]=hits(mirror,[x,2,0],[0,-1,0])
      assert.ok(pad&&wind&&pad.point.y<=wind.point.y&&wind.point.y-pad.point.y<.042)
    }
    for(const g of parts.values())for(const m of g.children){
      for(const attr of Object.values(m.geometry.attributes))assert.ok(attr.array.every(Number.isFinite),g.name)
      m.geometry.dispose()
      m.material.dispose()
    }
  })
}
