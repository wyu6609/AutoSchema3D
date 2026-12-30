import {X,Y,Z} from './castings.js'

const polymer=0x273442,steel=0xc5cfd8,blue=0x3277aa,alloy=0x86949e

// Couplers anchor on the ends of the coolant tubes. The sealing lands,
// O-ring and stainless retaining clip separate with the receiving port.
export function coolantCoupler(g,[x,y,z],s){
  const at=d=>[x+s*d,y,z]
  g.disk(polymer,at(.013),X,.018,.037,16)
  g.disk(steel,at(.004),X,.02,.004,16)
  g.disk(blue,at(.009),X,.019,.003,16)
  g.disk(steel,at(.029),X,.019,.004,16)
  for(const side of [-1,1])g.box(steel,[x+s*.02,y+.003,z+side*.018],[.003,.034,.003])
  g.box(steel,[x+s*.02,y+.02,z],[.003,.003,.039])
}

// Underfloor thermal circuit. The longitudinal and transverse banks use
// different headers. Each pair of ports stays on the pack during separation.
export function packConnections(g,{L,base},length,width,plaid,truck){
  const y=base+(truck?.088:.054)
  for(const s of [-1,1]){
    const inlet=[-L*.5,y,s*(truck?.067:.372)]
    coolantCoupler(g,inlet,-1)
    const end=length*.5+.008
    if(plaid){
      g.path(blue,[inlet,[-L*.5+.065,y,s*.444],[-1.088,y,s*.652],[-.996,y,s*end]],.011,16)
    }else if(s<0){
      g.path(blue,[inlet,[-L*.5+.023,y,inlet[2]],[-end,y,inlet[2]]],.01,8)
    }else{
      const rail=width*.5-.033
      g.path(blue,[inlet,[-L*.5+.02,y,inlet[2]],[-L*.5+.024,y,rail*.77],
        [-end+.015,y,rail],[0,y,rail],[end-.045,y,rail],[end,y,rail-.055]],.009,42)
    }
  }
}

export function inverterPump(item){
  // bZ4X electric pump and expansion tank on the front inverter loop.
  const pump=item('Inverter water pump and reserve tank','cooling',[-.32,.32,.39])
  const center=[-1.276,.52,.522]
  pump.disk(polymer,center,Z,.047,.097,22)
  pump.disk(alloy,[-1.276,.52,.477],Z,.051,.019,22)
  pump.box(polymer,[-1.276,.497,.555],[.109,.048,.042],.005)
  pump.box(0xdadfc9,[-1.268,.665,.536],[.141,.122,.106],.018)
  pump.box(0xb9cdbe,[-1.268,.646,.536],[.145,.007,.114])
  pump.disk(polymer,[-1.268,.733,.536],Y,.034,.021,20)
  pump.disk(0xecba3c,[-1.268,.745,.536],Y,.023,.003,20)
  pump.path(polymer,[center,[-1.208,.533,.534],[-1.215,.628,.54]],.011,16)
  pump.path(blue,[[-1.9,.52,.34],[-1.77,.5,.518],[-1.385,.52,.519],center],.012,17)
  pump.path(polymer,[[-1.276,.52,.47],[-1.316,.539,.356],[-1.504,.537,.204],[-1.65,.576,.073]],.013,20)
}
