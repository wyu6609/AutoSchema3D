import {material,seq,mix,curve} from './bodyKit.js'
import {reverseLens} from './f90Optics.js'

const sides=[-1,1]
const close=p=>[...p,p[0]]

// F90 Competition facelift. Stations use road height (metres) from
// the BMW elevation, with transverse coordinates on the curved cover.
export function f90Rear(c,badge){
  const {begin,tail,flank,rx,sill,deckAt,strip,line,skin,patch,oval,panel,
    black,gun,trim,satin,rubber,red,led,paint}=c
  const smoke=material('F90 dark lamp bezel',0x1b1019,.35,.136)
  const glass=material('F90 tail lens cover',0xad8490,.15,.083,0,.112)
  const span=c.belt(rx)-sill
  function rear(u,y,d=0){
    let v=(y-sill)/span
    // Recover the underlying section where it rolls under the apron.
    if(y<.35){
      let a=0,b=v
      for(let i=0;i<9;i++){
        v=.5*(a+b)
        if(tail(u,v)[1]<y)a=v
        else b=v
      }
    }else if(y>.89)v-=(tail(u,v)[1]-y)/span
    const p=tail(u,v,d)
    p[1]=y
    return p
  }
  for(const s of sides){
    // The side marker is flush with the quarter. Reduce optical depth
    // through the tangent rather than projecting the full rear lens stack.
    const face=(u,y,d=0)=>rear(s*u,y,d*(1-.785*curve(.887,1,u)))
    const wing=(x,y,d=0)=>flank(s,x,y,d*.215)
    begin((s>0?'Driver':'Passenger')+' L-shaped rear lamp',[.975,.308,s*.653])
    const inner=[[.332,.772],[.343,.808],[.371,.883],[.491,.896],[.637,.922],
      [.611,.775],[.342,.767]]
    const outer=[[.645,.924],[.714,.965],[.754,.974],[.859,.977],
      [.945,.968],[1,.955],[1,.802],[.903,.786],[.772,.781],[.619,.775]]
    for(const p of [inner,outer]){
      patch(smoke,face,p,.01,.015)
      line(black,face,close(p),.011,.003)
    }
    // One deep red bar across the lid. Its fine reverse lens lies below
    // the band. The raised outboard guide curls back over a dark slot.
    patch(red,face,[[.354,.804],[.373,.864],[.624,.874],[.611,.808]],.014,.007)
    patch(led,face,[[.364,.815],[.377,.851],[.618,.862],[.611,.82]],.018,.004)
    line(red,face,[[.364,.81],[.611,.815]],.019,.004)
    reverseLens(c,face,[.357,.786],[.461,.789],.016,.0046)
    const hook=[[.631,.808],[.724,.81],[.822,.815],[.871,.823],[.896,.839],
      [.904,.869],[.899,.909],[.882,.931],[.852,.941],[.787,.94],
      [.735,.926],[.651,.887],[.711,.89],[.806,.899],[.82,.889],
      [.808,.875],[.751,.869],[.639,.874]]
    patch(red,face,hook,.015,.007)
    patch(led,face,[[.636,.821],[.743,.822],[.827,.831],[.859,.845],
      [.875,.874],[.872,.906],[.851,.928],[.801,.928],[.761,.922],
      [.694,.896],[.799,.911],[.83,.901],[.834,.88],[.807,.864],
      [.743,.86],[.642,.861]],.02,.005)
    line(red,face,[[.653,.883],[.762,.895],[.813,.902]],.021,.004)
    line(rubber,face,[[.641,.923],[.615,.776]],.02,.003)
    patch(red,face,[[.902,.929],[.951,.94],[1,.942],[1,.871],
      [.962,.852],[.918,.845]],.013,.006)
    line(led,face,[[.932,.924],[.961,.928],[1,.93]],.019,.0025)
    for(const p of [inner,outer])patch(glass,face,p,.026,0)
    const tip=[[rx,.955],[2.207,.954],[2.126,.946],[2.109,.935],
      [2.109,.91],[2.125,.887],[2.192,.851],[rx,.802]]
    patch(smoke,wing,tip,.009,.015)
    line(black,wing,close(tip),.011,.0018)
    patch(red,wing,[[rx,.942],[2.178,.935],[2.13,.925],[2.141,.906],
      [2.204,.889],[rx,.871]],.013,.008)
    line(led,wing,[[rx,.93],[2.236,.929],[2.158,.92]],.019,.0025)
    patch(glass,wing,tip,.026,0)
    skin(smoke,seq(11,t=>{
      const y=mix(.802,.955,t)
      return [wing(rx-.009,y,.009),face(1,y,.01),face(.995,y,.01)]
    }))
    line(trim,wing,[[2.183,.855],[2.135,.804],[2.078,.78],[1.964,.762],
      [1.862,.749],[1.691,.717]],.005,.002)
  }

  begin('Competition trunk lip and trim',[1.122,.652,0])
  skin(black,[[.128,.001],[.08,.007],[.025,.018],[.007,.021],
    [.001,.015],[.002,.002],[.128,.001]].map(([x,h])=>seq(52,t=>{
    const v=2*t-1
    const [a,b,z]=deckAt(x+.046*v**4,.755*v)
    return [a,b+h*(1-.865*v**6),z]
  })))
  // Keep the US plate rigid in the curved boot pressing. Its lower
  // edge stands farther aft where the bottom of the pocket rolls out.
  const bracket=(u,y,d=0)=>[2.498+.166*(.865-y)+d,y,.914*u]
  for(const s of sides){
    const face=(u,y,d)=>rear(s*u,y,d)
    line(trim,face,[[.641,.923],[.67,.977],[.704,1.047]],.006,.0025)
    line(trim,face,[[.615,.775],[.582,.679],[.565,.651],[.546,.639],
      [.491,.634],[0,.631]],.006,.0027)
    skin(paint,[[.909,-.002],[.888,.009],[.878,.012],[.871,-.002]].map(([y,d])=>
      seq(14,t=>face(.375*t,y,d*(1-t**4)))))
    line(black,face,[[0,.877],[.22,.877],[.373,.88]],.01,.0032)
    skin(paint,[[.878,.205],[.851,.23],[.809,.238],[.756,.235],[.723,.232],
      [.699,.225],[.685,.201]].map(([y,u])=>[
      bracket(s*.189,y,-.004),face(u-.008,y,.001),face(u,y,.004),
      face(u+.02,y,.003),face(u+.06,y,-.002)]))
  }
  const recess=[[-.198,.864],[.198,.864],[.195,.698],[.18,.691],[-.18,.691],[-.195,.698]]
  patch(trim,bracket,recess,.01,.045)
  line(gun,bracket,close(recess),.011,.0025)
  patch(black,bracket,[[-.167,.851],[.167,.851],[.167,.7],[-.167,.7]],.015,.007)
  patch(rubber,rear,[[-.022,.881],[.022,.881],[.018,.861],[-.018,.861]],.019,.012)
  oval(gun,(u,y)=>rear(u,y,.021),0,.87,.008,.005,.002)
  for(const s of sides)for(const y of [.713,.839]){
    oval(satin,(u,h)=>bracket(u,h,.017),s*.104,y,.0035,.0031,.001)
  }
  badge((u,v)=>rear(-.468-u*1.12,.955+v*1.08,.017),1,false)
  patch(black,rear,[[-.543,.931],[-.385,.931],[-.378,.917],[-.534,.917]],.016,.007)

  // Bumper crown and parking sensors above the Competition-only black
  // insert. The upper shut line steps up over both exhaust openings.
  begin('Gloss black quad exhaust diffuser',[1.237,-.277,0])
  skin(paint,[[.602,-.001],[.569,.003],[.557,.004],[.548,.002],[.52,-.002]]
    .map(([y,d])=>seq(52,t=>rear(.749*(2*t-1),y,d))))
  const brow=[[0,.477],[.26,.477],[.413,.477],[.44,.484],[.493,.511],
    [.543,.521],[.71,.529],[.789,.531],[.832,.523],[.853,.505],[.863,.478]]
  for(const s of sides){
    const face=(u,y,d)=>rear(s*u,y,d)
    for(const u of [.313,.794]){
      oval(trim,(u,h)=>face(u,h,.005),u,.579,.0115,.011,.0015)
    }
    const rim=(u,y,d)=>{
      const p=face(u,y,d)
      p[0]=Math.min(p[0],2.601)
      return p
    }
    skin(black,c.trace(brow,(u,y)=>[u,y],0).map(([u,y])=>
      [[y,.002],[y-.006,.009],[mix(y,.411,.47),.013],[.425,.016],[.405,.01]]
        .map(([h,d])=>{
          const p=rim(u,Math.max(.429,h),d)
          p[1]=h
          p[0]-=Math.max(.429-h,0)*.27
          return p
        })))
    line(trim,rim,brow,.005,.002)
    patch(rubber,rim,[[.424,.435],[.676,.455],[.794,.46],[.733,.42],[.444,.412]],.018,.006)
    line(trim,rim,[[.424,.431],[.563,.429],[.721,.429],[.794,.46]],.019,.0024)
    // The two metal finishers form part of the exhaust assembly.
    // Cut their bores through the face and return the socket walls
    // into the bumper around the four factory 85 mm tips.
    const holes=[.54-.095625/2,.54+.095625/2].map(z=>seq(32,t=>
      [z+.045*Math.cos(t*2*Math.PI),.34+.045*Math.sin(t*2*Math.PI)]).slice(0,-1))
    panel(rubber,[[.393,.417],[.638,.417],[.675,.385],[.675,.268],[.393,.268]],
      (z,y,d)=>[2.544-d,y,z*s],.076,holes)
    skin(black,[[2.474,.397],[2.551,.397],[2.578,.407],[2.584,.422]]
      .map(([x,y])=>seq(16,t=>[x-.028*t*t,y,s*mix(.377,.69,t)])))
    skin(black,[[2.518,.387],[2.567,.405],[2.588,.419]]
      .map(([x,y])=>seq(9,t=>[x-.023*t,y-.098*t,s*(.618+.092*t)])))
    skin(black,[[2.41,.239],[2.531,.261],[2.561,.282],[2.519,.289]]
      .map(([x,y])=>seq(20,t=>[x-.021*t*t,y,s*mix(.348,.702,t)])))
    for(const [u,w] of [[.392,.082],[.734,.07]]){
      skin(black,seq(16,t=>{
        const y=.273+.145*t
        return seq(10,k=>face(u+w*k,y,.019))
      }))
    }
    skin(black,[[.486,.79,.866],[.453,.754,.873],[.413,.727,.877],
      [.375,.716,.882],[.314,.719,.876],[.281,.734,.862],
      [.259,.751,.82]].map(([y,a,b])=>seq(14,t=>face(mix(a,b,t),y,.015))))
    // Tall red blades wrap slightly forward as they taper to the sill.
    for(const [mat,w,d] of [[black,.027,.016],[red,.016,.023]]){
      skin(mat,seq(22,t=>{
        const y=.295+t*.218,u=.88-.018*t
        const width=w*(1-.77*(1-t)**5-.5*t**6)
        return [[-width,-.013],[-width,0],[0,.003],[width,0],[width,-.013]]
          .map(([du,r])=>face(u+du,y,d+r))
      }))
    }
  }
  // Rounded inverted U frame and three strakes in the centre throat.
  const arch=[[-.367,.295],[-.367,.36],[-.332,.414],[-.307,.428],[-.274,.431],
    [.274,.431],[.307,.428],[.332,.414],[.367,.36],[.367,.295]]
  skin(black,seq(16,t=>seq(24,k=>{
    const y=mix(.262,.418,t),z=.384*(k*2-1)
    return rear(z/.912,y,.008)
  })))
  skin(black,[[.99,-.014],[1,.004],[1.008,.012],[1.05,.008],[1.083,-.018]].map(([k,d])=>
    c.trace(arch,(z,y)=>[2.586+d-.014*(z/.367)**2,k*(y-.295)+.295,k*z],0)))
  strip(trim,c.trace(arch,(z,y)=>[2.599-.014*(z/.367)**2,y,z],0),.003)
  for(const z of [-.212,0,.212]){
    const fin=[[2.301,.201],[2.522,.254],[2.568,.288],[2.598,.419],
      [2.532,.421],[2.421,.34]]
    panel(black,fin,(x,y,d)=>[x-.04*z*z,y,z+d-.006],.012)
    strip(trim,fin.slice(1,4).map(([x,y])=>[x-.04*z*z,y,z]),.0033)
  }
}
