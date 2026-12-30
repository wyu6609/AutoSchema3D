import {pdk} from './cars/performanceTransaxles.js'
import {touringCar} from './cars/touringCar.js'

const config={
  axis:1.2265, front:-2.2645, rear:2.2925, width:1.88, height:1.297,
  tire:.34675, tireRear:.3642, trackFront:.794, trackRear:.7785,
  floor:.203, base:-.862, style:'sedan', drive:'rwd',
  motor:{
    layout:'H6', rearEngine:true, numbering:'bank', bore:102, stroke:81.5, spacing:115,
    origin:[1.71,.355,0], output:[.936,.248,.100], transmission:'dct', gears:7, finalDrive:4.188,
    exhaust:[[1.958,.242,.267],[1.958,.242,-.267]], accent:0x922426,
  },
  running:{
    rim:20, rimRear:21, rimWidth:9.5, rimWidthRear:12.5, width:.265, widthRear:.325,
    lugs:1, lugRadius:0, spokes:10, pattern:'straight', finish:0x9c8056,
    rotor:.205, rotorRear:.195, pistons:6, pistonsRear:4, caliper:0xf2c223,
    radiatorX:-1.902, radiatorY:.38, tips:2, tip:[2.265,.299,0], groundClearance:.1125,
  },
}

// Both banks breathe from above. The three primaries beneath each head
// merge behind the crankshaft instead of following a front-engine tunnel.
function plumbing({make,mounts,local,surface,deck,journals}){
  const inlet=make('intake','Intake plenum and six runners',[0,.412,0],true)
  surface(inlet,({box,disk,tube})=>{
    box(0x333943,0,193,0,248,84,319)
    disk(0xa3abb0,0,193,-166,44,35)
    for(const {number,z} of journals){
      const s=number<=3?1:-1
      tube(0x282d36,23,[[s*91,182,z],[s*182,185,z],[s*(deck+29),153,z],[s*(deck+29),71,z]])
    }
  },true)
  for(const s of [1,-1]){
    const outlet=local(mounts.exhaust[s>0?0:1])
    const collector=make('exhaust',(s>0?'Left':'Right')+' three-into-one header',[s*.247,-.21,-.08])
    surface(collector,({tube,disk})=>{
      for(const {number,z} of journals)if((number<=3?1:-1)===s){
        const center=s*(225+(number-1)%3*44)
        tube(0xa17c55,19,[[s*(deck+29),-69,z],[center,-126,z],[center,-135,-183],outlet])
      }
      disk(0xc6cbd3,...outlet,36,14)
    })
  }
}

function exhaust({item,motor,running}){
  const muffler=item('Titanium silencer and twin centre outlets','exhaust',[.47,.16,0])
  muffler.box(0x737983,[2.089,.326,0],[.17,.143,.662],.058)
  for(const s of [1,-1]){
    muffler.path(0x8d949b,[motor.exhaust[s>0?0:1],[2.03,.25,s*.267],[2.092,.271,s*.205]],.032)
    const [x,y]=running.tip
    muffler.lathe(0xbcc4cd,[x,y,s*.061],[1,0,0],[
      [.044,-.14],[.053,-.083],[.053,-.003],[.05,0],[.046,0],[.046,-.08],[.044,-.14],
    ],32)
    muffler.disk(0x17191b,[x-.04,y,s*.061],[1,0,0],.046,.003)
  }
}

function fuelTank({item}){
  const tank=item('Front fuel tank and pump','frame',[-.183,.33,.161])
  tank.box(0x343a41,[-1.028,.49,0],[.457,.206,.744],.064)
  tank.disk(0xacb4bc,[-1.043,.596,.192],[0,1,0],.064,.018)
}

// Retain a selectable fallback exterior if the imported body is unavailable.
function details({begin,box,nose,tail,black,red,lens,daylight,led}){
  for(const s of [1,-1]){
    const side=s>0?'Driver':'Passenger'
    begin(side+' headlight',[-.72,.41,s*.46])
    const [x,y,z]=nose(.735*s,.872,.036)
    box(lens,x,y,z,.148,.145,.228,.067)
    for(const v of [-1,1])for(const h of [-1,1])box(daylight,x-.071,y+.036*v,z+.05*h,.022,.018,.034,.007)
    begin(side+' tail light',[.638,.313,s*.41])
    box(red,...tail(s*.697,.818,.052),.092,.082,.351,.036)
    box(led,...tail(s*.697,.818,.096),.014,.018,.299,.008)
  }
  begin('Carbon rear wing and uprights',[.37,.825,0])
  box(black,2.011,1.193,0,.252,.034,1.793,.016)
  for(const s of [1,-1]){
    box(black,1.972,.938,s*.389,.084,.503,.02,.01)
    box(black,2.011,1.177,s*.895,.293,.145,.014,.006)
  }
}

// The radiators are in the nose but the flat six is behind the seats.
// Route both lines below the footwells, rising only past the bulkheads.
function coolantPath(start,mount,hot){
  const z=hot?.241:-.241
  return [start,[-1.72,.26,z],[-1.42,.171,z],[-1.02,.17,z],
    [.62,.17,z],[.94,.184,z],[1.15,.26,z],mount]
}

export function loadCar(studio){
  return touringCar(studio,'gt3rs',config,{transmission:pdk,coupe:true,plumbing,coolantPath,exhaust,fuelTank,details,darkRoof:true},
    ['all','engine','valves','intake','gearbox','drive','suspension','brakes','all'])
}
