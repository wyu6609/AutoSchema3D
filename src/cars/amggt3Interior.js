import {seq,material} from './bodyKit.js'

// FIA-style safety cell. All driving controls align to the lone bucket.
export function raceCockpit(c){
  const {part,box,rod,strip,skin,black,trim,gun,satin,accent,leather,rubber}=c
  const glow=material('Shift light',0x52ebe0,.07,.27,0x1ef0cf,.45)
  const visor=material('TFT',0x0c1d24,.24,.17)
  const z=.406
  part('Race seat and six-point harness',[.14,.517,.687])
  box(black,.39,.277,z,.517,.14,.441,.045)
  box(leather,.65,.538,z,.116,.546,.421,.038)
  box(black,.669,.888,z,.126,.281,.236,.045)
  for(const s of [-1,1]){
    box(black,.386,.366,z+s*.204,.471,.128,.072,.025)
    box(black,.586,.568,z+s*.191,.184,.467,.071,.028)
    box(black,.63,.907,z+s*.141,.135,.145,.045,.018)
    const web=[[.849,.711],[.591,.825],[.564,.601],[.542,.381],[.385,.349]]
    skin(accent,web.map(([x,y])=>[[x,y,z+s*.048],[x,y,z+s*.105]]))
  }
  box(satin,.379,.353,z,.064,.022,.083,.01)
  part('Welded safety cage',[.16,.641,0])
  for(const s of [-1,1]){
    const a=[-.31,.236,s*.711],b=[-.235,.793,s*.689],d=[.216,1.117,s*.558]
    const e=[.778,1.125,s*.522],f=[.825,.224,s*.712]
    for(const [i,j] of [[a,b],[b,d],[d,e],[e,f],[e,[1.68,.742,s*.555]],
        [a,[.824,.671,s*.724]],[f,[-.268,.676,s*.723]]])rod(gun,i,j,.021)
  }
  rod(satin,[.771,1.121,-.536],[.771,1.121,.536],.021)
  rod(gun,[.824,.256,-.632],[.773,1.116,.496],.024)
  rod(gun,[.203,1.116,-.56],[.203,1.116,.56],.023)
  part('Carbon dashboard and control console',[-.408,.478,0])
  box(trim,-.24,.669,0,.351,.146,1.46,.031)
  box(black,-.058,.476,0,.224,.385,.288,.017)
  for(let row=0;row<4;row++)for(let i=-2;i<=2;i++)
    box(row===0?accent:satin,.061,.402+.046*row,i*.045,.018,.023,.026,.004)
  box(gun,.382,.304,0,.688,.153,.213,.017)
  part('Fire suppression cylinder',[.121,.302,-.631])
  rod(satin,[.04,.28,-.399],[.427,.28,-.399],.074,22)
  for(const x of [.112,.376])box(black,x,.257,-.399,.024,.144,.152,.013)

  part('Digital instruments and shift lights',[-.314,.68,.242])
  box(black,-.05,.722,z,.112,.136,.287,.016)
  box(visor,.011,.716,z,.014,.086,.218,.003)
  for(let i=-6;i<=6;i++)box(i<2?glow:gun,.021,.768,z+i*.016,.007,.007,.011)
  for(let i=0;i<6;i++)box(glow,.023,.697+i*.009,z+.063,.004,.004,.03+i*.004)
  for(const y of [.692,.715,.738])box(glow,.023,y,z,.003,.005,.029)
  box(glow,.023,.706,z+.014,.003,.022,.004)
  box(glow,.023,.727,z-.014,.003,.022,.004)
  part('Steering wheel and shift paddles',[-.12,.43,.803])
  rod(black,[-.138,.45,z],[.154,.655,z],.036)
  const shape=t=>Math.sign(t)*Math.abs(t)**.62
  strip(rubber,seq(56,t=>{
    const v=shape(Math.sin(t*2*Math.PI))
    return [.152+.02*v,.655+v*.108,z+.139*shape(Math.cos(t*2*Math.PI))]
  }),.017,10)
  box(trim,.161,.65,z,.032,.101,.246,.016)
  for(const s of [-1,1]){
    box(satin,.111,.651,z+s*.127,.009,.094,.025,.004)
    for(let i=0;i<3;i++)box(i===2?glow:satin,.187,.624+i*.027,z+s*.093,.015,.017,.019,.005)
  }
  part('Brake and throttle pedals',[-.361,.154,.412])
  for(const s of [-1,1])box(gun,-.172,.26,z+s*.077,.024,.15,.079,.005)
}
