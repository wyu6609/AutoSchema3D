import {material,seq,mix,curve,spline} from '../cars/bodyKit.js'

const sides=[-1,1]
const soft=(v,p=.546)=>Math.sign(v)*Math.abs(v)**p
const run=(a,b,n)=>seq(n,t=>mix(a,b,t))
const bell=(x,w)=>Math.exp(-((x/w)**2))
export function tucsonCabin(c){
  const {begin,box,rod,skin,bead,trim,seal,black,silver}=c
  const carpet=material('Black floor carpet',0x1d2025,.013,.939)
  begin('Molded cabin carpet',[.066,.371,0],'cab')
  const rise=spline([[-.832,.377],[-.547,.377],[.284,.378],[.511,.389],[.579,.456],[.712,.492],
    [.921,.508],[1.015,.571],[1.239,.629]])
  const floor=(x,u)=>{
    const w=.754-.226*curve(.848,1.146,x)
    const t=.057*curve(.202,.126,Math.abs(u)*w)*curve(.609,.528,x)
    return [x,rise(x)+t+.022*curve(.928,1,Math.abs(u)),u*w]
  }
  skin(carpet,run(-.832,1.239,86).map(x=>run(-1,1,72).map(u=>floor(x,u))))
  for(const s of sides){
    const path=run(-.778,.522,51).map(x=>floor(x,.941*s))
    skin(trim,[path,path.map(([x,y,z])=>[x,y+.019,z]),path.map(([x,y,z])=>[x,y+.029,z+.065*s])])
    box(carpet,-.513,.387,.449*s,.451,.015,.411,.006)
  }

  begin('Carpeted load floor and pull',[.668,.48,0],'cab')
  const tub=x=>.733-.216*curve(1.042,1.224,x)*curve(1.943,1.582,x)
  const deck=(dx,h)=>run(1.189,2.191,64).map(x=>[x,h,dx*tub(x)])
  skin(carpet,[deck(-1,.73),deck(1,.73)])
  skin(trim,[deck(-1,.728),deck(-1,.71),deck(1,.71),deck(1,.728)])
  box(black,2.076,.731,0,.043,.006,.118,.003)
  box(trim,2.075,.737,0,.021,.008,.094,.004)
  for(const s of sides){
    begin((s>0?'Left':'Right')+' luggage compartment trim',[.591,.343,s*.781],'cab')
    const edge=(h,f)=>run(1.189,2.191,64).map(x=>[x,h,s*mix(tub(x),.767-.075*curve(1.93,2.191,x),f)])
    skin(trim,[edge(.724,0),edge(.793,0),edge(.953,.156),edge(1.004,.424),edge(1.028,.913),
      edge(1.083,.956),edge(1.16,1)])
    if(s<0)for(let i=0;i<8;i++){
      const x=1.98+i*.014
      bead(black,[[x,.853,-.718],[x,.957,-.72]],.0041)
    }
    else rod(black,[1.927,.945,.702],[1.927,.945,.738],.027,24)
  }
  // Outboard yokes and sewn cushion insets follow the NNB manual seats.
  const weave=material('SE woven inserts',0x37393e,.025,.871)
  const stitch=material('Inset stitching',0x57585d,.021,.759)
  const belt=material('Graphite belt webbing',0x22242a,.067,.631)
  const red=material('Release button',0xb3232d,.14,.424)
  const n=c.short?21:32
  const {cloth}=c
  for(const rear of [false,true]){
    if(rear){
      begin('60 percent rear seatback hinge frame',[.577,.606,-.422],'cab')
      box(trim,1.084,.707,-.269,.072,.312,.803,.032)
      rod(silver,[1.071,.618,-.67],[1.071,.618,.132],.019)
      begin('40 percent rear seatback hinge frame',[.577,.606,.451],'cab')
      box(trim,1.084,.707,.407,.072,.312,.535,.032)
      rod(silver,[1.071,.618,.14],[1.071,.618,.674],.019)
    }
    for(const s of rear?[1,0,-1]:[1,-1]){
      const center=!s,z=s*(rear?.449:.39),w=center?.201:rear?.246:.248
      const x=rear?.538:-.36,y=rear?.636:.589
      const depth=rear?.488:.519,hip=x+depth-.057
      const height=rear?.57:.624,recline=rear?.196:.181
      begin('Row '+(rear?2:1)+' seat '+(rear?2-s:s>0?1:2),[rear?.452:-.174,center?.947:.731,s*.707],'cab')
      function pad(t,u,h=0){
        const v=Math.abs(u)
        const sides=(center?.013:.056)*bell(v-.793,.193)
        return [x+depth*t+.043*v**4*(1-2*t),y+.053*(1-t)-.018*bell(t-.552,.234)
          +sides*(.66+.34*Math.sin(Math.PI*t))-.026*v**14+h,z+w*u]
      }
      function back(t,u,h=0){
        const v=Math.abs(u)
        const bolster=center?.009:.066*bell(v-.756,.232)
        const shape=.023*bell(t-.272,.207)+bolster*(.55+.45*Math.sin(Math.PI*t))
        return [hip+recline*t-shape+.036*v**11-h,
          y-.026+t*height-.068*v**4*t**4,z+w*u*(1-(rear?.084:.157)*t**3)]
      }
      for(const [fn,base] of [[pad,false],[back,true]]){
        const border=base?.595:.61
        const line=(t,l,r,d=0)=>run(l,r,n).map(u=>fn(t,u,d))
        const path=(u,h=0)=>seq(n,t=>fn(t,u,h))
        const strip=(mat,l,r,h=0)=>skin(mat,seq(n,t=>line(t,l,r,h)))
        strip(weave,-border,border)
        if(!center){
          const trace=(a,b,r,w)=>bead(stitch,seq(22,t=>fn(mix(a,b,t),mix(r,w,t),.002)),.0014,5)
          const stop=base?(rear?.798:.687):.879
          for(const a of sides){
            trace(.16,stop,.49*a,.536*a)
            trace(.16,.117,.49*a,.412*a)
            trace(.117,.117,.412*a,0)
            trace(stop,stop+.039,.536*a,0)
            if(base&&!rear){
              trace(.806,.764,.696*a,0)
              trace(.824,.668,.517*a,.107*a)
              trace(.945,.846,.424*a,0)
            }
          }
        }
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
      const H=center?.115:rear?.166:.219,W=center?.115:.142
      const rings=[[0,.77],[.058,.928],[.228,1],[.737,.923],[.956,.837],[1,.646]]
      const head=(t,r)=>seq(42,v=>{
        const f=v*2*Math.PI
        return [hx+.041+.046*t+.079*r*soft(Math.cos(f)),hy+.023+t*H,z+W*r*soft(Math.sin(f))]
      })
      skin(cloth,[head(0,0),...rings.map(a=>head(...a)),head(1,0)])
      bead(stitch,head(.736,.923),.0013)
      if(!rear){
        for(const a of sides){
          box(trim,-.104,.417,z+a*.177,.495,.039,.03,.012)
          box(trim,-.088,.461,z+a*.189,.437,.091,.042,.018)
        }
        const out=z+s*.229
        box(trim,-.07,.498,out,.428,.09,.046,.022)
        rod(trim,[-.311,.44,z-.126],[-.311,.44,z+.126],.012)
        rod(black,[.091,.523,out],[.091,.523,out+s*.039],.037,24)
        bead(trim,[[.091,.523,out+.036*s],[.029,.505,out+.037*s],[-.003,.509,out+.037*s]],.018)
        if(s>0)box(black,-.155,.484,out+.029,.124,.029,.021,.01)
      }else{
        const anchor=back(s?.571:.318,0,-.116)
        box(black,...anchor,.016,.051,.066,.006)
        box(trim,anchor[0]+.011,anchor[1],anchor[2],.009,.022,.042,.004)
      }
      if(!center){
        const anchor=rear?[1.291,1.234,s*.678]:[.202,1.385,s*.721]
        const end=rear?[.894,.608,s*.684]:[.076,.441,s*.67]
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
