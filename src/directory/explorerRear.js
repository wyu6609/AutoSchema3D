import {material,mix,seq,curve} from '../cars/bodyKit.js'
import {fordOval} from './fordOval.js'

const sides=[-1,1]
const section=(a,b,n)=>seq(n,t=>mix(a,b,t))
const fold=(d,w)=>Math.exp(-((d/w)**2))

// Wide dark inlays in the polished liftgate bar.
const loop=[[2,0],[14,0],[16,2],[16,8],[14,10],[2,10],[0,8],[0,2]]
const eye=[[3.5,5.5],[12.3,5.5],[12.3,7.8],[3.5,7.8]]
const letters={
  E:[[[0,0],[16,0],[16,2.1],[3.6,2.1],[3.6,4.1],[14,4.1],[14,6],[3.6,6],[3.6,7.9],[16,7.9],[16,10],[0,10]]],
  X:[[[0,0],[4.6,0],[8,3.5],[11.4,0],[16,0],[10.7,5],[16,10],[11.4,10],[8,6.7],[4.6,10],[0,10],[5.3,5]]],
  P:[[[0,0],[3.5,0],[3.5,3.4],[14.2,3.4],[16,5],[16,8.4],[14.2,10],[0,10]],eye],
  L:[[[0,0],[16,0],[16,2.1],[3.5,2.1],[3.5,10],[0,10]]],
  O:[loop,[[3.5,2.2],[12.5,2.2],[12.5,7.8],[3.5,7.8]]],
  R:[[[0,0],[3.5,0],[3.5,3.4],[8.6,3.4],[12,0],[16.5,0],[12.6,3.4],[14.2,3.4],
    [16,5],[16,8.4],[14.2,10],[0,10]],eye]
}

