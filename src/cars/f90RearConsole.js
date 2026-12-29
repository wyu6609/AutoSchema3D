import {material} from './bodyKit.js'

// Locate each vent stack from the end face of the corresponding front
// console. Photographic references and trim assumptions in docs/references.
export function rearConsole(c,model){
  const {part,box,strip,rod,oval,gun,satin,trim,black,rubber,frontX,y,config:{floor}}=c
  const classic=model==='f90', touch=model==='g90', single=model==='m3'
  const end=classic?frontX+.3045:model==='x6' ? .26:frontX+.5105
  const top=classic?floor+.307:model==='x6'?floor+.294:y-.3565
  const depth=touch ? .083:.061
  const x=end+depth-.009
  const light=material('Rear climate display',0xcbe4fa,.06,.2,0x7cacc9)
  const blue=material('Cold air marker',0x4873d1,.1,.3,0x254693)
  const red=material('Warm air marker',0xda3d24,.1,.3,0x852418)
  const at=(u,v,d=0)=>[x+d,top+v,u]
  const ring=(mat,u,v,r,d,w)=>oval(mat,(a,b)=>at(a,b,d),u,v,r,r,w)
  part('Rear climate controls and adjustable air outlets',[.402,.281,.056])
  box(trim,x-depth/2,(top+floor+.041)/2,0,depth,top-floor-.015,.235,.018)
  box(black,...at(0,-.066,.003),.01,.107,.216,.005)
  for(const s of [-1,1]){
    const z=s*.054
    const slats=touch?3:5
    for(let i=0;i<slats;i++){
      const level=-.027-i*.057/(slats-1)
      box(gun,...at(z,level,.011),.015,.0045,.092,.002)
    }
    box(satin,...at(z,-.056,.019),.008,.006,.032,.002)
    strip(satin,[at(s*.098,-.012,.006),at(s*.111,-.023,.006),
      at(s*.111,-.167,.003),at(s*.098,-.204,.002)],.0026)
    if(!single){
      rod(gun,at(z-.019,-.102,.01),at(z+.019,-.102,.01),.007)
      for(let i=-3;i<=3;i++)box(satin,...at(z+i*.004,-.102,.017),.003,.009,.002)
    }
  }
  box(trim,...at(0,-.058,.011),.015,.096,single ? .024:.012,.003)
  const level=touch?-.205:-.157
  box(black,...at(0,level,.004),.012,touch ? .069:.061,.205,.005)
  for(const s of [-1,1]){
    const z=s*.076
    if(classic){
      rod(satin,at(z,level,.009),at(z,level,.029),.022,16)
      rod(black,at(z,level,.028),at(z,level,.032),.018,16)
      box(light,...at(z,level+.013,.033),.002,.006,.002)
    }else if(touch){
      for(const u of [s*.025,z])ring(light,u,level+.006,.015,.011,.0009)
    }else{
      for(let i=0;i<3;i++)box(gun,...at(z-s*i*.023,level-.013,.011),.006,.011,.021,.002)
    }
    const u=single?0:s*.05
    box(s<0?blue:red,...at(u+s*.014,level-.022,.011),.003,.002,.022)
    if(!classic){
      const h=touch?-.139:-.219
      box(satin,...at(s*.017,h,.003),.009,.009,.019,.003)
      box(rubber,...at(s*.017,h,.008),.004,.005,.015,.002)
    }
    if(single&&s<0)continue
    // A compact two-digit temperature readout on the glossy control panel.
    const centre=classic?s*.036:u
    const v=level+(touch?-.014:.006)
    for(const [k,segments] of ['abdeg','abcdef'].entries()){
      const z=centre-.006+k*.012
      for(const code of segments){
        const i='abcdefg'.indexOf(code)
        const a=[0,1,1,0,-1,-1,0][i],b=[2,1,-1,-2,-1,1,0][i]
        box(light,...at(z+.004*a,v+.0034*b,.011),.0016,a ? .0055:.0012,a ? .0012:.007)
      }
    }
  }
}
