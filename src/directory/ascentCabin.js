import {material,seq} from '../cars/bodyKit.js'

// Base trim seats eight, with two split benches and a portrait STARLINK unit.
export function ascentCabin({begin,box,rod,bead,skin,seal,trim,black,silver}){
  const fabric=material('Slate Black Cloth',0x303438,.044,.861)
  const knit=material('Woven seat centres',0x42454a,.016,.803)
  const screen=material('Display glass',0x0f2133,.17,.144,0x162738)
  const ink=material('Scale markings',0xd6edff,.09,.332,0x455a6a)
  const cab=(name,d)=>begin(name,d,'cab')
  cab('Stepped cabin floor and cargo deck',[.24,.349,0])
  for(const [x,y,w,d] of [[-.31,.478,.853,1.526],[.566,.527,.921,1.46],[1.329,.595,.623,.815],[1.983,.755,.734,1.205]])
    box(seal,x,y,0,w,.029,d,.011)
  for(const s of [-1,1])box(seal,-.892,.483,s*.452,.302,.033,.612,.012)
  // Rows mounted on raised rails, rear bench narrowed between wheel wells.
  for(const [j,[x,y,h,loc]] of [[-.307,.719,1.476,[-.393,.393]],[.612,.768,1.502,[-.486,0,.486]],[1.412,.878,1.496,[-.374,0,.374]]].entries()){
    for(const [i,z] of loc.entries()){
      const w=j===2?.371:j===1?.48:.513
      cab('Row '+(j+1)+' seat '+(i+1),[j*.46-.25,.8+.372*j,1.96*z])
      for(const s of [-1,1]){
        box(trim,x-.014,y-(j===2?.106:.163),z+s*w*.324,.368,j===2?.066:.206,.037,.013)
        box(fabric,x-.023,y-.036,z+s*w*.391,.421,.134,.083,.039)
        rod(silver,[x+.201,h-.202,z+s*.048],[x+.229,h,z+s*.048],.007)
      }
      box(fabric,x,y-.091,z,j===2?.39:.468,.145,w-.009,.056)
      box(knit,x-.041,y-.019,z,.342,.058,w*.698,.026)
      box(fabric,x+.184,(y+h)/2-.091,z,.144,h-y-.091,w-.012,.061)
      box(knit,x+.106,(y+h)/2-.075,z,.046,h-y-.218,w*.722,.018)
      box(fabric,x+.233,h-.041,z,.122,.158,w*.548,.041)
      for(const a of [-1,1])box(fabric,x+.12,(y+h)/2-.081,z+w*a*.393,.127,h-y-.207,.092,.044)
      box(black,x+.073,y+.049,z+(i?.408:-.408)*w,.059,.076,.029,.009)
    }
  }
  cab('Dashboard and STARLINK portrait display',[-.465,1.058,0])
  box(fabric,-.885,1.041,0,.356,.295,1.56,.081)
  box(trim,-.72,1.019,0,.085,.096,1.511,.031)
  box(fabric,-.814,.832,-.401,.264,.226,.638,.044)
  box(black,-.675,.867,-.389,.022,.021,.141,.008)
  for(const s of [-1,1]){
    box(black,-.693,1.057,s*.684,.077,.142,.128,.021)
    for(let j=0;j<6;j++)box(trim,-.647,1.011+j*.018,s*.684,.012,.008,.104)
    bead(silver,[[-.664,.956,s*.763],[-.664,.956,s*.226],[-.661,1.098,s*.193]],.006)
    box(black,-.668,1.025,.154*s,.065,.193,.069,.019)
    for(let j=0;j<7;j++)box(trim,-.633,.958+j*.024,.154*s,.016,.007,.057)
    for(const y of [.921,1.095])rod(silver,[-.633,y,.098*s],[-.61,y,.098*s],.018,16)
  }
  box(black,-.661,1.021,0,.088,.318,.229,.023)
  box(screen,-.615,1.029,0,.006,.254,.154,.003)
  for(const z of [-.043,0,.043])for(const y of [.996,1.052,1.108])box(ink,-.611,y,z,.004,.025,.024)
  for(const z of [.318,.472]){
    rod(black,[-.744,1.118,z],[-.655,1.118,z],.077,31)
    for(let j=0;j<25;j++){
      const a=(.8+j*.058)*Math.PI
      const tick=r=>[-.651,1.118+r*Math.sin(a),z+r*Math.cos(a)]
      rod(ink,tick(.066),tick(j%4?.061:.055),.0013,5)
    }
    rod(ink,[-.654,1.118,z],[-.653,1.154,z-.024],.003)
  }
  cab('Steering wheel, paddles and column',[-.26,1.296,.586])
  const p=(u,r)=>[-.478-.294*r*Math.sin(u),1.015+r*Math.sin(u),.396+r*Math.cos(u)]
  rod(seal,[-.754,.908,.396],p(0,0),.041,19)
  bead(fabric,seq(42,u=>p(u*Math.PI*2,.179)),.018,9)
  for(const a of [0,Math.PI,1.5*Math.PI])rod(black,p(a,0),p(a,.174),.026)
  box(trim,...p(0,0),.074,.121,.14,.028)
  for(const s of [-1,1])box(silver,-.544,1.051,.396+.116*s,.011,.091,.031,.005)
  for(const s of [-1,1]){
    box(black,-.447,1.017,.396+s*.113,.017,.047,.055,.007)
    for(let j=0;j<3;j++)box(ink,-.436,1.017,.396+s*.113+.014*(j-1),.003,.005,.004)
  }
  cab('Console, shifter and cupholders',[0,.883,.035])
  box(trim,-.313,.592,0,.757,.319,.252,.04)
  box(fabric,-.048,.772,0,.226,.081,.239,.032)
  rod(silver,[-.526,.73,0],[-.495,.878,0],.017)
  box(black,-.495,.881,0,.069,.068,.088,.023)
  for(const z of [-.055,.055])rod(black,[-.279,.739,z],[-.279,.759,z],.046,23)
}