export function explorerRear(c){
  const {begin,skin,bead,rod,box,panel,paint,seal,liner,black,silver,trim,
    tail,side,rx,backlight}=c
  const chrome=material('Brightwork',0xd6dee4,.72,.16)
  const gray=material('Stamped letter shadows',0x555d68,.55,.29)
  const red=material('Red reflector',0xa60712,.31,.21,0x4b0208)
  const ruby=material('Garnet lamp housing',0x520811,.28,.18)
  const light=material('Red LED guide',0xf51024,.23,.17,0x99020a)
  const clear=material('Prismatic clear lens',0xd6dde0,.38,.17)
  const cup=material('Faceted reflector cups',0x84929d,.59,.21)
  const amber=material('Amber indicator bulb',0xe89a45,.23,.2)
  const dark=material('Valance recesses',0x090a0c,.12,.62)

  // Loft each profile across the local vehicle section. Use the same
  // stations for the edge returns, including around the bumper's roll.
  function loft(mat,at,profile,n){
    const rows=profile.map(([y,a,b,d])=>seq(n,t=>at(mix(a,b,t),y,d)))
    skin(mat,rows)
    return rows
  }
  function moulding(mat,at,profile,n,depth){
    const rows=loft(mat,at,profile,n)
    for(const i of [0,-1]){
      const [h,l,r,top]=profile.at(i)
      skin(mat,[rows.at(i),seq(n,t=>at(mix(l,r,t),h,top-depth))])
      skin(mat,[rows.map(r=>r.at(i)),profile.map(([y,a,b,d])=>at(i===0?a:b,y,d-depth))])
    }
  }
  const half=[0,...section(.022,.71,39),.724,.736,.748,.76,.774,.787,
    .8,.813,.826,.838,.85,.862,.874,.886,.898,.91,.922,.934,.946,
    .956,.964,.972,.977,.98]
  const span=[...half.slice(1).reverse().map(z=>-z),...half]
  const row=f=>span.map(z=>f(z,Math.abs(z)))

  begin('Liftgate lower panel',[1.075,.782,0])
  // The dark trapezoid seen in studio reflections is a fold in the painted
  // pressing. Its inner flanks run from the applique to the base of the lamps.
  const gate=(z,y,d=0)=>{
    const a=Math.abs(z)
    const t=(y-.845)/.25,crease=.585-.238*t
    const slope=curve(.794,.884,y)*curve(1.124,1.082,y)
    const flute=.01*fold(a-crease,.039)-.018*curve(crease,crease-.079,a)
    const upper=.007*fold(y-1.193,.019)*curve(.877,.697,a)
    const bevel=-.007*fold(y-.68,.036)*curve(.742,.668,a)
    return tail(z,y,d+upper+bevel+slope*flute)
  }
  const levels=[.609,.616,.633,.655,.671,.692,.711,.749,.779,.798,.82,.832,
    ...section(.84,1.115,22),1.133,1.158,1.174,1.186,1.194,1.205,
    1.217,1.242,1.261,1.276,1.286]
  skin(paint,levels.map(y=>row(z=>gate(z,y))))
  bead(seal,span.filter(z=>Math.abs(z)<=.71).map(z=>gate(z,.613,.003)),.003)
  for(const s of sides){
    const seam=[[.71,.613],[.733,.619],[.752,.635],[.766,.661],[.774,.705],
      [.78,.789],[.78,.862],[.78,.996],[.781,1.149],[.784,1.236],[.78,1.286]]
    bead(seal,seam.map(([z,y])=>gate(z*s,y,.003)),.003)
  }
  const plateX=gate(0,.945)[0]
  box(seal,plateX+.006,.945,0,.022,.166,.328,.007)
  box(trim,plateX+.018,.945,0,.005,.1524,.3048,.002)
  for(const s of sides){
    for(const h of [.888,1.002]){
      rod(silver,[plateX+.02,h,.089*s],[plateX+.023,h,.089*s],.004,9)
    }
  }
  // The polished surround stands proud of the camera, with a slight
  // shoulder above the eight italic letterforms.
  const bar=(z,y,d=0)=>{
    const [x,,w]=tail(z,1.134)
    return [x+(1.134-y)*.194+d,y,w]
  }
  const garnish=[[1.094,.474,.007],[1.099,.472,.015],[1.111,.466,.02],
    [1.149,.438,.02],[1.165,.418,.018],[1.173,.399,.015],[1.177,.388,.003]]
  moulding(chrome,bar,garnish.map(([y,w,d])=>[y,-w,w,d]),54,.04)
  for(const [i,ch] of [...'EXPLORER'].entries()){
    const [outline,...holes]=letters[ch]
    panel(gray,outline,(u,v,d)=>bar((3.5-i)*.087-(u-8)*.00484-(v-5)*.0015,
      1.131+(v-5)*.0032,.0209+d),.0014,holes)
  }
  fordOval(c,(x,y,d)=>gate(-x,1.226+y,.002+d),.155)
  moulding(black,gate,[[1.046,-.036,.036,.017],[1.057,-.05,.05,.025],
    [1.092,-.062,.062,.031],[1.097,-.062,.062,.024]],7,.033)
  rod(seal,gate(0,1.07,.021),gate(0,1.07,.036),.014,14)
  rod(cup,gate(0,1.07,.036),gate(0,1.07,.038),.006,10)

  for(const s of sides){
    begin((s>0?'Left':'Right')+' tail lamp',[.941,.432,s*.864])
    // One quarter-mounted unit. Above the side swage the top blade
    // projects forward to X=2.19. The lower heel ends on the rear face.
    const lamp=(z,y,d)=>{
      const depth=d*(1-.59*curve(.854,.968,z))
      return z<=.98?tail(s*z,y,depth):side(s,rx-z+.98,y,depth)
    }
    const outline=[
      [.853,.821,.853],[.858,.79,.871],[.873,.769,.889],[.908,.765,.902],
      [.977,.765,.919],[1.029,.765,.934],[1.053,.765,.945],[1.06,.765,.967],
      [1.071,.765,.981],[1.104,.765,.992],[1.127,.767,.997],[1.145,.778,.994],
      [1.156,.798,.989],[1.164,.814,.959],[1.166,.846,.888]]
    moulding(seal,lamp,outline.map(([y,a,b])=>[y,a,b,.015]),24,.021)
    const inset=(profile,depth,inset)=>profile.map(([y,a,b])=>
      [1.01+(y-1.01)*(1-inset*4),a+inset,b-inset,depth])
    moulding(ruby,lamp,inset(outline,.019,.003),24,.009)
    loft(red,lamp,inset(outline,.021,.007),24)
    const guide=[[.87,.816,.847],[.88,.829,.871],[.901,.848,.884],
      [.932,.861,.892],[1.032,.862,.923],[1.067,.86,.942],[1.085,.849,.97],
      [1.089,.835,.974],[1.094,.786,.975],[1.123,.783,.98],
      [1.136,.799,.974],[1.144,.835,.932]]
    loft(light,lamp,guide.map(([y,a,b])=>[y,a,b,.025]),21)
    const lid=[[1.111,.788,.973,.027],[1.128,.793,.974,.027],
      [1.139,.812,.969,.027],[1.145,.84,.919,.027]]
    loft(red,lamp,lid,19)
    const prism=[[.868,.802,.813],[.875,.784,.819],[.883,.779,.827],
      [.925,.777,.855],[.944,.777,.857],[.983,.777,.857],[1.015,.777,.857],
      [1.064,.777,.857],[1.079,.78,.854],[1.082,.786,.849]]
    moulding(black,lamp,prism.map(([y,a,b])=>[y,a,b,.026]),11,.008)
    loft(clear,lamp,prism.map(([y,a,b])=>[.973+(y-.973)*.97,a+.003,b-.003,.029]),11)
    for(const [a,b] of [[.909,.975],[.992,1.065]]){
      const left=.79,right=.844
      const optic=[[a,left+.005,right-.009,.03],[a+.01,left,right,.031],
        [b-.009,left,right,.031],[b,left+.004,right-.004,.03]]
      loft(cup,lamp,optic,9)
      for(let i=0;i<6;i++){
        const z=.795+.0085*i
        bead(silver,[lamp(z,a+.006,.032),lamp(z,b-.006,.032)],.0013,4)
      }
      const y=(a+b)/2
      rod(a>.98?amber:clear,lamp(.816,y,.029),lamp(.816,y,.033),.012,12)
    }
    for(let i=0;i<8;i++){
      const z=.856+.013*i
      bead(red,[lamp(z,1.092,.026),lamp(z+.004,1.105,.026)],.0014,5)
    }
  }

  begin('Rear bumper and diffuser',[1.144,-.323,0])
  // The molded-in black sweep drops over the wheels. Four sensors sit
  // below the reflector ledge. The Base skirt conceals the two mufflers.
  const at=(z,y,d=0)=>tail(z,y,d*curve(.98,.887,Math.abs(z)))
  const belt=a=>.45+.082*curve(.944,.821,a)
  const top=row(z=>at(z,.609))
  const seam=row((z,a)=>at(z,belt(a),.005))
  skin(paint,[top,row(z=>at(z,.604,.004)),
    row(z=>at(z,.591,.013)),row(z=>at(z,.58,.014)),
    ...seq(8,t=>row((z,a)=>at(z,mix(.573,belt(a)+.006,t),mix(.014,.009,t)-.009*curve(.106,.07,a)))),seam])
  const ledge=a=>.354+.042*curve(.883,.765,a)
  const lower=row((z,a)=>at(z,ledge(a),-.003))
  skin(trim,[seam,row((z,a)=>at(z,belt(a)-.009,.003)),
    ...seq(8,t=>row((z,a)=>at(z,mix(belt(a)-.015,ledge(a)+.011,t),
      .009-.008*t))),lower])
  const lip=a=>.331+.021*curve(.413,.26,a)
  const bottom=row(z=>at(z,.292))
  skin(liner,[lower,row((z,a)=>at(z,ledge(a)-.008,-.012)),
    row((z,a)=>at(z,lip(a),-.02)),row((z,a)=>at(z,lip(a)-.014,-.017)),
    row(z=>at(z,.301,-.005)),bottom])
  skin(black,[bottom,row(z=>tail(z,.292,-.138))])
  moulding(black,at,[[.538,-.073,.073,.008],[.544,-.082,.082,.009],
    [.566,-.094,.094,.012],[.575,-.094,.094,.012]],12,.009)
  loft(trim,at,[[.55,-.067,.067,.012],[.561,-.076,.076,.014],
    [.573,-.077,.077,.014]],11)
  for(const s of sides){
    const face=(z,y,d)=>at(z*s,y,d)
    const reflector=[[.481,.451,.752,.012],[.484,.447,.758,.012],
      [.514,.473,.744,.012],[.519,.489,.734,.012]]
    moulding(seal,face,reflector,21,.013)
    loft(red,face,[[.487,.46,.744,.016],[.49,.459,.747,.017],
      [.508,.48,.739,.017],[.513,.492,.727,.015]],23)
    loft(ruby,face,[[.489,.463,.743,.018],[.494,.473,.741,.018]],18)
    for(const z of [.279,.822]){
      const y=.475
      rod(seal,face(z,y,.003),face(z,y,.014),.013,15)
      rod(trim,face(z,y,.014),face(z,y,.016),.009,15)
    }
    // Closed rectangular flutes, without tow hardware or visible finishers.
    for(const z of [.46,.652]){
      moulding(dark,face,[[.316,z-.06,z+.062,-.01],[.322,z-.067,z+.067,-.009],
        [.348,z-.067,z+.063,-.009],[.354,z-.06,z+.056,-.009]],10,.013)
      loft(trim,face,[[.323,z-.061,z+.061,-.008],[.334,z-.056,z+.056,-.005]],9)
    }
  }

  begin('Liftgate roof extension and stop light',[.736,1.083,0])
  const wing=(v,x,h)=>{
    const [a,b,w]=backlight(1,v)
    const edge=v*v
    const y=mix(b,h-.041*edge,curve(0,.11,x))
    return [a+x*(1-.116*edge),y,w*(1-.057*x)]
  }
  const sectionWing=(x,h)=>seq(48,t=>wing(2*t-1,x,h))
  const sectionTop=[[0,1.697],[.043,1.701],[.12,1.698],[.19,1.694],
    [.213,1.689],[.22,1.678],[.213,1.665]]
  const sectionBottom=[[.213,1.665],[.195,1.646],[.165,1.642],
    [.109,1.633],[.081,1.629],[0,1.697]]
  skin(paint,sectionTop.map(p=>sectionWing(...p)))
  skin(black,sectionBottom.map(p=>sectionWing(...p)))
  const end=[...sectionTop,...sectionBottom.slice(1,-1)]
  for(const s of sides)panel(paint,end,(x,h)=>wing(s,x,h))
  const barFace=(v,y,d)=>wing(v,.202+d,y)
  moulding(seal,barFace,[[1.625,-.252,.252,.002],[1.636,-.285,.285,.009],
    [1.657,-.302,.302,.01],[1.663,-.306,.306,.005]],24,.021)
  loft(red,barFace,[[1.633,-.248,.248,.012],[1.638,-.261,.261,.013],
    [1.655,-.276,.276,.013]],24)
  loft(light,barFace,[[1.638,-.245,.245,.014],[1.647,-.256,.256,.014]],24)
  rod(seal,backlight(.114,0,-.007),backlight(.115,0,.018),.022,16)
  rod(black,backlight(.115,0,.016),backlight(.116,0,.025),.017,16)
  bead(black,[backlight(.116,0,.022),backlight(.136,-.055,.023),
    backlight(.14,-.214,.021),backlight(.107,-.377,.016)],.013)
  bead(seal,seq(20,t=>backlight(.092-.009*t,mix(-.026,-.566,t),.008)),.008)
  rod(trim,backlight(.118,-.313,.019),backlight(.086,-.313,.009),.012)
}
