import {X,Y,Z,circle,rot} from './castings.js'

// Hydraulic topology references and fitment limits in docs/fleet-brakes.md.
// Positions in metres. The four line seats stay on the pressure block.
const alloy=0x8d9ba6,steel=0xc9d2d8,graphite=0x414e60,black=0x18202a
const copper=0xb86d3e,brass=0xc4a362,ivory=0xe2dfc8,pcb=0x166053
const sides=[-1,1]

function reservoir(g,x,y,z,w){
  g.box(ivory,[x,y,z],[w,.067,.091],.015)
  g.box(0xfaf5db,[x,y+.003,z],[w+.004,.006,.093])
  g.disk(black,[x-w*.19,y+.041,z],Y,.029,.019,22)
  g.disk(0xe6b437,[x-w*.19,y+.052,z],Y,.02,.003,16)
  for(const t of sides)g.disk(graphite,[x+t*w*.28,y-.041,z],Y,.013,.029,12)
}

// A single pressure generator and valve body replaces the external
// master-to-ABS pipes and vacuum canister on integrated systems.
export function integratedBrake(build,x,y,z,driver){
  const a=x-.029,b=y,c=z+.018*driver
  const block=build('Integrated brake hydraulic block',[0,.12,.13*driver],
    'The pressure generator and wheel valves share a hydraulic block. Four outlets feed the wheel circuits.')
  block.box(alloy,[a,b,c-.04*driver],[.156,.108,.133],.008)
  block.disk(graphite,[a+.099,b,c-.059*driver],X,.051,.05,24)
  for(const t of sides){
    block.bar(steel,[a-.07,b+.032*t,c+.027*driver],[a+.068,b+.032*t,c+.027*driver],.007,.009)
    for(const u of sides)block.disk(steel,[a+.119,b+.039*t,c+(-.059+.038*u)*driver],X,.006,.019,6)
  }
  block.disk(alloy,[a+.11,b,c-.059*driver],X,.057,.012,28)
  const fluid=build('Brake fluid reservoir and level sensor',[-.07,.36,0],
    'Two supply ports connect the reservoir to the brake unit. The float switch monitors fluid level.')
  reservoir(fluid,a,b+.103,c-.073*driver,.147)
  fluid.box(graphite,[a+.063,b+.094,c-.117*driver],[.053,.023,.035],.004)
  fluid.box(black,[a+.087,b+.094,c-.117*driver],[.027,.017,.025])

  const input=build('Pedal input and travel sensor',[.31,.12,-.045*driver],
    'Pedal travel supplies the braking request while the simulator provides resistance.')
  const rear=c-.059*driver
  input.disk(steel,[a+.176,b,rear],X,.011,.124,14)
  for(let i=0;i<5;i++)input.disk(black,[a+.121+i*.009,b,rear],X,.034-.002*i,.007,16)
  input.box(graphite,[a+.145,b+.029,rear],[.061,.02,.029],.004)
  for(const t of sides)input.box(alloy,[a+.245,b,rear+t*.01],[.045,.027,.006])
  input.disk(steel,[a+.259,b,rear],Z,.008,.038,10)
  const sim=build('Pedal feel simulator piston and spring',[.13,-.13,-.26*driver],
    'The spring behind the simulator piston gives the pedal a progressive return force.')
  sim.disk(steel,[a+.038,b-.025,c-.121*driver],X,.014,.102,16)
  sim.disk(black,[a+.073,b-.025,c-.121*driver],X,.019,.013,14)
  sim.path(brass,Array.from({length:73},(_,i)=>[a-.069+.091*i/72,b-.025+.015*Math.sin(i*Math.PI/4),c-.121*driver+.015*Math.cos(i*Math.PI/4)]),.0027,72,5)
  sim.disk(graphite,[a-.072,b-.025,c-.121*driver],X,.018,.009,18)

  const motor=build('Brake pressure motor and windings',[-.21,-.12,.06*driver],
    'An electric motor drives the hydraulic piston independently of the pedal position.')
  const h=b-.008,d=c-.059*driver
  motor.lathe(graphite,[a-.132,h,d],X,[[.032,-.049],[.046,-.047],[.048,-.043],[.048,.041],[.045,.049],[.032,.049],[.032,-.049]],26)
  circle(12,t=>motor.disk(copper,[a-.132,h+.035*Math.sin(t),d+.035*Math.cos(t)],X,.007,.105,7))
  motor.disk(steel,[a-.132,h,d],X,.026,.094,22)
  motor.disk(alloy,[a-.106,h,d],X,.008,.164,12)
  const piston=build('Pressure piston and drive screw',[-.05,-.245,.2*driver],
    'The screw drive converts motor rotation into piston travel. The piston pressurizes the wheel circuits.')
  piston.disk(steel,[a-.023,h,d],X,.013,.093,16)
  for(let i=0;i<9;i++)piston.disk(graphite,[a-.067+.006*i,h,d],X,.015,.002,14)
  piston.disk(alloy,[a+.021,h,d],X,.024,.039,22)
  for(const t of sides)piston.disk(black,[a+.021+t*.012,h,d],X,.025,.004,18)

  const valves=build('Wheel pressure valves and solenoid coils',[.036,-.074,.34*driver],
    'Each illustrated channel has inlet and release valves to regulate the pressure at a wheel.')
  for(const h of sides)for(let j=-1.5;j<=1.5;j++){
    const p=[a+j*.032,b+h*.021,c+.039*driver]
    valves.disk(steel,p,Z,.007,.043,12)
    valves.disk(copper,p,Z,.011,.023,14)
    for(const t of sides)valves.disk(black,[p[0],p[1],p[2]+t*.012],Z,.013,.004,14)
  }
  const ecu=build('Brake controller and harness socket',[-.09,.225,.48*driver],
    'The controller coordinates the pressure motor and wheel valves using pedal and wheel speed signals.')
  ecu.box(pcb,[a,b,c+.063*driver],[.145,.103,.006])
  for(let i=-2;i<=2;i++){
    ecu.box(black,[a+i*.025,b+.024,c+.069*driver],[.018,.026,.007])
    ecu.box(steel,[a+i*.025,b-.031,c+.069*driver],[.013,.019,.006])
  }
  ecu.box(graphite,[a+.057,b,c+.085*driver],[.031,.091,.038],.005)
  for(let j=-3;j<=3;j++)ecu.box(brass,[a+.056,b+j*.011,c+.105*driver],[.016,.003,.006])
  const cover=build('Brake electronics cover',[.17,.19,.54*driver],
    'The removable cover protects the valve drivers and signal board.', 'brakeControls',true)
  cover.box(black,[a-.017,b,c+.083*driver],[.12,.115,.016],.006)
  for(let j=-3;j<=3;j++)cover.box(graphite,[a-.017,b+j*.014,c+.092*driver],[.108,.004,.005])
  for(const t of sides)for(const u of sides)cover.disk(steel,[a-.017+t*.052,b+u*.049,c+.093*driver],Z,.004,.01,6)
  return {a,b,c,block}
}

