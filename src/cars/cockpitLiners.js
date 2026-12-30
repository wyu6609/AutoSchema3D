import {builder,material,seq} from './bodyKit.js'

// The imported glass and the separately assembled running gear have different
// clearances. Keep these fitted returns with the fixed cabin in every pose.
export function touringLiners({id,skin,box,trim,rubber,base,config:{floor}},last){
  if(!['rs5','rs3','k5','f90'].includes(id))return
  const carpet=material('Moulded carpet',0x191b1f,.015,.9)
  const front=id==='rs5'?-.957:base+.018
  const sill=id==='f90'?.78:.74
  for(const s of [-1,1]){
    // The pressed outer sills run beside the carpet, below the door cards.
    skin(carpet,[[front+.035,.02],[front+.09,.065],[last-.11,.065],[last,.019]].map(([x,rise])=>[
      [x,floor-.021,s*(sill-.2)],[x,floor+rise,s*(sill-.116)],
      [x,floor+rise+.008,s*(sill+.021)],[x,floor-.033,s*(sill+.044)]
    ]))
  }
  // The transmission tunnel carries the prop shaft below the console on
  // both Audis. The K5 only needs clearance for its exhaust heat shield.
  const [half,top]=({rs5:[.267,.422],rs3:[.281,.408],f90:[.268,.381],k5:[.19,.313]})[id]
  const cap=(x,h)=>[
    [x,floor-.013,-half-.028],[x,floor+.037,-half],[x,h-.018,-half*.76],
    [x,h,-half*.65],[x,h,half*.65],[x,h-.018,half*.76],[x,floor+.037,half],[x,floor-.013,half+.028]
  ]
  skin(carpet,[cap(front,top),cap(-.6,top),cap(id==='rs5'?.451:.369,top),cap(id==='rs5'?.54:.492,floor+.047),cap(.62,floor-.004)])
  if(id==='rs5'){
    // Follow the RS 5's curved lower windshield, then tuck the firewall
    // under the original instrument pad and down to the toe boards.
    skin(trim,seq(36,t=>{
      const u=2*t-1,z=u*.78,bow=u*u
      return [[-1.137+.163*bow,.848+.033*bow,z],[-1.091+.146*bow,.889+.005*bow,z],
        [-1.038+.122*bow,.913-.022*bow,z],[-.903+.047*bow,.884-.023*bow,z],
        [-.937,.672,z],[-.948,.39,z],[-.814,floor-.004,z]]
    }))
    box(rubber,-1.034,.906,0,.045,.009,.585,.004)
  }
  if(id==='k5'){
    // Link the parcel shelf to the body over each rear wheel tub.
    for(const s of [-1,1])skin(carpet,[[.849,.484,.114],[.992,.661,.132],[1.124,.71,.147],[1.295,.798,.147],
      [1.625,.798,.147],[1.78,.755,.136],[1.97,.656,.08]].map(([x,y,d])=>[
        [x,y-.084,s*.615],[x,y,s*.645],[x,y+.014,s*(.654+d)],[x,y-.055,s*(.731+d)]
      ]))
    skin(trim,seq(22,t=>[[-1.037,.941,1.484*(t-.5)],[-.979,.977,1.484*(t-.5)],[-.927,.835,1.484*(t-.5)]]))
  }
  if(id==='f90'){
    box(carpet,1.028,.338,0,.154,.066,1.143,.018)
    skin(trim,seq(10,t=>[[-.99,.861,1.236*(t-.5)],[-.911,.902,1.236*(t-.5)],[-.784,.84,1.236*(t-.5)]]))
    // Raised footrest where the transfer case flares to the driver's side.
    skin(carpet,[[-.626,.464],[-.538,.512],[-.452,.496],[-.403,.343],[-.29,.277]].map(([x,h])=>[
      [x,h,.11],[x,h,.222],[x,floor-.006,.291]
    ]))
  }
}

// Imported seats, door cards and consoles stay intact. Batch the local
// carpet pieces under their existing selectable floor or lining group.
export function importedLiner(group,id){
  const {begin,box,skin,finish}=builder(()=>group)
  begin()
  const carpet=material('Charcoal floor carpet',0x191c20,.01,.93)
  if(id==='model3'){
    // Flat EV floor with a raised bearing surface over each crossmember.
    skin(carpet,[[-.887,.269],[-.366,.274],[-.335,.333],[-.217,.333],[-.184,.277],
      [.319,.277],[.38,.333],[.493,.333],[.532,.282],[.736,.282],[.938,.447],[1.025,.462]].map(([x,y])=>[
      [x,y+.046,-.682],[x,y,-.606],[x,y,.606],[x,y+.046,.682]
    ]))
  }else if(id==='civic'){
    box(carpet,.446,.284,0,.14,.032,1.108,.012)
    for(const s of [-1,1])box(carpet,-.211,.283,s*.163,1.192,.033,.074,.012)
  }else if(id==='camryhybrid'){
    box(carpet,-.133,.267,0,1.398,.05,1.437,.018)
    skin(carpet,seq(12,t=>[[-1.125,.885,t-.5],[-.914,.842,t-.5],[-.891,.302,t-.5],[-.777,.264,t-.5]]))
    box(carpet,-.048,.293,0,1.41,.049,.368,.019)
  }else if(id==='supra'){
    for(const s of [-1,1])box(carpet,.233,.216,s*.661,.098,.019,.088,.008)
    box(carpet,.066,.226,0,.887,.028,.521,.011)
    skin(carpet,seq(20,t=>{
      const u=2*t-1,bow=.089*u*u,z=.655*u
      return [[-.779+bow,.783,z],[-.63+bow,.86,z],[-.503+bow,.872,z],[-.443+bow,.802,z]]
    }))
  }
  finish()
}
