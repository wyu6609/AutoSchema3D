import {builder,material,seq,mix,curve,spline} from './bodyKit.js'
import {modelXCockpit} from './modelXCockpit.js'

const sides=[-1,1],label=s=>s>0?'Driver':'Passenger'
const round=(a,p=.65)=>Math.sign(a)*Math.pow(Math.abs(a),p)

// Two front buckets, a rear bench and a folded luggage floor.
export function plaidCabin({part,profile,id}){
  const {begin,box,skin,bead,rod,panel,finish,markRange}=builder(part)
  const cab=(name,offset)=>begin(name,offset,'cab')
  const leather=material('Soft black leather',0x191b20,.025,.61)
  const carpet=material('Charcoal carpet',0x121417,.01,.92)
  const trim=material('Soft touch trim',0x25292e,.12,.51)
  const upholstery=material('Ivory leather',0xf7f5ec,.02,.65)
  const stitch=material('Ivory piping',0xc2bfb9,.02,.83)
  const metal=material('Satin chrome',0xafb8c0,.69,.29)
  const web=material('Seatbelt webbing',0x16161b,.02,.83)
  const red=material('Belt release',0xc61724,.04,.54)
  const screen=material('Display glass',0x172534,.16,.16,0x10243e)
  const accent=material('Navigation',0x86cfff,.16,.23,0x246abc)
  const n=profile?.tier==='Low'?16:28

  cab('Passenger floor and door jambs',[0,-.27,0])
  box(carpet,.035,.426,0,2.106,.067,1.6,.018)
  box(trim,-.968,.68,0,.105,.56,1.63,.022)
  box(trim,1.098,.563,0,.077,.259,1.50,.018)
  for(const s of sides){
    // The sill lip is below the door liner. The two rubber reveals run to
    // the pillar behind the front seat without spanning the door opening.
    const at=(x,y,z)=>[x,y,s*z]
    cab(label(s)+' inner sill and jambs',[0,.19,s*.55])
    box(trim,.02,.353,s*.794,2.099,.183,.076,.022)
    box(leather,.02,.302,s*.868,2.099,.091,.108,.021)
    for(const [a,b] of [[-.953,.216],[.34,1.014]]){
      const x=(a+b)/2
      box(metal,x,.35,s*.862,.677,.008,.037,.004)
      box(carpet,x,.462,s*.414,.635,.011,.575,.005)
      bead(leather,[[a,.929,.806],[a,.527,.806],[a+.018,.431,.82],[a+.08,.39,.82],
        [b-.08,.39,.82],[b-.027,.425,.82],[b,.513,.806],[b,.959,.806]].map(p=>at(...p)),.012)
    }
    box(trim,.278,.708,s*.804,.087,.731,.102,.022)
    box(leather,1.065,.681,s*.785,.081,.638,.127,.026)
    for(const y of [.49,.827]){
      box(trim,-.981,y,s*.853,.075,.057,.093,.008)
      rod(metal,at(-.987,y-.03,.889),at(-.987,y+.03,.889),.009)
    }
    cab(label(s)+' front door card',[-.26,.31,s*1.21])
    function card(lo,hi,y,h){
      const u=(lo+hi)/2,w=hi-lo
      box(leather,u,(.372+y)/2,s*.86,w,y-.372,.111,.033)
      const lip=(t,v,d)=>at(mix(lo,hi,t),y+v+t*h,d)
      skin(trim,seq(10,t=>[[0,.907],[0,.842],[-.008,.805],[-.026,.796],[-.096,.795],[-.115,.817]].map(p=>lip(t,...p))))
      skin(upholstery,seq(10,t=>[lip(t,-.051,.792),lip(t,-.119,.794),lip(t,-.164,.803)]))
      bead(metal,[lip(.016,-.042,.794),lip(.984,-.042,.794)],.003)
      box(trim,u+.061,y-.282,s*.782,.635,.078,.093,.03)
      box(leather,u+.059,y-.252,s*.776,.626,.032,.095,.015)
      rod(trim,at(u-.218,y-.262,.767),at(u-.332,y-.094,.793),.026)
      box(metal,u-.11,y-.233,s*.763,.079,.01,.03,.004)
      box(carpet,u+.052,.483,s*.805,.51,.143,.043,.019)
      rod(trim,at(lo+.133,.535,.802),at(lo+.133,.535,.79),.09,24)
      for(let i=-3;i<=3;i++){
        const len=Math.sqrt(.078**2-(.018*i)**2)
        rod(carpet,at(lo+.133-len,.535+i*.018,.789),at(lo+.133+len,.535+i*.018,.789),.004,5)
      }
    }
    card(-.979,.255,1.008,.068)
    cab(label(s)+(id==='models'?' rear door card':' falcon wing rear door card'),[.34,.32,s*1.21])
    card(.3,1.029,1.081,.042)
    if(id!=='models')cab(label(s)+' falcon wing hinge',[.09,1.08,s*.56])
    if(id!=='models')for(const x of [.445,1.216]){
      for(const [y,z] of [[1.58,.146],[1.51,.649]]){
        box(leather,x,y-.008,s*(z+.012),.135,.046,.079,.012)
        rod(trim,at(x-.074,y,z),at(x+.074,y,z),.022)
        rod(metal,at(x-.078,y,z),at(x+.078,y,z),.008)
      }
    }
    cab(label(s)+' rear wheelhouse liner',[.53,.26,s*.42])
    box(carpet,1.673,.831,s*.7,1.206,.365,.196,.045)
    skin(trim,seq(20,t=>{
      const x=1.068+1.222*t,h=1.128+.052*Math.sin(t*Math.PI)
      const inset=.16*curve(1.45,2.32,x)
      return [at(x,1.003,.652),at(x,h-.007,.743-inset*.45),at(x,h,.865-inset),at(x,1.01,.891-inset)]
    }))
    box(trim,1.671,1.007,s*.71,1.21,.047,.173,.019)
  }

  // Each back and head restraint is a stack of rounded sections. The two
  // outside bolsters peak independently from the lumbar and shoulder pads.
  function seat(x,s,rear){
    const center=s===0,z=s*(rear?.457:.403),w=center?.193:rear?.252:.263
    const y=rear?.672:.646,h=center?.521:rear?.546:.577
    const name=(rear?'Second row ':'Front ')+(center?'centre':label(s))
    cab(name+' seat',[rear?.28:0,.35,s*.55])
    if(!rear)for(const k of sides)box(metal,x,.478,z+k*.164,.46,.039,.036,.006)
    box(trim,x,.558,z,.419,.144,2*w-.031,.033)
    if(!rear)box(leather,x-.036,y-.063,z,.476,.022,2*w-.039,.01)
    box(upholstery,x-.036,y,z,.508,.124,2*w,.054)
    // Padded cushion with a lifted leading edge and two side rolls.
    const cushion=(u,v)=>[x-.039+.248*u,y+.049-.014*u+.042*curve(.51,.85,Math.abs(v))*(1-u**4)-.028*u**10,z+w*v*.969]
    skin(upholstery,seq(20,i=>seq(n,j=>cushion(2*i-1,2*j-1))))
    for(const k of sides)bead(stitch,seq(9,t=>cushion(t*1.54-.79,k*.61)),.0014,4)
    const latch=z-(s||1)*(w-.025)
    box(web,x+.045,y+.081,latch,.053,.087,.033,.011)
    box(red,x+.045,y+.126,latch,.031,.008,.026,.003)
    // Keep the cushion in the cabin shot but leave the camera a clear
    // path past the bolsters, piping and headrest on narrow screens.
    if(!rear)markRange('cushion')
    const contour=spline([[0,.82],[.17,1],[.50,.97],[.76,.91],[.91,.785],[.984,.56],[1,.405]])
    const back=(t,v,depth=0)=>{
      const a=Math.abs(v),bolster=curve(.39,.79,a)*(1-curve(.79,1,a))
      return [x+.085+.141*t-.031*Math.sin(2.04*Math.PI*t)-.047*bolster*(1-curve(.56,.94,t))+
        .054*a**8+.021*t**12+depth,y+.048+t*h-.018*a**4,z+v*w*contour(t)]
    }
    const face=seq(20,i=>seq(n,j=>back(i,2*j-1)))
    const shell=seq(20,i=>seq(n,j=>{
      const v=2*j-1
      return back(i,v,.134-.079*v**8)
    }))
    skin(upholstery,face)
    skin(rear?trim:leather,shell)
    for(const k of [0,n])skin(upholstery,[face.map(line=>line[k]),shell.map(line=>line[k])])
    for(const k of [0,20])skin(upholstery,[face[k],shell[k]])
    for(const k of sides)bead(stitch,seq(12,t=>back(t*.93,k*.61,-.0009)),.0015,4)
    bead(stitch,seq(12,t=>back(.49,t*1.22-.61,-.001)),.0016,5)
    const neck=x+.241,headY=y+h+(center?.068:.106)
    if(rear)for(const k of sides)rod(metal,[neck,headY-.13,z+k*.054],[neck,headY,z+k*.054],.008)
    skin(upholstery,seq(14,t=>{
      const phi=Math.PI*(t-.5),r=round(Math.cos(phi)),dy=round(Math.sin(phi))
      return seq(n,u=>[neck+.017*dy+.084*round(Math.cos(u*2*Math.PI))*r,
        headY+(center?.09:.122)*dy,z+(center?.099:.123)*r*round(Math.sin(u*2*Math.PI))*(1-.082*dy)])
    }))
    if(rear){
      const k=s||1,v=center?.61:.73
      skin(web,seq(18,t=>[-.022,.022].map(d=>{
        const p=back(1-t*.97,v*k,-.009)
        p[2]+=d
        p[0]-=.03*t**6
        return p
      })))
      box(web,...back(.983,v*k,-.012),.033,.048,.066,.007)
    }else{
      const shoulder=[.278,1.304,s*.737]
      box(trim,...shoulder,.072,.084,.06,.015)
      skin(web,[[.278,1.316,.73],[.261,1.26,.703],[.173,.72,.701],[.16,.48,.731]]
        .map(([x,y,z])=>[-.022,.022].map(d=>[x+d,y,s*z])))
    }
  }
  for(const s of sides)seat(-.079,s,false)
  for(const s of [-1,0,1])seat(.776,s,true)

  cab('Cowl and windshield kick panels',[-.47,.32,0])
  skin(trim,seq(40,t=>{
    const z=t*2-1
    return [[-1.252,1.084-.026*z*z,.814*z],[-1.235,1.082-.026*z*z,.814*z],[-1.128,.86,.811*z],[-1.008,.786,.811*z]]
  }))
  for(const s of sides)skin(trim,seq(18,t=>{
    const x=-1.235+.26*t
    return [[x,.405,.815*s],[x,1.01,.815*s],[x,1.019+.01*t,.902*s]]
  }))

  // Ramp the dashboard up to the foot of the windshield. Keep the
  // cupholders and lower console on a common plane beneath the screen.
  const transform=([x,y,z])=>{
    const lower=(.091+.037*curve(.86,1,y))*(1-curve(1.27,1.61,y))+.071*curve(1.28,1.59,y)
    const cowl=.168*(1-curve(-1.128,-.5,x))*curve(.79,.966,y)
    return [x,y-lower+cowl,z]
  }
  let steering=false
  modelXCockpit({
    cab:(name,offset)=>{
      steering=name==='Steering wheel and control column'
      if(!steering)cab(name,offset)
    },
    skin:(m,rows)=>{if(!steering)skin(m,rows.map(row=>row.map(transform)))},
    box:(m,x,y,z,...size)=>{if(!steering)box(m,...transform([x,y,z]),...size)},
    rod:(m,a,b,...args)=>{if(!steering)rod(m,transform(a),transform(b),...args)},
    panel:(m,path,at,...args)=>{if(!steering)panel(m,path,(...p)=>transform(at(...p)),...args)},
    leather,trim,metal,screen,accent,upholstery
  })
  cab('Steering yoke and control column',[-.26,.48,.39])
  const wheel=(z,y,d=0)=>[-.218-.28*y+d,.98+y,.396+z]
  rod(trim,[-.472,.89,.396],wheel(0,0),.043)
  box(leather,...wheel(0,0),.075,.127,.154,.029)
  // Sweep a continuous oval grip with capped thumb rests. Following the
  // spline normal keeps the rim smooth even in the close dashboard shot.
  const grip=[[0,0,-.122],[.1,.1,-.122],[.15,.15,-.111],[.185,.173,-.082],
    [.22,.181,-.046],[.31,.181,.047],[.345,.169,.08],[.37,.147,.093],[.399,.118,.091]]
  const lateral=spline(grip.map(([u,z])=>[u,z])),rise=spline(grip.map(([u,,y])=>[u,y]))
  for(const s of sides){
    skin(leather,seq(n*2,t=>{
      const u=.399*t,dz=lateral(u+.001)-lateral(u-.001),dy=rise(u+.001)-rise(u-.001)
      const r=Math.sqrt(Math.max(0,1-(Math.max(0,u-.381)/.018)**2))
      return seq(16,v=>{
        const q=2*Math.PI*v,h=.021*r*Math.cos(q)/Math.hypot(dz,dy)
        return wheel((lateral(u)+dy*h)*s,rise(u)-dz*h,.024*r*Math.sin(q))
      })
    }))
    const spoke=[[.026,-.119],[.049,-.034],[.167,-.024],[.171,.017],[.067,.036],[.024,-.03]]
    panel(trim,spoke,(z,y,d)=>wheel(z*s,y,d-.018),.044)
    rod(leather,wheel(.103*s,.006,.025),wheel(.103*s,.006,.031),.015,18)
    rod(metal,wheel(.103*s,.006,.03),wheel(.103*s,.006,.034),.01,16)
    for(const v of [.011,0])rod(metal,wheel(.128*s,v,.027),wheel(.139*s,v,.027),.0013,6)
    bead(metal,[wheel(.022*s,-.118,.023),wheel(.05*s,-.032,.026),wheel(.143*s,-.024,.026)],.003)
  }
  const letters=['0020 1012','0020 0002 0121 0222','200001212202','000222','02002022 0121']
  letters.forEach((glyph,i)=>glyph.split(' ').forEach(stroke=>{
    const path=stroke.match(/../g).map(([u,v])=>[-.179,.993-v*.0035,.396+(2-i)*.015+(1-u)*.004])
    bead(metal,path,.001,6)
  }))
  cab('Pedals',[-.45,.25,.31])
  for(const z of [.242,.389]){
    rod(trim,[-.895,.731,z],[-.736,.575,z],.013)
    box(trim,-.731,.573,z,.038,.111,.061,.007)
    for(let i=0;i<4;i++)box(metal,-.71,.536+i*.024,z,.009,.008,.055)
  }
  cab('Rear passenger display',[.16,.48,0])
  box(trim,.308,.72,0,.043,.157,.259,.015)
  box(screen,.332,.72,0,.01,.133,.234,.005)
  for(let i=-2;i<=2;i++)box(i?metal:accent,.339,.689,i*.039,.003,.014,.021,.001)

  cab('Rear cargo floor and latch',[.57,.19,0])
  box(carpet,1.705,.615,0,1.27,.078,1.52,.028)
  box(trim,2.387,.639,0,.129,.074,1.287,.017)
  box(metal,2.384,.676,0,.07,.003,.967,.001)
  box(leather,2.401,.676,0,.068,.01,.106,.005)
  for(const s of sides){
    box(trim,1.72,.662,s*.557,1.117,.02,.043,.008)
    for(const x of [1.245,2.193])box(metal,x,.675,s*.557,.083,.011,.038,.004)
  }

  cab('Moulded front luggage tub',[-.52,.28,0])
  const ring=(rx,rz,level)=>seq(56,t=>{
    const u=round(Math.cos(t*2*Math.PI),.475),v=round(Math.sin(t*2*Math.PI),.475)
    const x=-1.76+u*rx
    return [x,.834+.208*(x+1.76)+level,v*rz*(1+.072*u)]
  })
  const rim=ring(.48,.48,0)
  skin(trim,[ring(.55,.561,-.011),ring(.49,.49,-.004),rim])
  bead(leather,rim,.009,6)
  const bottom=ring(.373,.371,-.221).map(([x,y,z])=>[x,Math.max(y,.536+.178*curve(-1.87,-1.537,x)),z])
  skin(carpet,[rim,ring(.46,.456,-.034),bottom])
  skin(carpet,[bottom,bottom.map(()=>[-1.76,.628,0])])
  box(leather,-2.269,.733,0,.05,.014,.178,.006)
  box(metal,-2.269,.741,0,.024,.006,.065,.003)
  finish()
}
