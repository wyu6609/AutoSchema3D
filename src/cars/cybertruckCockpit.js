import {material,mix,seq} from './bodyKit.js'

// The glass starts just behind the hood, almost a metre ahead of the
// instrument panel. Follow its curved lower edge in the imported body frame.
export function cybertruckCockpit({cab,skin,box,panel,rod,leather,trim,metal,carpet,screen,accent}){
  const pad=material('Matte dashboard pad',0x454950,.03,.91)
  const decor=material('Satin ceramic trim',0xe1e1dc,.13,.48)
  const slit=material('Recessed air outlet',0x101318,.04,.82)
  cab('Minimal dashboard and concealed air ducts',[-.48,.42,0])
  const deck=(t,u,h=0)=>{
    const shoulder=Math.max(0,(Math.abs(u)-.88)/.12)
    const front=-2.068+.082*Math.abs(u)**1.55
    return [mix(front,-1.039,t),1.223+.056*t-.035*shoulder+h,u*mix(.893,.853,t)]
  }
  const across=seq(50,t=>2*t-1)
  const sections=[[0,0],[.13,0],[.76,0],[.97,0],[.996,-.004],[1,-.011],[1,-.027]]
  const top=sections.map(([t,h])=>across.map(u=>deck(t,u,h)))
  skin(pad,top)
  // Wrap down to the footwell, including the two triangular end caps. The
  // returns prevent views through the wheel wells from shallow side angles.
  const returns=[[1,-.027],[.98,-.185],[.90,-.244],[.75,-.227],[.71,-.123],[0,-.071],[0,0]]
  skin(trim,returns.map(([t,h])=>across.map(u=>deck(t,u,h))))
  for(const s of [-1,1]){
    const edge=[...sections.slice(0,-1),...returns.slice(0,-1)]
    panel(trim,edge.map(([t,h])=>[t,h+.056*t]),(t,y)=>deck(t,s,y-.056*t))
  }
  // Windscreen demister, inset speaker screens and a seam between the
  // cowl and soft upper pad. All strips use the same surface as the deck.
  const strip=(m,t,dt,lo,hi,h)=>skin(m,[t,t+dt].map(x=>seq(24,v=>deck(x,mix(lo,hi,v),h))))
  strip(slit,.059,.013,-.955,.955,.0016)
  strip(trim,.074,.014,-.938,.938,.0014)
  strip(slit,.295,.003,-.98,.98,.0015)
  for(const s of [-1,1]){
    strip(slit,.12,.126,s*.48,s*.85,.0012)
    for(let i=0;i<20;i++)strip(pad,.123+i*.006,.002,s*.486,s*.845,.002)
  }
  // Recessed full-width air blade, faceted light fascia and glovebox seam.
  box(slit,-1.041,1.226,0,.027,.054,1.676,.006)
  box(accent,-1.026,1.245,0,.004,.003,1.633)
  const fascia=[[-1.056,1.203],[-1.015,1.203],[-1.026,1.163],[-1.059,1.089],[-1.104,1.072]]
  panel(decor,fascia,(x,y,d)=>[x,y,(d-.5)*(1.54+.97*(y-1.072))],1)
  box(trim,-1.045,1.121,-.486,.003,.002,.487)
  box(trim,-1.019,1.188,0,.004,.006,1.64)
  cab('Landscape touchscreen and centre console',[.12,.57,-.07])
  rod(trim,[-1.048,1.163,0],[-.968,1.227,0],.037)
  box(trim,-.966,1.249,0,.034,.251,.421,.012)
  box(screen,-.947,1.249,0,.006,.234,.405,.003)
  // Simplified vehicle pane, navigation route and dock on the display.
  const line=(m,y,z,h,w)=>box(m,-.943,1.249+y,z,.002,h,w)
  line(metal,.009,.06,.191,.001)
  line(accent,.083,.157,.005,.046)
  for(let i=0;i<8;i++)line(i===3?accent:metal,-.099,.154-i*.044,.009,.011)
  for(let i=0;i<5;i++)line(trim,.076-i*.032,-.067,.002,.237)
  for(let i=0;i<6;i++)line(trim,.009,.032-i*.04,.18,.002)
  const route=[[-.16,.08],[-.13,.036],[-.066,.036],[-.027,-.016],[-.027,-.058]]
  for(let i=1;i<route.length;i++){
    const at=([z,y])=>[-.94,1.249+y,z]
    rod(accent,at(route[i-1]),at(route[i]),.0023,6)
  }
  panel(metal,[[.077,-.014],[.086,.002],[.135,.021],[.186,-.003],[.184,-.024],[.08,-.024]],
    (z,y)=>[-.941,1.249+y,z])
  for(const z of [.101,.162])rod(trim,[-.942,1.227,z],[-.939,1.227,z],.011,14)
  box(trim,-.706,.794,0,.792,.256,.248,.024)
  box(leather,-.446,.958,0,.342,.09,.258,.031)
  for(const x of [-.839,-.706]){
    rod(metal,[x,.919,0],[x,.926,0],.056,24)
    rod(carpet,[x,.925,0],[x,.928,0],.05,24)
  }
  panel(trim,[[-1.079,.918],[-.932,.918],[-1.03,1.103],[-1.098,1.103]],(x,y,d)=>[x,y,d-.117],.234)
  for(const z of [-.055,.055])rod(metal,[-.929,.925,z],[-1.026,1.10,z],.003)

  cab('Steering wheel and control column',[-.035,.37,.60])
  const wheel=(u,v,d=0)=>[-.771-.29*v+d,1.196+v,.401+u]
  rod(trim,[-1.091,1.109,.401],wheel(0,0),.049,16)
  // Continuous leather rim with rounded corners and a slightly wider top.
  const path=seq(64,t=>{
    const a=2*Math.PI*t,c=Math.cos(a),s=Math.sin(a)
    return [(.165+.009*s)*Math.sign(c)*Math.abs(c)**.42,.134*Math.sign(s)*Math.abs(s)**.42]
  })
  skin(leather,path.map(([u,v],i)=>{
    const [a,b]=path[(i+63)%64],[c,d]=path[(i+1)%64]
    const r=.019/Math.hypot(d-b,c-a)
    return seq(10,t=>{
      const angle=2*Math.PI*t
      return wheel(u+r*(d-b)*Math.cos(angle),v-r*(c-a)*Math.cos(angle),.022*Math.sin(angle))
    })
  }))
  panel(metal,[[-.054,-.039],[-.032,-.126],[.032,-.126],[.054,-.039]],(u,v,d)=>wheel(u,v,d-.012),.02)
  for(const s of [-1,1]){
    panel(trim,[[.054,.038],[.163,.041],[.164,.008],[.061,-.038]],(u,v,d)=>wheel(u*s,v,d-.019),.037)
    rod(metal,wheel(.118*s,.015,.017),wheel(.118*s,.015,.021),.012,14)
    rod(trim,wheel(.118*s,.015,.02),wheel(.118*s,.015,.022),.009,14)
  }
  panel(leather,[[-.068,.051],[.068,.051],[.078,.023],[.052,-.063],[-.052,-.063],[-.078,.023]],
    (u,v,d)=>wheel(u,v,d-.036),.071)
}
