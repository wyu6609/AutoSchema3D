import {material,seq,mix} from './bodyKit.js'
import {reverseLens} from './f90Optics.js'
import {splitBmwTail} from './bmwRearPanel.js'

export function rearFascia(c){
  splitBmwTail(c,[[.47,.646],[.516,.649],[.551,.662],[.593,.694],[.655,.758],
    [.689,.809],[.714,.867],[.749,.976],[.761,1.019],[.765,1.064]],c.sill,.888)
}

const sides=[-1,1]
const close=path=>[...path,path[0]]

// G90 sedan. Read the lamp and shut lines in metres above the road
// across the wrapped trunk and rear cover. Retain a separate lid optic.
export function g90Rear(c){
  const {begin,patch,skin,strip,line,oval,panel,tail,flank,deckAt,rx,sill,
    paint,trim,black,gun,red,led,rubber,satin}=c
  const smoked=material('G90 dark ruby lens',0x470a18,.24,.15,0x100207)
  const glass=material('G90 rear light cover',0x919eae,.16,.08,0,.105)
  const span=c.belt(rx)-sill
  function rear(u,y,d=0){
    let v=(y-sill)/span
    // The lower edge turns under more rapidly than the vertical fascia.
    if(y<.34){
      let a=0,b=v
      for(let i=0;i<10;i++){
        v=(a+b)*.5
        if(tail(u,v)[1]>y)b=v
        else a=v
      }
    }else if(y>.89)v-=(tail(u,v)[1]-y)/span
    const p=tail(u,v,d)
    p[1]=y
    return p
  }

  for(const s of sides){
    const face=(u,y,d)=>rear(s*u,y,d)
    const side=(x,y,d)=>flank(s,x,y,d)
    begin((s>0?'Driver':'Passenger')+' L-shaped rear lamp',[.92,.378,s*.766])
    const lid=[[.305,.909],[.388,.944],[.438,.96],[.494,.966],
      [.745,.977],[.71,.866],[.37,.867],[.332,.873]]
    const quarter=[[.753,.977],[.853,.982],[.909,.985],[.964,.996],
      [1,.993],[1,.871],[.894,.866],[.718,.866]]
    const lamp=(p,bars)=>{
      patch(smoked,face,p,.009,.016)
      line(black,face,close(p),.01,.003)
      for(const guide of bars){
        line(red,face,guide,.014,.012)
        line(led,face,guide,.022,.006)
      }
      patch(glass,face,p,.03,0)
    }
    // The wide clear band carries the reverse light within the lid.
    c.onDoor('hatch',()=>{
      lamp(lid,[[[.391,.928],[.457,.94],[.575,.944],[.729,.949]],
        [[.356,.886],[.42,.888],[.707,.889]]])
      patch(black,face,[[.33,.909],[.443,.918],[.726,.931],
        [.719,.904],[.449,.902],[.349,.901]],.011,.006)
      reverseLens(c,face,[.44,.91],[.697,.917],.013,.007)
    })
    lamp(quarter,[[[.754,.949],[.896,.954],[.949,.962],[1,.965]],
      [[.73,.889],[.884,.889],[.952,.892],[1,.895]]])
    line(gun,face,[[.746,.918],[.91,.923],[1,.928]],.013,.008)
    line(rubber,face,[[.749,.976],[.714,.867]],.025,.003)

    // The return tapers to a point on the wing above the bumper seam.
    const wing=[[rx,.993],[2.297,.997],[2.267,.991],[2.226,.963],
      [2.121,.872],[2.24,.868],[rx,.871]]
    patch(smoked,side,wing,.009,.016)
    line(black,side,close(wing),.011,.003)
    line(gun,side,[[rx,.928],[2.258,.936],[2.199,.925]],.013,.007)
    for(const guide of [[[rx,.965],[2.282,.968],[2.254,.962],[2.216,.941]],
      [[rx,.895],[2.243,.895],[2.17,.89]]]){
      line(red,side,guide,.014,.012)
      line(led,side,guide,.022,.006)
    }
    patch(glass,side,wing,.03,0)
    skin(smoked,seq(12,t=>{
      const y=mix(.871,.993,t)
      return [side(rx-.011,y,.009),face(1,y,.009),face(.995,y,.009)]
    }))
  }

  begin('Trunk lip and rear bumper',[1.178,.624,0])
  c.onDoor('hatch',()=>{
    skin(black,[[.116,.001],[.071,.007],[.014,.018],[0,.015],
      [0,.003],[.116,.001]].map(([a,h])=>seq(54,t=>{
      const q=t*2-1
      const [x,y,z]=deckAt(a+.021*q**4,.757*q)
      return [x,y+h*(1-.82*q**6),z]
    })))
    for(const s of sides){
      const face=(u,y,d)=>rear(s*u,y,d)
      line(trim,face,[[.749,.976],[.761,1.019],[.765,1.067]],.005,.0025)
      line(trim,face,[[.714,.867],[.689,.809],[.655,.758],[.593,.694],
        [.551,.662],[.516,.649],[.47,.646],[0,.646]],.006,.0026)
      // Slender undercut between the lamps and the recessed US bracket.
      skin(paint,[[.923,.003],[.908,.013],[.901,.011],[.895,0]].map(([y,d])=>
        seq(16,t=>face(.312*t,y,d))))
      line(black,face,[[0,.898],[.229,.898],[.311,.902]],.009,.003)
      skin(paint,[[.896,.26],[.851,.298],[.831,.332],[.825,.409]].map(([y,u])=>
        [face(u-.018,y,.002),face(u,y,.006),face(u+.03,y,-.001)]))
    }
    const plate=[[-.19,.875],[.19,.875],[.19,.71],[.178,.701],[-.178,.701],[-.19,.71]]
    patch(trim,rear,plate,.01,.014)
    line(gun,rear,close(plate),.013,.0024)
    patch(black,rear,[[-.17,.864],[.17,.864],[.17,.712],[-.17,.712]],.015,.007)
    patch(rubber,rear,[[-.022,.901],[.022,.901],[.017,.878],[-.017,.878]],.019,.01)
    oval(gun,(u,y)=>rear(u,y,.02),0,.89,.008,.006,.002)
    for(const s of sides)for(const y of [.725,.852]){
      oval(satin,(u,h)=>rear(u,h,.017),s*.102,y,.0035,.0032,.001)
    }
  })

  // The body-coloured splitter between the two exhaust modules stands
  // proud of the rollover. It narrows into a short horizontal reflector.
  skin(paint,[[.594,.238,-.003],[.555,.22,.008],[.53,.205,.026],
    [.483,.185,.021],[.363,.133,.016],[.318,.113,.02],
    [.301,.104,.014],[.292,.104,-.008]].map(([y,w,d])=>seq(18,t=>{
    const q=t*2-1
    return rear(q*w,y,d-.009*q*q)
  })))
  line(trim,rear,[[-.084,.329],[.084,.329]],.023,.006)
  line(satin,rear,[[-.077,.329],[.077,.329]],.027,.0027)
  for(const s of sides){
    const face=(u,y,d)=>rear(s*u,y,d)
    const side=(x,y,d)=>flank(s,x,y,d)
    // Gloss upper ledge bends down at each end. Bridge the socket cut
    // in the cover and carry its dark fascia around the two 100 mm tips.
    const apron=[
      [.556,.25,.698,.002],[.551,.23,.713,.014],[.537,.222,.728,.022],
      [.517,.212,.74,.021],[.508,.207,.748,.017],[.483,.195,.769,.011],
      [.456,.183,.801,.013],[.431,.17,.827,.015],[.415,.163,.84,.014]
    ]
    const ledge=([y,a,b,d],t)=>{
      const u=mix(a,b,t)
      const p=face(u,Math.max(.461,y),d)
      p[1]=y
      p[0]-=Math.max(.461-y,0)*.185
      return p
    }
    skin(black,apron.map(row=>seq(32,t=>ledge(row,t))))
    strip(trim,apron.map(row=>ledge(row,1)),.003)
    line(trim,face,[[.214,.514],[.224,.52],[.708,.52],[.743,.515]],.021,.003)
    oval(gun,(u,h)=>face(u,h,.016),.373,.476,.014,.013,.002)
    const holes=[.486,.596].map(z=>seq(32,t=>[z+.053*Math.cos(2*Math.PI*t),
      .344+.053*Math.sin(2*Math.PI*t)]).slice(0,-1))
    panel(rubber,[[.39,.439],[.658,.439],[.697,.408],[.697,.268],[.39,.268]],
      (z,y,d)=>[2.589-d,y,s*z],.087,holes)
    skin(trim,[[2.483,.408],[2.588,.408],[2.623,.423],[2.628,.439]]
      .map(([x,y])=>seq(15,t=>[x-.031*t*t,y,s*mix(.392,.69,t)])))
    // Turn the bottom of the socket under the pipe pair. Carry each
    // corner up the side wall to meet its strake without exposing paint.
    skin(black,[[2.568,.258],[2.596,.268],[2.609,.287],[2.569,.289]]
      .map(([x,y])=>seq(17,t=>[x-.017*t*t,y,s*mix(.377,.713,t)])))
    skin(black,[[.282,.388],[.316,.396],[.368,.403],[.411,.407]]
      .map(([y,z])=>[[2.612,y,s*(z-.012)],[2.625,y,s*z],
        [2.619,y,s*(z+.016)],[2.571,y,s*(z+.024)]]))
    // Faceted black channels at either side of the central divider.
    skin(black,[[.451,.186,.448,.017],[.409,.166,.442,.021],
      [.379,.15,.442,.018],[.351,.138,.44,.012],[.311,.117,.437,.014],
      [.28,.109,.431,.008],[.263,.106,.43,-.003]].map(([y,a,b,d])=>seq(16,t=>{
      const u=mix(a,b,t)
      return face(u,y,d+.009*(1-t)**4+.007*t**4)
    })))
    skin(trim,[[.416,.429,.443],[.405,.389,.404],[.379,.339,.361],
      [.373,.328,.338]].map(([y,a,b])=>[face(.177,y,.022),face(a,y,.022),face(b,y,.016)]))
    for(const [z,offset,tilt] of [[.398,0,.18],[.69,.032,-.11]]){
      const edge=(x,y,d)=>[x-offset,y,s*(z+tilt*(y-.36)+d)]
      const blade=[[2.309,.228],[2.581,.273],[2.617,.292],[2.637,.421],
        [2.594,.444],[2.497,.428]]
      panel(black,blade,edge,.012)
      strip(gun,blade.slice(1,4).map(([x,y])=>edge(x,y,.006)),.0027)
    }
    strip(trim,[[.119,.286],[.153,.376],[.19,.456],[.213,.508]]
      .map(([u,y])=>face(u,y,.025)),.0037)
    skin(black,[[.451,.801,.85],[.413,.736,.876],[.376,.73,.896],
      [.342,.731,.908],[.305,.732,.861],[.281,.734,.806],
      [.267,.735,.763]].map(([y,a,b])=>seq(10,t=>face(mix(a,b,t),y,.017))))
    // The painted bumper turns into a steep plane at each reflector.
    skin(paint,[[.806,.771,.904,0],[.764,.783,.967,.008],
      [.713,.802,.973,.016],[.616,.829,.963,.013],[.532,.853,.959,.013],
      [.441,.872,.95,.011],[.404,.885,.934,0]].map(([y,a,b,d])=>seq(12,t=>{
      const u=mix(a,b,t)
      return face(u,y-.03*t,d*(1-Math.abs(2*t-1)**3)-.002)
    })))
    for(const [mat,w,d,h] of [[black,.023,.017,.128],[red,.014,.022,.11]]){
      skin(mat,seq(22,t=>{
        const u=.905+.018*t,y=.592+(t*2-1)*h
        return [[-w,-.012],[-w,0],[0,.002],[w,0],[w,-.012]]
          .map(([a,r])=>face(u+a,y+.46*a,d+r))
      }))
    }
    line(trim,side,[[rx,.868],[2.245,.865],[2.121,.87],[2.066,.822],
      [1.99,.755],[1.896,.695],[1.811,.667]],.004,.0021)
  }
}
