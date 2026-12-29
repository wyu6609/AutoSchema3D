import * as T from 'three'
import {Casting, X, Y, Z, rot, add, radial, circle} from './castings.js'

// MY26 US Sport Touring Hybrid, see docs/references/14-crv.md. Unless
// specified by Honda, fastener dimensions and underfloor routing are estimates.
const rubber=0x181a1e, black=0x111419, carbon=0x25292e, iron=0x414951
const steel=0x818b94, alloy=0xc7d0d4, gloss=0x1b2028

export function sportTouringWheel({radius,low}) {
  const wheel=new T.Group(), tire=new Casting(), rim=new Casting()
  const seat=.2413, half=.09525, offset=.045, n=low ? 52 : 88
  // 235/55 R19. The crown ribs reach nominal diameter. Shoulders taper
  // back inboard of the sidewall bulge.
  const wall=[[seat,-half],[.251,-.108],[.276,-.115],[.292,-.1175],
    [.326,-.116],[.344,-.11],[.354,-.101],[.361,-.086],[radius-.008,0]]
  tire.lathe(rubber,[0,0,0],Z,[...wall,...wall.slice(0,-1).reverse().map(([r,z])=>[r,-z])],n)
  for(const z of [-.043,0,.043]) {
    tire.lathe(0x25272a,[0,0,z],Z,[[radius-.01,-.019],[radius,-.017],[radius,.017],[radius-.01,.019]],n)
  }
  for(const side of [-1,1]) {
    for(const r of [.267,.333])tire.lathe(0x27292d,[0,0,side*.114],Z,
      [[r,-.002],[r+.001,-.003],[r+.002,.002],[r-.001,.002],[r,-.002]],n)
    circle(low?44:72,(a,i)=>{
      const b=a+side*.016
      tire.box(i%2?0x24262a:0x292b2e,radial(radius-.010,b,.084*side),
        [.014,low ? .044:.026,.041],0,rot(Z,b).multiply(rot(X,side*.24)))
    })
  }
  tire.bake(wheel,new T.MeshStandardMaterial({vertexColors:true,roughness:.89}))

  // 19 x 7.5J barrel, +45 mm pad. Five pairs of sculpted blades with
  // a peaked ridge, angular return at the rim and a recessed outer facet.
  rim.lathe(gloss,[0,0,0],Z,[[.233,-half-.009],[.248,-half-.009],[.248,-half],
    [seat,-half],[.235,-.066],[.227,.021],[seat,.074],[seat,half],
    [.249,half],[.249,half+.009],[.234,half+.009],[.222,.069],
    [.217,.021],[.227,-.08],[.233,-half-.009]],n)
  rim.disk(gloss,[0,0,offset+.017],Z,.071,.034,40)
  rim.disk(black,[0,0,.082],Z,.034,.009,32)
  circle(5,angle=>{
    const a=angle+Math.PI/2
    rim.disk(black,radial(.05715,a,.077),Z,.015,.011,20)
    rim.disk(alloy,radial(.05715,a,.084),Z,.0105,.015,6)
    const q=rot(Z,a)
    for(const side of [-1,1]) {
      // Inner edge, ridge and outer edge at each station, in wheel space.
      const rows=[
        [[.052,.016,.079],[.059,.023,.081],[.053,.035,.075]],
        [[.08,.008,.089],[.084,.022,.093],[.078,.039,.081]],
        [[.191,.017,.103],[.189,.028,.108],[.177,.068,.092]],
        [[.233,.026,.101],[.226,.053,.108],[.217,.095,.097]],
      ]
      const p=[],index=[]
      for(const row of rows) {
        for(const [x,y,z] of row)p.push(x,side*y,z)
        for(const [x,y,z] of [...row].reverse())p.push(x,side*y,z-.022)
      }
      for(let k=0;k<18;k+=6)for(let i=0;i<6;i++){
        const j=k+i, m=k+(i+1)%6
        index.push(j,j+6,m,m,j+6,m+6)
      }
      for(let i=1;i<5;i++)index.push(0,i,i+1,18,19+i,18+i)
      const g=new T.BufferGeometry()
      g.setAttribute('position',new T.Float32BufferAttribute(p,3))
      g.setIndex(side>0?index:index.reverse())
      const facets=g.toNonIndexed()
      facets.computeVertexNormals()
      rim.put(facets,gloss,null,q)
    }
  })
  for(const side of [-1,1])rim.box(alloy,[side*.012,0,.088],[.005,.031,.004],0,rot(Z,-side*.09))
  rim.box(alloy,[0,-.001,.088],[.022,.005,.004])
  rim.lathe(steel,[0,0,.086],Z,[[.029,-.002],[.032,-.002],[.032,.002],[.029,.002],[.029,-.002]],32)
  rim.bake(wheel,new T.MeshStandardMaterial({vertexColors:true,metalness:.61,roughness:.205}))
  return wheel
}

