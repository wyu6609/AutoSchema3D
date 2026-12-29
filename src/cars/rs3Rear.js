import {material,seq} from './bodyKit.js'

const sides=[-1,1]
const close=points=>[...points,points[0]]

// 8Y sedan, before the facelift. First coordinate is transverse position
// on the wrapped fascia, second is height above the road in metres.
// Resolve the crown of the deck as well as the taper of the lower cover.
export function rs3Rear(c){
  const {begin,skin,patch,line,strip,oval,mesh,panel,flank,rx,tail,detail,
    rubber,black,gun,trim,paint,satin,alloy,led,red}=c
  const glass=material('RS 3 rear lens',0x9e1422,.3,.12,0x3d0209,.24)
  const smoked=material('Smoked red reflector',0x450715,.27,.21,0x190005)
  const facets=material('Rear honeycomb facets',0x34383d,.23,.36)
  const span=c.belt(rx)-c.sill
  function aft(u,y,d=0){
    let v=(y-c.sill)/span
    const error=tail(u,v)[1]-y
    v-=error/span
    const p=tail(u,v,d)
    p[1]=y
    return p
  }

  // The inner light follows the trunk lid. The stepped outer lamp
  // continues onto the quarter panel, with three blades under one lens.
  for(const s of sides){
    const face=(u,y,d)=>aft(u*s,y,d)
    const side=(x,y,d)=>flank(s,x,y,d)
    begin((s>0?'Driver':'Passenger')+' segmented rear lamp',[.865,.418,.783*s])
    const inner=[[.307,.862],[.639,.893],[.618,.782],[.503,.785],[.429,.806]]
    const outer=[[.648,.894],[.827,.918],[.921,.917],[1,.899],[1,.777],
      [.893,.739],[.813,.742],[.745,.771],[.627,.782]]
    patch(black,face,inner,.009,.012)
    patch(black,face,outer,.009,.012)
    patch(smoked,face,[[.338,.857],[.627,.883],[.609,.791],[.509,.795],[.432,.814]],.012,.005)
    patch(red,face,[[.648,.883],[.826,.905],[.917,.905],[1,.891],[1,.79],
      [.894,.751],[.819,.754],[.747,.781],[.639,.792]],.013,.007)
    patch(smoked,face,[[.646,.817],[.812,.806],[.906,.805],[.857,.754],
      [.814,.754],[.749,.782],[.637,.793]],.016,.005)
    patch(satin,face,[[.433,.85],[.599,.861],[.59,.837],[.489,.837]],.016,.004)
    for(let j=0;j<7;j++){
      const u=.485+.016*j
      line(gun,face,[[u,.84],[u+.004,.852]],.018,.0015)
    }
    // A shallow V on the inner element turns down beside the lid split.
    line(led,face,[[.373,.853],[.612,.874],[.601,.813],[.499,.818],[.373,.853]],.018,.0055)
    for(const [u,h] of [[.672,.882],[.751,.892],[.83,.899]]){
      const blade=[[u,h],[u+.029,h+.002],[u+.055,h-.031],
        [u+.029,h-.073],[u-.004,h-.071],[u+.021,h-.032]]
      patch(led,face,blade,.018,.006)
      line(red,face,[[u+.01,h-.009],[u+.031,h-.033],[u+.011,h-.065]],.02,.003)
    }
    line(led,face,[[.895,.892],[.954,.879],[.988,.854],[.941,.803],[.909,.799]],.018,.007)
    patch(glass,face,inner,.024,0)
    patch(glass,face,outer,.024,0)
    line(rubber,face,[[.644,.894],[.623,.779]],.023,.0036)

    const point=rx-.237
    const tip=[[rx,.899],[point+.074,.915],[point+.015,.913],[point,.899],
      [point+.036,.854],[point+.151,.778],[rx,.777]]
    patch(black,side,tip,.009,.011)
    patch(red,side,[[rx,.891],[point+.071,.905],[point+.017,.898],
      [point+.046,.861],[point+.155,.788],[rx,.79]],.013,.006)
    line(led,side,[[rx,.871],[point+.082,.891],[point+.046,.886],[point+.133,.816]],.018,.0055)
    patch(glass,side,tip,.024,0)
  }

  begin('Rear number plate recess and RS 3 lettering',[1.035,.263,0])
  // The loading edge sits 676 mm above the road. Hold the central
  // shut line level before swinging up through the split lamps.
  for(const s of sides){
    const face=(u,y,d)=>aft(s*u,y,d)
    line(trim,face,[[0,.676],[.452,.676],[.507,.679],[.546,.689],[.581,.712],
      [.623,.782]],.006,.0022)
    line(trim,face,[[.645,.892],[.672,.969],[.683,.996]],.006,.0022)
    line(trim,face,[[0,.871],[.184,.871],[.32,.862]],.005,.0025)
  }
  // A rolled, painted surround steps in to a US-size plate carrier.
  const surround=[[.226,.862],[.214,.872],[.197,.878],[.178,.879]]
  skin(paint,surround.map(([w,h],i)=>seq(20,t=>aft(w*(2*t-1),h,.006+.003*i))))
  const pocket=[[.193,.863],[.201,.852],[.197,.718],[.183,.706],
    [-.183,.706],[-.197,.718],[-.201,.852],[-.193,.863]]
  patch(trim,aft,pocket,.007,.009)
  line(gun,aft,close(pocket),.011,.0028)
  patch(satin,aft,[[-.179,.86],[.179,.86],[.179,.713],[-.179,.713]],.012,.006)
  for(const s of sides)for(const y of [.726,.847]){
    oval(gun,(u,v)=>aft(u,v,.015),s*.104,y,.004,.0035,.0018)
  }
  for(let i=-1.5;i<2;i++){
    const ring=(u,y)=>aft(u,y,.019)
    oval(black,ring,i*.061,.948,.038,.032,.0059)
    oval(gun,(u,y)=>aft(u,y,.024),i*.061,.948,.038,.032,.0014)
  }
  const badge=(u,y,d=0)=>aft(.454-u,.759+y,d)
  patch(red,badge,[[-.077,-.019],[-.039,-.019],[-.025,.019],[-.063,.019]],.012,.009)
  for(const glyph of [
    [[-.044,-.016],[-.031,.016],[-.007,.016],[-.01,.001],[-.035,.001],[-.014,-.016]],
    [[.027,.016],[.002,.016],[-.003,.001],[.021,.001],[.015,-.016],[-.01,-.016]],
    [[.041,.016],[.069,.016],[.058,-.016],[.03,-.016]],[[.036,.001],[.064,.001]],
  ])strip(black,glyph.map(([u,y])=>badge(u,y,.017)),.0036)

  begin('Rear grille, reflectors and lower diffuser',[1.131,-.179,0])
  // The sedan's full-width honeycomb has a separate filler strip and
  // two deep outer pockets. The reflectors trace the top of the pockets.
  patch(rubber,aft,[[-.67,.513],[.67,.513],[.709,.389],[-.709,.389]],.013,.014)
  const pitch=detail>1?.043:.057
  mesh(facets,aft,[[-.65,.413],[.65,.413],[.646,.498],[-.646,.498]],pitch,.024)
  for(const s of sides){
    const face=(u,y,d)=>aft(u*s,y,d)
    const side=(x,y,d)=>flank(s,x,y,d)
    const wing=[[.64,.512],[.735,.536],[.923,.537],[.961,.5],[.975,.371],
      [.953,.322],[.915,.294],[.847,.29],[.742,.38],[.664,.39]]
    patch(black,face,wing,.014,.016)
    mesh(facets,face,[[.664,.414],[.681,.494],[.913,.491],[.939,.394],
      [.899,.334],[.864,.331],[.773,.408]],pitch,.024)
    line(gun,face,[[0,.516],[.631,.516],[.734,.54],[.914,.54],[.948,.525]],.018,.0036)
    line(black,face,[[0,.391],[.659,.391],[.733,.379],[.841,.288],[.911,.286],
      [.959,.315],[.984,.371],[.972,.495],[.938,.531]],.018,.006)
    const reflector=[[.618,.503],[.719,.543],[.911,.545],[.938,.519],[.754,.512]]
    patch(red,face,reflector,.022,.009)
    line(led,face,[[.66,.507],[.732,.532],[.916,.534]],.024,.0035)
    for(const u of [.306,.785]){
      oval(gun,(a,h)=>face(a,h,.008),u,.58,.014,.011,.0016)
    }

    // A painted saddle separates the grille from the diffuser and
    // curves up over the independent oval exhaust finishers.
    patch(paint,face,[[0,.386],[.659,.386],[.731,.376],[.836,.285],
      [.896,.274],[.936,.246],[.766,.249],[.667,.351],[.438,.356],
      [.416,.328],[0,.326]],.012,.014)
    patch(black,face,[[0,.318],[.365,.318],[.437,.35],[.444,.214],
      [.369,.195],[0,.186]],.019,.021)
    line(gun,face,[[0,.312],[.359,.312],[.427,.338]],.024,.0024)
    patch(black,face,[[.722,.326],[.785,.275],[.864,.246],[.932,.235],
      [1,.251],[1,.19],[.686,.189]],.017,.019)
    // Build an annular return at the actual pipe station. The shell
    // steps back here, leaving the end of the pipe visible in the socket.
    const ring=(x,w,h)=>seq(36,t=>{
      const a=t*2*Math.PI
      return [x-.016*Math.cos(a),.305+h*Math.sin(a),s*(.5+w*Math.cos(a))]
    })
    skin(black,[[2.217,.108,.066],[2.255,.109,.067],[2.261,.113,.072],
      [2.254,.123,.078],[2.224,.132,.079]].map(row=>ring(...row)))
    strip(gun,ring(2.26,.113,.071),.0028)
    skin(black,seq(26,t=>{
      const a=Math.PI*(1+t),z=.5+.129*Math.cos(a)
      return [[2.24-.016*Math.cos(a),.305+.077*Math.sin(a),s*z],
        [2.219,.211,s*z],[2.183,.197,s*z],[2.055,.195,s*z]]
    }))
    // Two fins project down and forward into the tray under the bumper.
    panel(black,[[2.037,.205],[2.232,.206],[2.27,.296],[2.282,.279],
      [2.255,.18],[2.085,.172]],(x,y,d)=>[x,y,s*(.286+d)],.016)
    skin(black,[[2.064,.193],[2.174,.19],[2.223,.202]].map(([x,y])=>
      seq(12,t=>[x,y,s*.407*t])))
    // Turn the outer skirt around the corner and into the rear arch.
    patch(black,side,[[rx,.251],[rx-.092,.243],[rx-.214,.216],[1.719,.211],
      [1.719,.178],[rx-.147,.183],[rx,.19]],.018,.017)
    line(gun,side,[[rx,.244],[rx-.096,.236],[rx-.221,.211],[1.726,.205]],.019,.0032)
    line(trim,side,[[rx,.646],[rx-.054,.642],[rx-.149,.625],[rx-.242,.594]],
      .004,.0024)
    line(trim,face,[[1,.646],[.898,.639],[.767,.624],[.735,.625]],.004,.0024)
  }
}
