import {seq,mix,material} from '../cars/bodyKit.js'
import {circle,Z} from '../cars/castings.js'

// 2026 IS 350 F SPORT, Radiant Red cabin, black rim and dual 12.3-inch displays.
export function sportCockpit({begin,box,rod,bead,skin,black,seal,trim,floor,dash,h,leather,fabric,lcd,ink,W}){
  const bamboo=material('Forged bamboo',0x353539,.29,.42)
  const stripe=material('Ambient ribbon',0xa14641,.19,.24,0x561106)
  begin('IS 350 twin displays and layered instrument panel',[-.44,1.03,0],'cab')
  const p=(x,y,z)=>[dash+x,h+y,z]
  const disk=(mat,x,y,z,r)=>rod(mat,p(x,y,z),p(x+.007,y,z),r,24)
  box(seal,...p(-.057,-.138,0),.322,.249,W*1.65,.04)
  box(black,...p(.063,-.066,-.418),.117,.129,.611,.022)
  box(leather,...p(.076,-.188,-.438),.117,.129,.584,.029)
  bead(stripe,seq(18,t=>p(.134,-.124+.013*t*t,-.142-.569*t)),.003)
  for(const s of [-1,1]){
    const path=[p(.111,-.152,s*.147),p(.178,-.262,s*.142),p(.315,-.343,s*.144)]
    bead(leather,path,.022)
    box(black,...p(.122,-.091,s*.681),.036,.107,.108,.012)
    for(let j=-2;j<=2;j++)box(fabric,...p(.142,-.091+.016*j,s*.681),.007,.004,.09-.006*Math.abs(j))
    box(trim,...p(.149,-.091,s*.681),.01,.008,.042,.003)
  }
  // Dimensions are diagonal. The thin bezels lie outside the active area.
  const diagonal=12.3*.0254
  for(const driver of [false,true]){
    const z=driver?.391:0,Y=driver?-.017:.001,X=driver?.126:.145
    const ratio=driver?2.68:2.386,dy=diagonal/Math.hypot(1,ratio),dz=dy*ratio
    box(black,...p(X-.021,Y,z),.042,dy+.028,dz+.024,.011)
    box(lcd,...p(X+.002,Y,z),.005,dy,dz,.002)
    if(driver){
      for(const s of [-1,1]){
        bead(ink,seq(24,t=>p(.134,Y+.041*Math.sin((t-.5)*2.87),z+s*(.056+.021*Math.cos((t-.5)*2.87)))),.0016)
        for(let i=0;i<7;i++)box(ink,...p(.135,Y-.027+.009*i,z+s*.091),.003,.0015,.008)
      }
      disk(black,.132,Y,z,.047)
      bead(ink,seq(40,t=>p(.142,Y+.042*Math.sin(5.38*t-.59),z+.042*Math.cos(5.38*t-.59))),.0014)
      rod(leather,p(.145,Y,z),p(.145,Y+.022,z+.034),.002)
    }else{
      // A low-contrast route and left-hand application strip.
      for(let i=-2;i<=2;i++)box(ink,...p(.151,Y+.019*i,.124),.003,.007,.008,.001)
      for(let i=-2;i<=2;i++)bead(fabric,[p(.152,Y+.025*i,-.115),p(.152,Y+.019*i,.093)],.001)
      bead(ink,[p(.153,-.036,.069),p(.153,-.019,.022),p(.153,.016,.02),p(.153,.032,-.073)],.002)
    }
  }
  box(black,...p(.122,-.106,0),.052,.048,.278,.007)
  for(let k=-6;k<=6;k++)box(trim,...p(.149,-.104,.019*k),.005,.023,.002)
  for(let k=-4;k<=4;k++)box(trim,...p(.142,-.162,k*.025),.011,.009,.018,.002)
  for(const z of [-.111,.111]){
    disk(trim,.141,-.204,z,.021)
    disk(black,.147,-.204,z,.016)
  }
  disk(bamboo,.145,-.096,.198,.039)
  disk(trim,.152,-.096,.198,.028)
  disk(black,.158,-.096,.198,.022)
  begin('F SPORT steering wheel, paddle switches and lower spoke',[-.28,1.14,.62],'cab')
  const rim=(a,r,d=0)=>p(.315-.317*r*Math.sin(a)+d,-.093+r*Math.sin(a),.391+r*Math.cos(a))
  rod(seal,p(.091,-.175,.391),rim(0,0),.039)
  bead(black,seq(60,t=>rim(2*t*Math.PI,.174)),.018,10)
  for(const s of [-1,1]){
    const a=s===1?0:Math.PI
    bead(seal,seq(18,t=>rim(a+mix(-.581,.628,t),.174)),.021,10)
    box(trim,...p(.252,-.087,.391+.131*s),.011,.122,.033,.005)
    box(black,...p(.314,-.101,.391+.109*s),.051,.069,.098,.018)
    for(let k=-1;k<=1;k++)box(fabric,...p(.342,-.102,.391+.11*s+k*.019),.006,.031,.015,.002)
    bead(trim,[p(.332,-.143,.391+.068*s),rim(-Math.PI/2+s*.17,.152,.014),rim(-Math.PI/2,.158,.012)],.009)
  }
  box(seal,...p(.319,-.098,.391),.067,.126,.151,.029)
  bead(trim,seq(24,t=>p(.356,-.095+.017*Math.sin(t*Math.PI*2),.391+.025*Math.cos(t*Math.PI*2))),.002)
  bead(trim,[p(.356,-.078,.387),p(.356,-.101,.4),p(.356,-.101,.373)],.002)
  begin('Forged bamboo console and drive selector',[0,.69,.066],'cab')
  const top=floor+.318
  const q=(x,z,y=0)=>[dash+x,top+y,z]
  box(black,...q(.494,0,-.146),.74,.291,.262,.035)
  box(bamboo,...q(.456,0),.422,.018,.244,.008)
  for(const s of [-1,1])box(leather,...q(.48,s*.129,-.041),.682,.089,.028,.014)
  box(leather,...q(.741,0,.029),.236,.081,.257,.023)
  for(const x of [.466,.574]){
    rod(trim,q(x,-.06,.008),q(x,-.06,.016),.05,28)
    rod(black,q(x,-.06,.016),q(x,-.06,.019),.046,28)
  }
  for(let i=0;i<18;i++){
    const x=.258+i*.018
    rod(fabric,q(x,.091,.01),q(x+.015,.11,.01),.001,4)
  }
  box(seal,...q(.342,.057,.018),.141,.022,.081,.009)
  skin(black,seq(19,t=>{
    const a=t*2*Math.PI
    return [q(.342+.063*Math.cos(a),.057+.037*Math.sin(a),.027),q(.36+.023*Math.cos(a),.057+.019*Math.sin(a),.101)]
  }))
  box(black,...q(.36,.057,.123),.071,.067,.061,.023)
  rod(trim,q(.333,-.055,.011),q(.333,-.055,.042),.033,24)
  rod(black,q(.333,-.055,.042),q(.333,-.055,.044),.026,24)
  for(const x of [.47,.537])for(const z of [.026,.074])box(seal,...q(x,z,.014),.047,.008,.035,.003)
}