export function crvFuelTank(tank) {
  // Raised saddle over the propeller shaft, under the rear bench.
  for(const side of [-1,1]) {
    const inside=side>0 ? .105:.189, outside=.482
    const center=(inside+outside)*side/2
    tank.box(carbon,[.763,.344,center],[.461,.212,outside-inside],.047)
    tank.disk(steel,[.748,.451,center],Y,.062,.016,24)
    tank.disk(black,[.748,.461,center],Y,.039,.01)
    for(const x of [.637,.884]) {
      tank.path(iron,[[x,.395,side*inside],[x,.268,side*(inside+.012)],[x,.234,side*(inside+.061)],
        [x,.234,side*.418],[x,.267,side*.473],[x,.406,side*outside]],.009,22,8)
    }
  }
  tank.box(carbon,[.741,.432,-.041],[.296,.049,.341],.021)
  tank.path(black,[[.748,.46,.259],[.69,.465,.17],[.66,.463,-.12],[.748,.46,-.334]],.007,20,8)
}

export function crvStabilizer(bar,front,x) {
  // 26.6 mm front / 13 mm rear. The centre runs across the cradle
  // behind the front power unit and aft of the rear drive coupling.
  const r=front ? .0133:.0065, y=front ? .267:.309, dx=front ? .292:.279
  const p=(u,h,z)=>[x+u,h,z]
  bar.disk(iron,p(dx,y,0),Z,r,.81,16)
  for(const s of [-1,1]) {
    const tip=front?p(.084,.37,s*.611):p(.129,.386,s*.601)
    const anchor=front?p(.01,.513,s*.644):p(.019,.286,s*.578)
    bar.disk(black,p(dx,y,s*.374),Z,r+.009,.044)
    bar.box(steel,p(dx,y+.019,s*.374),[.052,.014,.047],.004)
    bar.path(iron,[p(dx,y,s*.402),p(dx,y,s*.502),
      p(dx-.05,y+.022,s*.56),tip],r,14,10)
    bar.rod(steel,tip,anchor,.008)
    for(const pos of [tip,anchor])bar.disk(black,pos,Z,.015,.03)
  }
}