// Racing pedal box: each axle has a master and supply, linked by the bias bar.
export function racePedalBox(build,x,y,z){
  const bar=build('Brake pedal and balance bar',[.29,-.09,0],
    'The balance bar splits pedal force between the front and rear master cylinders.')
  bar.bar(graphite,[x+.184,y-.156,z],[x+.184,y+.108,z],.027,.031)
  bar.box(steel,[x+.197,y+.092,z],[.025,.09,.069],.005)
  for(let i=-2;i<=2;i++)bar.box(black,[x+.211,y+.093+.015*i,z],[.006,.006,.06])
  bar.disk(steel,[x+.176,y,z],Z,.011,.224,16)
  bar.disk(brass,[x+.176,y,z],Z,.019,.041,14)
  const ports=[]
  for(const s of sides){
    const d=z+s*.076
    const master=build((s<0?'Front':'Rear')+' circuit master cylinder',[-.016,.14,s*.17],
      'A separate pushrod and hydraulic master cylinder supply this axle.')
    master.disk(alloy,[x,y,d],X,.027,.153,22)
    master.disk(steel,[x+.123,y,d],X,.009,.114,14)
    master.disk(brass,[x+.176,y,d],Z,.016,.024,14)
    master.disk(graphite,[x+.067,y,d],X,.035,.012,20)
    for(let j=0;j<5;j++)master.disk(black,[x+.078+j*.008,y,d],X,.022-j*.002,.006,14)
    reservoir(master,x,y+.07,d,.093)
    ports.push([x-.078,y,d])
  }
  return ports
}