// Both axles are ventilated, with different plate gauges and cooling gaps.
export function sportBrakes({item,low,running},{x,z,radius:y,front,sign,brake:R,pistons},s,label){
  const center=(a,b,c)=>[x+a,y+b,s*(z+c)]
  const hub=center(0,0,0),grey=0x44464b,alloy=0x8c9195,black=0x18191c
  const depth=front?.03:.018,plate=front?.007:.0045,gap=depth-2*plate
  const disc=item(label+'ventilated rotor','brakes',[sign*.176,.013,s*.794],{pivot:hub,dir:Z})
  disc.disk(grey,hub,Z,.079,.05,24)
  disc.disk(black,center(0,0,.027),Z,.084,.008,28)
  for(const k of [-1,1]){
    const A=k*depth/2,B=k*gap/2
    disc.lathe(alloy,hub,Z,[[.078,A],[R,A],[R,B],[.078,B],[.078,A]],low?32:60)
  }
  circle(low?22:36,a=>{
    const polar=(r,u)=>center(r*Math.cos(a+u),r*Math.sin(a+u),0)
    disc.bar(grey,polar(.085,0),polar(R-.002,.065),.004,gap*.96)
  })
  const cal=item(label+pistons+'-piston brake caliper and pads','brakes',[-sign*.282,.171,s*.598])
  const p=(h,d,r=R-.024)=>center(front?r:-r,h,d)
  const color=running.caliper
  for(const face of [-1,1]){
    cal.box(black,p(0,face*(depth/2+.004)),[.039,front?.135:.109,.007],.002)
    cal.box(color,p(0,face*(depth/2+.019)),[.048,front?.149:.123,.023],.01)
    if(front||face===-1)for(const dy of front?[-.034,.034]:[0])
      cal.disk(color,p(dy,face*(depth/2+.027)),Z,front?.028:.032,.027,20)
    cal.box(color,p(face*.051,0,R+.007),[.017,.034,depth+.05],.006)
  }
  if(!front){
    cal.disk(black,p(0,-.078),Z,.033,.063,20)
    cal.box(black,p(.018,-.104),[.041,.034,.043],.004)
  }
  cal.path(black,[p(.042,-.052),p(.091,-.099,R-.061),center(.011,.11,-.211)],.005)
  const flange=item(label+'hub flange and wheel studs','suspension',[sign*.085,-.061,.526*s],{pivot:hub,dir:Z})
  flange.disk(alloy,center(0,0,-.047),Z,.068,.05,24)
  circle(5,a=>flange.disk(grey,center(.05715*Math.cos(a),.05715*Math.sin(a),.014),Z,.006,.122,8))
}
