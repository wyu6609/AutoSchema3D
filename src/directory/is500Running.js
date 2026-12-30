import {X,Y,Z,add,circle} from '../cars/castings.js'

const black=0x17191e,graphite=0x30343a,iron=0x555e65,grey=0x808890,silver=0xc2cbd2
const brass=0xd3a35d,ivory=0xd9d2ae,red=0xae2827
const sides=[-1,1]

// Straight-line demonstration. Side gears and paired helical pinions
// revolve with the carrier, with no differential motion at equal wheel
// speeds. Pinion and bearing sizes are illustrative.
export function torsen({item},center){
  const gears=item('Rear differential Torsen limited-slip gears','drive',[.19,.26,-.21],{pivot:center,dir:Z})
  const radial=(p,r,a,z)=>[p[0]+r*Math.cos(a),p[1]+r*Math.sin(a),p[2]+z]
  for(const s of sides){
    const hub=add(center,Z,s*.048)
    gears.disk(iron,hub,Z,.023,.094)
    gears.disk(silver,hub,Z,.034,.045,24)
    gears.disk(iron,add(center,Z,s*.079),Z,.057,.01,24)
    circle(20,a=>gears.bar(iron,radial(hub,.034,a,-.021),radial(hub,.034,a+s*.25,.021),.005,.005))
    circle(4,a=>{
      const p=radial(hub,.048,a+s*.27,0)
      gears.disk(brass,p,Z,.012,.05,12)
      gears.disk(silver,p,Z,.005,.072,8)
      circle(8,t=>gears.bar(iron,radial(p,.013,t,-.024),radial(p,.013,t-s*.6,.024),.004,.004))
    })
  }
}

// The V8 filler neck emerges behind the central support, inboard of
// the intake hose. Keep the cap and its hose in the cooling view.
export function filler(core,[x,y]){
  const cap=[-1.788,.71,.043]
  core.path(black,[[x,y,.059],[x+.044,y,.059],[-1.824,.612,.052],[-1.79,.639,.043],cap],.019,16,12)
  core.disk(graphite,cap,Y,.032,.029,24)
  core.disk(silver,add(cap,Y,.016),Y,.028,.006,24)
  core.disk(red,add(cap,Y,.02),Y,.017,.003,20)
  core.disk(ivory,add(cap,Y,.022),Y,.011,.002,20)
}

export function is500Hardware({item,running:r,axis}){
  // Transverse body dampers span the front and rear side members.
  for(const s of sides){
    const d=item((s<0?'Front':'Rear')+' performance damper and brackets','frame',[s*.29,-.13,.19])
    const p=[s*(axis+.413),.392,0]
    d.disk(black,add(p,Z,-.113),Z,.021,.50,18)
    d.disk(silver,add(p,Z,.238),Z,.011,.255)
    d.disk(graphite,add(p,Z,.143),Z,.024,.034)
    for(const sign of sides){
      d.disk(iron,add(p,Z,.359*sign),Y,.028,.033)
      d.box(iron,add(p,Z,.389*sign),[.058,.012,.109],.004)
      d.disk(silver,add(p,Z,.412*sign),Y,.011,.061,6)
    }
  }

  // The 12 V battery and brake master cylinder sit against the cowl
  // on opposite sides. The vertical air cleaner is on the passenger side.
  const battery=item('12 V battery, terminals and hold-down','frame',[.19,.39,-.48])
  const bay=-.49
  battery.box(iron,[-1.117,.633,bay],[.183,.019,.256],.004)
  battery.box(black,[-1.117,.729,bay],[.166,.173,.242],.009)
  battery.box(graphite,[-1.117,.82,bay],[.179,.025,.25],.007)
  battery.box(black,[-1.117,.839,bay],[.195,.012,.026],.003)
  for(const s of sides){
    battery.disk(silver,[-1.068,.84,bay+.09*s],Y,.012,.021)
    battery.box(brass,[-1.143,.834,bay+.067*s],[.043,.003,.078])
    battery.path(black,[[-1.068,.845,bay+.09*s],[-1.035,.836,bay+.098*s],[-1.024,.73,bay+.102*s]],.008)
    battery.bar(iron,[-1.117,.63,bay+.083*s],[-1.093,.34,-r.rail],.022,.024)
  }
  battery.box(red,[-1.068,.854,bay+.09],[.037,.02,.041],.004)
  const brake=item('Brake master cylinder and fluid reservoir','brakes',[.17,.39,.4])
  brake.disk(black,[-1.04,.671,.48],X,.097,.067,24)
  brake.disk(grey,[-1.115,.679,.48],X,.026,.134,16)
  brake.box(ivory,[-1.122,.756,.48],[.113,.093,.077],.017)
  brake.disk(graphite,[-1.124,.814,.48],Y,.032,.03,20)
  brake.box(brass,[-1.124,.831,.48],[.023,.003,.017])
  brake.box(grey,[-1.113,.731,.574],[.084,.092,.082],.008)
  for(let j=0;j<4;j++){
    const z=.545+j*.019
    brake.disk(iron,[-1.128,.78,z],Y,.007,.014,6)
    brake.path(silver,[[-1.128,.784,z],[-1.106,.796,z],[-1.058,.773,z],[-1.053,.712,z]],.003)
  }
  const lines=item('Engine bay junction box and wiring loom','frame',[-.22,.19,.49])
  lines.box(black,[-1.65,.627,.473],[.242,.174,.181],.017)
  lines.box(graphite,[-1.65,.72,.473],[.253,.032,.19],.01)
  lines.box(black,[-1.65,.738,.502],[.24,.018,.109],.007)
  lines.box(graphite,[-1.65,.75,.502],[.223,.012,.099],.007)
  lines.box(black,[-1.212,.748,-.502],[.071,.07,.241],.009)
  for(const s of sides){
    lines.path(black,[[-1.068,.72,s*.493],[-1.142,.734,s*.364],[-1.31,.691,s*.381],
      [-1.438,.703,s*.371],[-1.529,.685,s*.468]],.013)
    for(const x of [-1.4,-1.362,-1.324,-1.286])lines.disk(graphite,[x,.697,s*.377],X,.016,.011)
  }
  const trim=item('Radiator support, air guides and hood latch','frame',[-.34,.18,0])
  const x=r.radiatorX+.1
  trim.box(graphite,[-1.998,.656,0],[.176,.015,.942],.006)
  for(const z of [-.39,-.205,.205,.39])trim.disk(black,[-2.049,.664,z],Y,.011,.004,12)
  trim.box(graphite,[x,.65,0],[.131,.032,1.05],.01)
  trim.box(black,[x-.045,.67,0],[.023,.017,1.03],.005)
  trim.box(black,[x,.671,0],[.078,.016,.125],.005)
  trim.box(grey,[x,.68,0],[.027,.006,.075],.002)
  for(const sign of sides){
    trim.box(black,[x+.034,.554,sign*.455],[.04,.188,.04],.008)
    for(const z of [.146,.279,.422])trim.disk(iron,[x,.67,sign*z],Y,.01,.01,8)
  }
  const service=item('Washer filler and coolant expansion tank','cooling',[-.15,.29,.35])
  service.box(ivory,[-1.699,.596,.597],[.134,.137,.055],.021)
  service.disk(black,[-1.714,.676,.596],Y,.021,.031)
  service.path(iron,[[-1.709,.636,.595],[-1.8,.662,.574],[-1.813,.704,.518]],.024)
  service.disk(black,[-1.813,.714,.518],Y,.034,.019,24)
  service.box(grey,[-1.813,.725,.518],[.023,.004,.027])
}
