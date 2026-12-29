import {joint} from '../cars/motorCore.js'

const steel=0xb2bdc7,iron=0x454e57,bronze=0xab6a44,alloy=0x8796a2,rubber=0x283038
const {PI,sin,cos}=Math

// FA24 turbo models. Engine coordinates in mm, +Z towards the gearbox.
// The two scrolls each get pulses 360 crank degrees apart in 1-3-2-4 order.
// Routing, pipe diameters and demonstration shaft speed are illustrative.
export function turboBoxer({make,mounts,local,surface,deck,journals,moving}){
  const tx=72,ty=-93,tz=-237
  for(const row of [0,1]){
    const ports=journals.filter(j=>Math.floor((j.number-1)/2)===row)
    const z=tz+28+row*22
    const pair=make('engine',(row?'Rear':'Front')+' pair exhaust collector',[0,-.24,row?.23:-.23])
    surface(pair,({tube})=>{
      for(const {number,z:port} of ports){
        const s=number%2?1:-1
        tube(bronze,17,[[s*(deck+31),-72,port],[s*(deck+22),-121,port],
          [s*187,-139,port-41],[s*143,-139,z+47],[tx,-140,z]])
      }
    })
  }

  // A common shaft joins the two-entry turbine to one compressor wheel.
  const unit=(name,offset,housing)=>joint(make('boost',name,offset,housing),tx,ty,tz)
  const shell=unit('Twin-scroll turbocharger housings',[.3,-.21,-.31],true)
  surface(shell,({sleeve,disk,tube})=>{
    for(const z of [28,50]){
      sleeve(bronze,0,0,z,56,29,20)
      tube(bronze,13,[[0,-48,z],[-36,-36,z],[-48,2,z],[-29,36,z],[8,43,z]])
    }
    sleeve(steel,0,0,39,57,29,3)
    sleeve(iron,0,0,67,35,28,19)
    disk(iron,0,0,0,23,42)
    sleeve(alloy,0,0,-36,47,27,34)
    sleeve(steel,0,0,-62,33,26,25)
    tube(steel,14,[[48,0,-36],[35,-30,-36],[0,-38,-36],[-34,-11,-36],[-28,22,-36]])
  })
  const shaft=unit('Turbine, shaft and compressor',[.26,.15,-.17])
  surface(shaft,({disk,box})=>{
    disk(steel,0,0,0,6,113)
    for(const s of [-1,1]){
      disk(s>0?bronze:alloy,0,0,s*37,11,31)
      for(let i=0;i<10;i++){
        const a=i*PI/5
        box(s>0?bronze:steel,17*cos(a),17*sin(a),s*37,18,3,22,a+s*.42)
      }
    }
  })
  moving.push(({theta})=>{shaft.rotation.z=theta*4.3})

  const downpipe=make('exhaust','Turbine outlet and downpipe',[.36,-.18,.18])
  surface(downpipe,({tube,disk})=>{
    const outlet=local(mounts.exhaust[0])
    tube(iron,27,[[tx,ty,tz+70],[105,-121,-128],[205,-136,-105],
      [273,-136,36],[254,-121,214],outlet])
    disk(steel,...outlet,35,15)
  })

  // The existing airbox feeds the compressor. The outlet crosses the
  // overhead air-to-air core before reaching the central throttle.
  const intake=make('intake','Compressor inlet and charge pipes',[-.24,.3,-.16])
  surface(intake,({tube})=>{
    tube(rubber,27,[[-302,158,13],[-307,102,-119],[-268,-10,-279],
      [-103,-70,-335],[44,ty,-335],[tx,ty,tz-69]])
    tube(alloy,22,[[tx+45,ty,tz-36],[175,-72,-264],[243,70,-181],
      [236,206,-29],[172,249,145]])
    tube(rubber,25,[[-172,249,145],[-150,222,251],[-36,189,245],[0,174,137]])
  })
  const cooler=make('boost','Top-mounted charge air intercooler',[0,.48,.16])
  surface(cooler,({box})=>{
    box(iron,0,249,145,300,46,141)
    for(const side of [-1,1])box(alloy,side*163,249,145,31,56,153)
    for(let i=-11;i<=11;i++)box(steel,0,274,145+i*6,300,4,3)
  })
}

// WRX manual transaxle. World coordinates in metres. The rear output
// stays on the tunnel centreline while a parallel shaft drives the front
// pinion. The chassis builds both half-shafts from the same frontOutput.
export function manualCentreDrive({item,motor},transfer,ratio){
  const X=[1,0,0],Z=[0,0,1]
  const [x,y,z]=motor.frontOutput
  const [cx,cy,cz]=transfer
  const centre=item('Centre differential and viscous coupling','drive',[.13,.19,.16],
    {pivot:transfer,dir:X,speed:ratio})
  centre.disk(steel,transfer,X,.022,.207)
  for(let i=-4;i<=4;i++)centre.disk(i%2?bronze:iron,[cx+.009*i,cy,cz],X,.062,.006,24)
  centre.disk(steel,[cx-.053,cy,cz],X,.041,.023)
  centre.disk(bronze,[cx+.064,cy,cz],X,.044,.018)

  const pin=[x+.072,y-.069,z-.047],tail=[cx+.064,pin[1],pin[2]]
  const drive=item('Front final drive return shaft and pinion','drive',[0,-.2,.12],
    {pivot:pin,dir:X,speed:-ratio})
  drive.rod(iron,pin,tail,.015)
  drive.disk(steel,tail,X,.04,.018,24)
  drive.disk(bronze,pin,X,.021,.05,20)
  const coupling=item('Front differential and output stubs','drive',[-.16,-.11,.22],
    {pivot:motor.frontOutput,dir:Z})
  coupling.disk(iron,motor.frontOutput,Z,.047,.131)
  coupling.disk(steel,motor.frontOutput,Z,.019,.3)
  coupling.disk(bronze,[x,y,z-.046],Z,.077,.018,32)
  for(const s of [-1,1])coupling.disk(steel,[x,y,z+s*.131],Z,.032,.038)
  const shell=item('Front differential case and return shaft tube','drive',[-.16,.17,.16],{housing:true})
  shell.disk(alloy,motor.frontOutput,Z,.094,.16,24)
  shell.rod(alloy,pin,tail,.023)
  shell.disk(iron,tail,X,.052,.043)
}