export function hybridExhaust({item,tip}) {
  // AWD hybrid 18307-3D0-A11 is a single right-hand silencer.
  // Both chrome surrounds are part of the bumper, even when exploded.
  const inlet=item('Engine downpipe and exhaust catalyst','exhaust',[-.112,-.118,-.321])
  const p=x=>[x,.293,-.121]
  const rear=[-1.145,.31,-.189]
  inlet.path(0x907d68,[rear,[-1.059,.318,-.156],p(-.94)],.027)
  inlet.disk(steel,rear,X,.043,.013,12)
  inlet.rod(steel,p(-.94),p(-.838),.031)
  for(let i=0;i<7;i++)inlet.disk(iron,p(-.928+.011*i),X,.036,.007)
  inlet.rod(steel,p(-.838),p(-.775),.032,.056)
  inlet.disk(alloy,p(-.677),X,.056,.203,20)
  inlet.rod(steel,p(-.576),p(-.518),.056,.031)
  inlet.disk(iron,p(-.672),Y,.01,.133,6)
  const pipe=item('Exhaust resonator and centre pipe','exhaust',[0,-.144,-.452])
  pipe.rod(steel,p(-.518),p(.982),.027)
  pipe.disk(steel,p(.021),X,.047,.512,20)
  for(const x of [-.221,.263,.521,.872])pipe.disk(iron,p(x),X,x<.31 ? .049:.031,.014)
  const joint=[1.693,.359,-.266]
  pipe.path(iron,[p(.982),[1.072,.326,-.147],[1.203,.463,-.206],[1.374,.482,-.208],
    [1.527,.437,-.214],[1.618,.404,-.234],joint],.027,36,12)
  pipe.disk(iron,joint,X,.035,.013)
  const muffler=item('Right rear silencer and finisher','exhaust',[.375,-.099,-.437])
  muffler.path(iron,[joint,[1.752,.343,-.32],[1.763,.342,-.432],[1.815,.345,-.501]],.027,18,10)
  muffler.box(iron,[1.934,.352,-.52],[.294,.136,.231],.053)
  for(const x of [1.812,2.056])muffler.box(steel,[x,.352,-.52],[.012,.138,.229],.005)
  for(const x of [1.842,2.024]) {
    muffler.rod(iron,[x,.409,-.549],[x,.458,-.481],.007)
    muffler.disk(black,[x,.461,-.481],X,.02,.024)
  }
  const outlet=[tip[0],tip[1],-tip[2]]
  muffler.path(iron,[[1.996,.351,-.602],[2.044,.347,-.658],[2.089,.345,-.692],add(outlet,X,-.031)],.023,14,12)
  muffler.lathe(iron,outlet,X,[[.023,-.034],[.024,-.004],[.024,0],[.021,0],[.021,-.032]],28)
  muffler.disk(black,add(outlet,X,-.02),X,.0215,.005,24)
  const blank=item('Left rear finisher blank','exhaust',[.375,-.099,.437])
  blank.box(black,add(tip,X,-.0165),[.009,.054,.211],.004)
}

export function repairKit({item}) {
  // The compressor and sealant sit in a shaped tray beside the IPU.
  const kit=item('Tire repair kit and compressor','frame',[.455,.07,-.24])
  kit.box(black,[1.929,.64,-.57],[.295,.033,.181],.012)
  kit.box(carbon,[1.875,.699,-.568],[.151,.092,.158],.012)
  for(let n=0;n<7;n++)kit.box(black,[1.837+.011*n,.746,-.547],[.005,.004,.082])
  kit.disk(steel,[1.869,.745,-.615],Y,.024,.01,24)
  kit.disk(black,[1.869,.751,-.615],Y,.02,.005,24)
  kit.disk(0xe3e3d8,[2.011,.698,-.566],Z,.04,.126,20)
  kit.disk(carbon,[2.011,.698,-.49],Z,.022,.029)
}

export function auxiliaryBattery({item}) {
  // Front left of the engine bay in the Honda hybrid plan view.
  const aux=item('12-volt auxiliary battery and hold-down','battery',[-.262,.158,.596])
  aux.box(iron,[-1.697,.527,.515],[.233,.025,.173],.005)
  aux.box(black,[-1.697,.639,.501],[.224,.199,.155],.011)
  aux.box(carbon,[-1.697,.737,.501],[.228,.019,.158],.004)
  aux.box(steel,[-1.702,.751,.501],[.023,.008,.172])
  for(const s of [-1,1]) {
    const z=.501+s*.084
    aux.disk(steel,[-1.702,.646,z],Y,.004,.239,8)
    aux.disk(alloy,[-1.702,.758,z],Y,.008,.007,6)
    aux.disk(alloy,[-1.697+s*.078,.758,.541],Y,.011,.027)
  }
  aux.box(0xaf1b18,[-1.775,.76,.541],[.046,.034,.055],.008)
  aux.path(black,[[-1.619,.76,.541],[-1.562,.746,.544],[-1.554,.626,.572],[-1.581,.51,.55]],.0065)
}
