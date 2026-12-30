import {X,Y,Z,add,circle,rot} from './castings.js'
import {crvCable} from './hybridFlow.js'

const steel=0x8b969f,alloy=0xc3cace,iron=0x424c54,black=0x20262d,seal=0x12171c,
  copper=0xca7842,orange=0xff6414,blue=0x335e73
const sides=[-1,1]

// Honda CR-V Hybrid ERG pp. 20,25 and American Honda 24-120 exploded views
// (see docs/honda-internals.md). World +X aft, +Z driver's side. The same
// pack opening and passenger-side cable anchors serve the touring camera.
export function crvBattery({item,low}){
  const part=(name,offset,housing=false)=>item(name,'battery',offset,{housing,inspection:'ipu'})
  const tray=part('Hybrid battery carrier and mounting rails',[.02,-.22,0])
  tray.box(iron,[1.653,.581,0],[.48,.021,.883],.01)
  for(const s of sides){
    tray.box(steel,[1.65,.596,s*.448],[.525,.029,.047],.009)
    for(const x of [1.431,1.864]){
      tray.box(steel,[x,.605,s*.46],[.073,.014,.084],.005)
      tray.disk(alloy,[x,.618,s*.468],Y,.014,.013,6)
    }
    tray.box(seal,[1.65,.6,s*.428],[.468,.011,.014])
    tray.box(seal,[1.65+s*.226,.6,0],[.015,.011,.852])
  }
  const lid=part('High-voltage battery enclosure',[.03,.51,0],true)
  lid.box(steel,[1.65,.764,0],[.46,.012,.868],.005)
  for(const side of sides){
    lid.box(iron,[1.65,.681,.429*side],[.459,.161,.011])
    lid.box(iron,[1.65+side*.224,.681,0],[.011,.161,.858])
    lid.box(alloy,[1.65+side*.217,.77,0],[.03,.009,.875])
    for(let i=0;i<5;i++)lid.disk(alloy,[1.65+side*.217,.777,(i-2)*.201],Y,.008,.009,6)
  }
  lid.box(orange,[1.552,.772,.022],[.053,.005,.101])
  lid.box(black,[1.552,.775,.022],[.028,.002,.08])
  const brace=part('Stamped cross brace and IPU mounts',[.19,.64,0])
  brace.box(alloy,[1.708,.777,0],[.091,.009,1.014],.004)
  for(const s of sides){
    brace.box(steel,[1.708+s*.035,.784,0],[.012,.009,.802])
    for(const z of [.439,.488])brace.disk(iron,[1.708,.785,s*z],Y,.01,.011,6)
  }
  // The front and rear plates clamp two rows of 36 cells. The break at
  // mid-span separates each row into two independently selectable modules.
  for(const layer of [0,1])for(const s of sides){
    const index=layer*2+(s>0?2:1),y=.632+layer*.079
    const mod=part('Hybrid battery module '+index+' and cell busbars',[.02,layer?.25:-.05,.207*s])
    for(let i=0;i<18;i++){
      const z=s*(.01525+i*.0205),linkX=1.65+(i%2?.069:-.069)
      mod.box(i%2?alloy:steel,[1.65,y,z],[.182,.062,.0187])
      mod.box(blue,[1.65,y+.031,z],[.18,.004,.0187])
      mod.box(black,[1.555,y,z],[.009,.055,.015])
      mod.box(steel,[1.549,y,z],[.004,.038,.007])
      for(const t of sides){
        const terminal=[1.65+t*.069,y+.037,z]
        mod.disk(alloy,terminal,Y,.0047,.007,6)
        if(!low)mod.disk(iron,add(terminal,Y,.004),Y,.0026,.002,6)
      }
      if(i<17)mod.box(copper,[linkX,y+.036,z+s*.01025],[.013,.004,.026])
    }
    for(const z of [.0035,.38])mod.box(iron,[1.65,y,z*s],[.202,.071,.005])
    for(const end of sides)mod.box(iron,[1.65+.09*end,y+.034,.19*s],[.009,.007,.37])
  }
  for(const front of [true,false]){
    const x=front?1.521:1.763
    const plate=part((front?'Front':'Rear')+' IPU compression plate',[front?-.22:.24,.064,0],true)
    for(const s of sides){
      plate.box(steel,[x,.67+s*.073,0],[.012,.012,.81])
      plate.box(alloy,[x,.67,.397*s],[.015,.157,.018])
      plate.box(steel,[x,.67,.196*s],[.01,.146,.018])
      for(const t of sides)plate.disk(iron,[x,.67+t*.051,s*.396],X,.008,.03,6)
    }
    plate.box(steel,[x,.67,0],[.012,.146,.018])
  }
  const ecu=part('IPU battery ECU and heat spreader',[-.385,.15,.23])
  ecu.box(steel,[1.502,.67,.246],[.023,.116,.213],.006)
  ecu.box(0x195a51,[1.488,.67,.246],[.006,.107,.198])
  for(let i=0;i<4;i++){
    const z=.18+.043*i
    ecu.box(black,[1.48,.666,z],[.011,.027,.027])
    ecu.box(iron,[1.48,.622,z],[.018,.02,.033])
    for(let j=0;j<5;j++)ecu.box(copper,[1.47,.623,z+(j-2)*.005],[.004,.011,.002])
  }
  const plug=part('High-voltage service disconnect plug',[-.1,.324,.49])
  plug.box(black,[1.618,.681,.399],[.091,.115,.048],.008)
  plug.box(orange,[1.618,.725,.399],[.078,.037,.042],.005)
  plug.box(orange,[1.618,.751,.399],[.069,.009,.038])
  for(const s of sides)plug.box(copper,[1.618+s*.026,.715,.367],[.016,.011,.033])
  const board=part('Junction board and battery contactors',[-.36,.063,-.22])
  board.box(iron,[1.501,.677,-.229],[.027,.136,.238],.009)
  for(const s of sides){
    const z=-.229+.064*s
    board.box(black,[1.462,.67,z],[.055,.084,.08],.007)
    board.box(steel,[1.431,.67,z],[.007,.048,.066])
    for(const t of sides){
      board.box(copper,[1.461,.724,z+.024*t],[.041,.02,.015])
      board.disk(alloy,[1.46,.736,z+.024*t],Y,.005,.006,6)
    }
  }
  const sense=part('30 A high-voltage fuse and battery current sensor',[-.49,.27,-.28])
  sense.box(orange,[1.453,.615,-.235],[.031,.021,.154],.006)
  sense.disk(alloy,[1.453,.62,-.235],Z,.009,.117)
  sense.box(black,[1.465,.696,-.363],[.058,.048,.032],.005)
  sense.box(copper,[1.465,.695,-.363],[.017,.008,.069])
  const harness=part('IPU cell sensing harness and plugs',[-.21,.34,.016])
  for(const s of sides){
    harness.path(black,[[1.478,.623,.208*s],[1.453,.61,.053*s],[1.507,.61,.022*s],
      [1.542,.615,.273*s],[1.539,.659,.384*s],[1.614,.667,.392*s]],.005,23)
    for(const y of [.63,.699]){
      harness.box(black,[1.541,y,.376*s],[.016,.019,.029])
      harness.box(alloy,[1.531,y,.375*s],[.006,.01,.014])
    }
  }
  const intake=part('IPU inlet grille and paired module seals',[-.159,.109,-.39],true)
  for(const sign of sides){
    const y=.67+.039*sign
    for(const side of sides)intake.box(black,[1.538,y+.032*side,0],[.015,.006,.753])
    for(let i=-16;i<=16;i++)intake.box(iron,[1.535,y,i*.0225],[.008,.063,.003])
  }
  intake.path(black,[[1.532,.67,0],[1.477,.673,0],[1.445,.715,-.03],[1.389,.726,-.19],
    [1.338,.73,-.456],[1.241,.718,-.533]],.027,20)
  intake.box(black,[1.243,.717,-.53],[.05,.074,.126],.012)
  const blower=part('IPU cooling fan and outlet duct',[.272,.13,.32],true)
  const hub=[1.833,.674,.234]
  blower.disk(black,hub,X,.076,.103,28)
  blower.lathe(iron,hub,X,[[.063,.05],[.074,.05],[.074,.055],[.063,.055],[.063,.05]],28)
  blower.path(black,[[1.85,.639,.29],[1.915,.65,.274],[1.951,.688,.312],[1.926,.724,.466]],.034)
  const fan=part('Centrifugal impeller and motor hub',[.444,.23,.309])
  fan.disk(steel,add(hub,X,.055),X,.019,.029,18)
  circle(low?16:26,a=>fan.box(alloy,[1.889,.674+.043*Math.cos(a),.234+.043*Math.sin(a)],
    [.015,.03,.004],0,rot(X,a-.49)))
  const cables=item('Orange high-voltage battery cables to inverter','battery',[-.011,.051,.588])
  for(const s of sides)cables.path(orange,crvCable.map(p=>add(p,Z,s*.016)),.011,88,9)
  for(const p of [crvCable[0],crvCable.at(-1)])cables.box(orange,p,[.057,.046,.069],.007)
  for(const i of [8,9,10,16])cables.box(iron,crvCable[i],[.021,.035,.069])
}
