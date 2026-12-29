import {material,seq} from '../cars/bodyKit.js'

export function crosstrekCabin({begin,skin,box,bead,rod,trim,black,silver,seal}){
  const cab=(name,d)=>begin(name,d,'cab')
  const cloth=material('Gray cloth',0x616468,.021,.796)
  const weave=material('Seat textile',0x818388,.017,.854)
  const screen=material('LCD',0x122232,.176,.165,0x12263a)
  const ink=material('Switch legends',0xceebfa,.11,.198,0x679ab3)
  cab('Front footwells, rear floor and cargo deck',[.148,.382,0])
  box(seal,-.142,.469,0,1.202,.034,1.468,.017)
  box(seal,.731,.537,0,.628,.033,1.264,.014)
  box(seal,1.519,.724,0,1.01,.051,1.113,.025)
  for(const [j,x,y,h,centres] of [[1,-.157,.676,1.314,[-.38,.38]],[2,.727,.718,1.324,[-.446,0,.446]]]){
    for(const [index,z] of centres.entries()){
      const w=j===1?.511:.441
      cab('Row '+j+' seat '+(index+1),[j*.497-.68,.792+j*.214,1.91*z])
      box(cloth,x,y-.071,z,.43,.143,w-.005,.057)
      box(weave,x-.01,y-.017,z,.381,.057,w*.686,.027)
      for(const q of [-1,1]){
        box(trim,x-.014,y-.141,z+q*.145,.363,.097,.033,.013)
        box(cloth,x,y-.015,z+w*.403*q,.417,.099,.086,.042)
        rod(silver,[x+.233,h-.194,z+q*.056],[x+.257,h-.034,z+q*.056],.008)
      }
      const shell=(a,b,d=0)=>[x+.106+.094*b-.067*a*a*Math.sin(Math.PI*b)+d,y-.042+b*(h-y-.089),z+a*w*(.478-.116*b**4)]
      for(const d of [0,.099])skin(cloth,seq(17,b=>seq(19,a=>shell(2*a-1,b,d))))
      for(const a of [-1,1])skin(cloth,seq(17,b=>[shell(a,b),shell(a,b,.099)]))
      skin(weave,seq(15,b=>seq(15,a=>shell((2*a-1)*.671,.918*b,-.004))))
      box(cloth,x+.258,h-.016,z,.147,.166,.236,.055)
    }
  }
  cab('Dashboard and twin seven-inch STARLINK displays',[-.471,1.025,0])
  box(trim,-.726,.938,0,.348,.228,1.451,.062)
  box(cloth,-.685,.789,-.392,.251,.193,.528,.048)
  box(black,-.536,.962,0,.093,.372,.236,.031)
  for(const s of [-1,1]){
    const y=.962+.078*s
    box(screen,-.482,y,0,.017,.093,.153,.008)
    for(const z of [-.05,0,.05])for(const v of [-.018,.018])box(ink,-.471,y+v,z,.007,.014,.022,.003)
    rod(silver,[-.494,1.034,s*.098],[-.466,1.034,s*.098],.016,19)
    for(const [z,w] of [[.151,.056],[.636,.118]]){
      box(black,-.549,.982,s*z,.043,.137,w,.016)
      for(let i=0;i<5;i++)box(seal,-.521,.942+i*.021,s*z,.013,.007,w-.008)
    }
    bead(silver,[[-.55,.893,.69*s],[-.543,.893,.203*s],[-.523,.967,.19*s]],.005)
  }
  for(const z of [.307,.454]){
    rod(black,[-.689,1.034,z],[-.506,1.034,z],.071,26)
    for(let i=0;i<23;i++){
      const a=i*.201-.684
      const tick=r=>[-.501,1.034+r*Math.sin(a),z+r*Math.cos(a)]
      rod(ink,tick(.061),tick(i%4?.057:.052),.0015,5)
    }
    rod(ink,[-.499,1.034,z],[-.501,1.062,z-.021],.002)
  }
  cab('Steering wheel and audio controls',[-.274,1.097,.56])
  const p=(a,r)=>[-.329-.297*r*Math.sin(a),.905+r*Math.sin(a),.38+r*Math.cos(a)]
  rod(seal,[-.615,.849,.38],p(0,0),.044,18)
  bead(trim,seq(46,u=>p(u*Math.PI*2,.176)),.019,10)
  for(const a of [0,Math.PI,1.5*Math.PI])rod(black,p(a,0),p(a,.168),.027)
  box(seal,...p(0,0),.063,.11,.131,.029)
  for(const s of [-1,1]){
    box(black,-.306,.91,.38+s*.112,.026,.051,.063,.01)
    for(const i of [-1,0,1])box(ink,-.292,.92,.38+s*.112+.016*i,.004,.007,.006)
  }
  cab('Console, CVT selector and cup holders',[.012,.803,.024])
  box(trim,-.171,.578,0,.712,.18,.224,.036)
  box(cloth,.076,.687,0,.232,.087,.211,.038)
  rod(silver,[-.384,.648,0],[-.36,.776,0],.018)
  box(black,-.362,.787,0,.063,.081,.082,.029)
  for(const z of [-.052,.052])rod(black,[-.153,.654,z],[-.153,.674,z],.046,22)
}
