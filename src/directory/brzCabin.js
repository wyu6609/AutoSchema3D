import {material,seq} from '../cars/bodyKit.js'

export function brzCabin({begin,box,rod,bead,skin,seal,steel,black}){
  const cab=(name,d)=>begin(name,d,'cab')
  const cloth=material('Black cloth',0x232329,.017,.88)
  const knit=material('Woven insert',0x414047,.02,.81)
  const stitch=material('Red stitching',0xa81624,.05,.686)
  const dial=material('Digital instrument',0x92b5ce,.13,.286,0x16304b)
  const loop=(f,r,m,b)=>bead(m,seq(40,t=>f(r*Math.cos(t*6.283),r*Math.sin(t*6.283))),b)
  cab('Stepped floor and transmission tunnel',[.021,.329,0])
  for(const s of [-1,1])box(cloth,-.241,.322,.497*s,1.123,.032,.525,.014)
  box(seal,-.161,.469,0,1.332,.026,.488,.012)
  for(const s of [-1,1])box(seal,-.24,.39,s*.244,1.116,.154,.018,.007)
  box(cloth,.65,.419,0,.655,.043,1.303,.014)
  box(cloth,1.506,.662,0,1.001,.034,1.293,.015)
  for(const s of [-1,1]){
    cab('Row 1 seat '+(s>0?'driver':'passenger'),[.102,.732,s*.688])
    const z=s*.388
    for(const q of [-1,1])box(black,.036,.368,z+.163*q,.568,.063,.04,.009)
    box(cloth,.041,.442,z,.516,.132,.504,.06)
    box(knit,.039,.496,z,.47,.039,.324,.019)
    for(const q of [-1,1]){
      box(cloth,.028,.497,z+.205*q,.446,.123,.117,.05)
      bead(stitch,[[-.157,.551,z+.178*q],[.214,.551,z+.178*q]],.004)
      rod(steel,[.346,.884,z+.067*q],[.367,1.024,z+.067*q],.009)
    }
    // Inclined shell with wraparound lumbar wings and narrowed shoulders.
    const point=(u,v,d=0)=>[.198+.142*v-.113*u*u*Math.sin(3.14*v)+d,.485+.517*v,z+u*(.267-.103*v**5)]
    skin(cloth,seq(18,t=>seq(19,u=>point(2*u-1,t))))
    skin(knit,seq(16,t=>seq(14,u=>point((2*u-1)*.61,t*.936,-.005))))
    skin(cloth,seq(18,t=>seq(19,u=>point(2*u-1,t,.081))))
    for(const q of [-1,1]){
      skin(cloth,seq(18,t=>[point(q,t),point(q,t,.081)]))
      bead(stitch,seq(21,t=>point(.627*q,t,-.004)),.004)
    }
    box(cloth,.38,1.048,z,.147,.197,.224,.062)
    cab('Row 2 seat '+(s>0?'left':'right'),[.719,.591,s*.514])
    box(cloth,.763,.489,z,.418,.113,.453,.045)
    box(knit,.75,.536,z,.383,.036,.321,.018)
    box(cloth,.963,.691,z,.143,.41,.431,.053)
    box(knit,.902,.709,z,.034,.302,.276,.015)
    box(cloth,.982,.937,z,.151,.162,.226,.045)
  }
  cab('Dashboard with 7-inch gauge cluster',[-.52,.713,0])
  box(seal,-.544,.755,0,.344,.158,1.434,.067)
  box(cloth,-.56,.647,-.382,.293,.163,.531,.043)
  box(black,-.408,.809,.386,.218,.195,.356,.054)
  box(dial,-.294,.815,.386,.014,.119,.249,.006)
  loop((u,v)=>[-.282,.817+v,.386+u],.051,black,.009)
  for(const s of [-1,1]){
    rod(steel,[-.432,.754,.634*s],[-.369,.754,.634*s],.064,23)
    rod(black,[-.381,.754,.634*s],[-.361,.754,.634*s],.055,23)
    for(const y of [.726,.753,.78])box(seal,-.358,y,.634*s,.015,.007,.081)
  }
  cab('STARLINK 8-inch display and climate controls',[-.25,.822,-.225])
  box(black,-.391,.666,0,.158,.326,.268,.023)
  box(dial,-.306,.711,0,.016,.114,.169,.007)
  for(let i=0;i<3;i++){
    const z=.082*(i-1)
    rod(steel,[-.324,.579,z],[-.281,.579,z],.034,24)
    rod(black,[-.299,.579,z],[-.279,.579,z],.029,24)
  }
  cab('Manual selector and handbrake console',[.046,.731,-.12])
  box(seal,.087,.501,0,.769,.122,.257,.044)
  box(black,.235,.567,0,.39,.054,.229,.023)
  rod(cloth,[-.143,.556,0],[-.143,.609,0],.061,20)
  rod(steel,[-.143,.597,0],[-.143,.659,0],.014)
  box(black,-.143,.672,0,.064,.068,.064,.031)
  rod(cloth,[.17,.548,.111],[-.062,.61,.111],.021)
  cab('Three spoke steering wheel',[-.124,.622,.413])
  const at=(u,v)=>[-.191-.281*v,.729+v,.386+u]
  rod(seal,[-.427,.606,.386],at(0,0),.043)
  loop(at,.174,cloth,.019)
  loop(at,.155,stitch,.003)
  for(const [u,v] of [[.163,.012],[-.163,.012],[0,-.161]])rod(black,at(0,0),at(u,v),.026)
  box(cloth,...at(0,0),.064,.109,.129,.029)
  for(const [key,z] of [['Clutch',.513],['Brake',.388],['Accelerator',.262]]){
    cab(key+' pedal',[-.279,.192,z])
    rod(black,[-.594,.596,z],[-.498,.428,z],.013)
    box(steel,-.493,.427,z,.018,.083,.064,.008)
    for(let i=-1;i<2;i++)box(seal,-.483,.427+i*.019,z,.006,.006,.05)
  }
  cab('EyeSight stereo camera housing',[-.401,.969,0])
  for(const s of [-1,1]){
    box(seal,-.052,1.171,s*.146,.148,.066,.083,.019)
    rod(black,[-.093,1.167,s*.146],[-.142,1.167,s*.146],.026,17)
  }
}
