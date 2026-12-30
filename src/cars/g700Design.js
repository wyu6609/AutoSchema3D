import {LatheGeometry,Matrix4,MeshStandardMaterial,Vector2} from 'three'
import {Casting,Y,add} from './castings.js'
import {mercedesAutomatic} from './performanceAutomatics.js'
import {suvTransfer as transfer} from './suvTransfer.js'

const sides=[-1,1]
const label=s=>s>0?'Driver':'Passenger'
const steel=0x929fa6,iron=0x565f67,carbon=0x17191d

// The historical g700 URL now shows the production W463A AMG G 63.
// Body, tailgate and interior surfaces come from the imported shell.
export const design={transmission:mercedesAutomatic,transfer,fuelTank,exhaust,auxiliaries}

// The 2018-24 Mercedes rescue card shows a saddle tank straddling the
// rear propeller shaft. The filler passes over the right rear wheel well.
function fuelTank({item}){
  const tank=item('Saddle fuel tank and protective shield','frame',[.22,-.32,.343])
  for(const s of sides){
    tank.box(iron,[.554,.462,.264*s],[1.074,.174,.307],.051)
    tank.box(steel,[.554,.37,.264*s],[1.087,.012,.318],.005)
    for(const x of [.172,.764])tank.path(carbon,[[x,.515,s*.111],[x,.383,s*.107],[x,.356,s*.144],
      [x,.356,s*.388],[x,.384,s*.422],[x,.515,s*.414]],.009)
  }
  tank.box(iron,[.906,.537,0],[.302,.079,.36],.033)
  tank.disk(steel,[.865,.56,-.263],Y,.066,.019)
  const neck=item('Right fuel filler neck and cap','frame',[.267,.259,-.491])
  neck.path(carbon,[[.914,.528,-.336],[.967,.626,-.486],[1.037,.847,-.547],
    [1.416,.913,-.634],[1.476,1.129,-.849]],.024,26,12)
  neck.disk(iron,[1.476,1.129,-.85],[0,0,1],.045,.019,24)
}

function auxiliaries({item,axis,tire,motor}){
  const locks=[['Front',-axis,tire,.16],['Centre',motor.output[0]+.086,motor.output[1],0],
    ['Rear',axis,tire,0]]
  for(const [where,x,y,z] of locks){
    const lock=item(where+' differential lock actuator and shift fork','drive',[x*.091,.229,-.247])
    const mid=[x,y+.086,z-.116]
    lock.disk(0x696f75,mid,[0,0,1],.037,.137,18)
    lock.disk(0xc6d1d6,[x,y+.086,z-.179],[0,0,1],.041,.013,16)
    lock.rod(0xe2c079,[x,y+.081,z-.095],[x,y+.035,z-.099],.011)
    lock.lathe(0x886d47,[x,y,z-.095],[0,0,1],[[.033,-.009],[.05,-.009],[.05,.009],[.033,.009],[.033,-.009]],20)
  }
}

// The four slash-cut elliptical finishers follow the lips in the supplied
// model. Their axes point aft and outboard beneath the two running boards.
function finisher(tip,at,s,r){
  const [x,y,z]=at
  const transform=new Matrix4().set(
    s*1.41,r.tipAxis[0],-.25,x,
    0,0,-1,y,
    -.79,s*r.tipAxis[2],-.435*s,z,
    0,0,0,1)
  function shell(color,profile){
    const face=new LatheGeometry(profile.map(([k,d])=>new Vector2(k*r.tipRadius,d)),32)
    tip.put(face.applyMatrix4(transform),color)
  }
  shell(0xc9d0d5,[[.66,-.156],[.98,-.098],[1,-.006],[.98,0],[.88,0],[.87,-.01]])
  shell(carbon,[[.87,-.01],[.76,-.106],[0,-.106]])
}

function exhaust(c){
  const {item,motor,running:r}=c
  const flaps=[]
  const metal=new MeshStandardMaterial({vertexColors:true,metalness:.62,roughness:.36})
  for(const port of motor.exhaust){
    const s=Math.sign(port[2])
    const cat=item(label(s)+' downpipe and catalytic converter','exhaust',[-.123,-.211,s*.359])
    cat.path(steel,[port,[-1.047,.521,s*.25],[-.911,.385,s*.285]],.034)
    cat.disk(iron,[-.787,.385,s*.285],[1,0,0],.062,.268,20)
    const pipe=item(label(s)+' centre pipe and resonator','exhaust',[.051,-.188,s*.416])
    pipe.path(steel,[[-.654,.385,s*.285],[-.581,.355,s*.31],[-.531,.325,s*.463],
      [-.441,.361,s*.609],[-.179,.381,s*.609]],.032)
    const can=item(label(s)+' rear silencer and tailpipe','exhaust',[.283,-.196,s*.556])
    can.box(iron,[.153,.381,s*.609],[.684,.153,.211],.051)
    for(const x of [-.115,.401])can.box(steel,[x,.381,s*.609],[.015,.155,.213],.006)
    const tip=item(label(s)+' twin side exhaust tips','exhaust',[.471,-.274,s*.704])
    const [x,y,z]=r.tip
    for(const j of sides){
      const xx=x+j*r.tipPitch/2,at=[xx,y,s*z]
      const dir=[r.tipAxis[0],0,s*r.tipAxis[2]]
      const inlet=add(at,dir,-.156)
      can.path(steel,[[.458,.381,s*(.609-j*.047)],[inlet[0]-.057,.334,s*(.645-j*.047)],
        add(inlet,dir,-.045),inlet],.034,15,12)
      finisher(tip,at,s,r)
      if(j<0)continue
      const pivot=add(inlet,dir,-.028)
      can.box(iron,add(pivot,Y,.056),[.072,.036,.052],.01)
      const gate=c.part(label(s)+' exhaust flap and spindle','exhaust',[.42,-.14,s*.65])
      const flap=new Casting()
      flap.disk(steel,pivot,dir,.032,.003,20)
      flap.disk(iron,pivot,Y,.004,.097,12)
      flaps.push({s,mesh:flap.bake(gate,metal,pivot)})
    }
  }
  // The final exhaust chapter starts at 80 seconds on the media clock.
  // Hold the bypass open at the end, including a seek to exactly 90 s.
  c.auxiliaryPose=(seconds,amount,phase,operation)=>{
    const u=phase==='exhaust'?Math.max(0,Math.min(1,seconds-85)):operation?.key==='launch'?1:0
    for(const {s,mesh} of flaps)mesh.rotation.y=s*u*u*(3-2*u)*Math.PI/2
  }
}
