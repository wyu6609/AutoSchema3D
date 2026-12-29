import {material,seq,mix,curve,spline} from '../cars/bodyKit.js'

const sides=[-1,1]
const soft=(v,p=.546)=>Math.sign(v)*Math.abs(v)**p
const run=(a,b,n)=>seq(n,t=>mix(a,b,t))
const bell=(x,w)=>Math.exp(-((x/w)**2))
export function sonataCabin(c){
  const {begin,box,rod,skin,bead,trim,seal,black,silver,backlight}=c
  const carpet=material('Black floor carpet',0x1d2025,.013,.939)
  const high=material('High stop lamp',0x90151a,.31,.224,0x370a0e)
  begin('Molded cabin carpet',[.074,.324,0],'cab')
  const rise=spline([[-.827,.248],[-.416,.248],[.24,.25],[.385,.259],[.461,.354],[.93,.383],[1.073,.441],[1.176,.505],[1.331,.518]])
  const floor=(x,u)=>{
    const w=.748-.252*curve(.923,1.121,x)
    const t=.035*curve(.214,.132,Math.abs(u)*w)*curve(.484,.327,x)
    return [x,rise(x)+t+.034*curve(.917,1,Math.abs(u)),u*w]
  }
  skin(carpet,run(-.827,1.331,90).map(x=>run(-1,1,64).map(u=>floor(x,u))))
  for(const s of sides){
    const path=run(-.677,.257,48).map(x=>floor(x,.925*s))
    skin(trim,[path,path.map(([x,y,z])=>[x,y+.025,z]),path.map(([x,y,z])=>[x,y+.029,z+.066*s])])
    box(carpet,-.529,.257,.434*s,.501,.011,.414,.005)
  }
  begin('Rear parcel shelf and stop lamp',[.767,.652,0],'cab')
  const shelf=t=>run(-.793,.793,56).map(v=>{
    const [x,y,z]=backlight(0,v)
    return [mix(1.325,x,t),mix(.968,y-.055,t),mix(.794*v,z,t)]
  })
  skin(carpet,seq(16,shelf))
  const edge=shelf(0)
  skin(carpet,[edge,edge.map(([x,y,z])=>[x+.065,.513,.78*z])])
  box(black,1.793,1.061,0,.183,.055,.314,.021)
  box(high,1.887,1.076,0,.009,.019,.279,.004)
  for(const s of sides)for(let i=0;i<13;i++){
    const x=1.493+i*.011
    bead(seal,[[x,1.001+.00128*i,s*.311],[x,.997+.00128*i,s*.518]],.003)
  }

  // NNB seats. Separate side rolls, narrow centre stripes and wraparound
  // backs follow the photographed seam paths through both bends.
  const weave=material('SEL cloth inserts',0x393c42,.032,.871)
  const stripe=material('Woven silver stripe',0x9b9fa6,.021,.714)
  const stitch=material('Edge stitching',0x787c83,.022,.723)
  const belt=material('Graphite belt webbing',0x22242a,.067,.631)
  const red=material('Release button',0xb3232d,.14,.424)
  const n=c.short?21:32
  const {cloth}=c
  for(const rear of [false,true]){
    if(rear){
      begin('60 percent rear seatback hinge frame',[.577,.606,-.422],'cab')
      box(trim,1.198,.638,-.269,.072,.312,.803,.032)
      rod(silver,[1.188,.485,-.67],[1.188,.485,.132],.019)
      begin('40 percent rear seatback hinge frame',[.577,.606,.451],'cab')
      box(trim,1.198,.638,.407,.072,.312,.535,.032)
      rod(silver,[1.188,.485,.14],[1.188,.485,.674],.019)
    }
    for(const s of rear?[1,0,-1]:[1,-1]){
      const center=!s,z=s*(rear?.444:.371),w=center?.201:rear?.241:.233
      const x=rear?.622:-.306,y=rear?.542:.468
      const depth=rear?.491:.514,hip=x+depth-.057
      const height=rear?.502:.589,recline=rear?.192:.163
      begin('Row '+(rear?2:1)+' seat '+(rear?2-s:s>0?1:2),[rear?.452:-.174,center?.947:.731,s*.707],'cab')
      function pad(t,u,h=0){
        const v=Math.abs(u)
        const sides=(center?.011:.046)*bell(v-.793,.193)
        return [x+depth*t+.043*v**4*(1-2*t),y+.045*(1-t)-.014*bell(t-.552,.234)
          +sides*(.66+.34*Math.sin(Math.PI*t))-.026*v**14+h,z+w*u]
      }
      function back(t,u,h=0){
        const v=Math.abs(u)
        const bolster=center?.009:.059*bell(v-.787,.21)
        const shape=.023*bell(t-.272,.207)+bolster*(.55+.45*Math.sin(Math.PI*t))
        return [hip+recline*t-shape+.036*v**11-h,
          y-.026+t*height-.036*v**4*t**4,z+w*u*(1-(rear?.047:.116)*t**3)]
      }
      for(const [fn,base] of [[pad,false],[back,true]]){
        const border=base?.595:.61
        const line=(t,l,r,d=0)=>run(l,r,n).map(u=>fn(t,u,d))
        const path=(u,h=0)=>seq(n,t=>fn(t,u,h))
        const strip=(mat,l,r,h=0)=>skin(mat,seq(n,t=>line(t,l,r,h)))
        strip(weave,-border,border)
        if(!center)strip(stripe,-.047,.047,.0013)
        for(const a of sides){
          strip(cloth,a*border,a)
          bead(stitch,path(a*border,.0008),.0013,4)
          skin(cloth,[path(a),path(a,-.033),path(.91*a,base?-.111:-.107)])
        }
        const depth=base?-.111:-.107
        for(const t of [0,1]){
          const edge=line(t,-1,1)
          const fold=edge.map(([a,b,z])=>[a+(base?.027:.019*(2*t-1)),b+(base?.016*(2*t-1):-.031),z*.985])
          skin(cloth,[edge,fold,line(t,-.91,.91,depth)])
        }
        skin(base?trim:cloth,seq(n,t=>line(t,-.91,.91,depth)))
      }
      if(center){
        const path=(t,u)=>back(t,u,.006)
        skin(cloth,run(.132,.937,18).map(t=>run(-.751,.751,18).map(u=>path(t,u))))
        for(const a of sides)bead(seal,run(.133,.931,18).map(t=>path(t,a*.751)),.0035)
        box(black,...back(.864,0,.014),.024,.041,.075,.011)
      }
      const [hx,hy]=back(1,0)
      for(const a of sides)rod(silver,[hx+.064,hy-.023,z+.056*a],[hx+.071,hy+.097,z+.056*a],.0068)
      const H=center?.117:rear?.131:.191,W=center?.114:.133
      const rings=[[0,.77],[.058,.928],[.228,1],[.737,.923],[.956,.837],[1,.646]]
      const head=(t,r)=>seq(42,v=>{
        const f=v*2*Math.PI
        return [hx+.041+.046*t+.079*r*soft(Math.cos(f)),hy+.023+t*H,z+W*r*soft(Math.sin(f))]
      })
      skin(cloth,[head(0,0),...rings.map(a=>head(...a)),head(1,0)])
      bead(stitch,head(.736,.923),.0013)
      if(!rear){
        for(const a of sides){
          box(trim,-.038,.304,z+a*.168,.504,.035,.029,.012)
          box(trim,-.07,.352,z+a*.186,.404,.097,.042,.019)
        }
        const out=z+s*.221
        box(trim,-.048,.378,out,.419,.099,.049,.022)
        if(s===1){
          box(black,-.12,.371,out+.029,.077,.024,.014,.007)
          rod(black,[-.038,.353,out+.029],[-.018,.403,out+.029],.012)
          rod(trim,[.044,.375,out+.017],[.044,.375,out+.035],.029,20)
          rod(black,[.044,.375,out+.034],[.044,.375,out+.038],.021,20)
        }else rod(trim,[-.273,.34,z-.138],[-.273,.34,z+.138],.013)
      }
      if(!center){
        const anchor=rear?[1.303,1.083,s*.643]:[.276,1.231,s*.719]
        const end=rear?[.959,.517,s*.684]:[.059,.351,s*.663]
        skin(belt,[-.023,.023].map(k=>seq(22,t=>[mix(anchor[0],end[0],t)+k-.043*Math.sin(Math.PI*t),
          mix(anchor[1],end[1],t),mix(anchor[2],end[2],t)])))
        box(trim,...anchor,.063,.041,.031,.01)
      }
      const latch=rear?s?z-.225*s:-.173:z-.214*s
      box(black,hip-.092,y+.013,latch,.051,.085,.031,.009)
      box(red,hip-.092,y+.059,latch,.039,.009,.023,.004)
    }
  }
}
