import {curve,material,mix,seq} from '../cars/bodyKit.js'
import {fordOval} from './fordOval.js'

// 2024 Explorer Base K7B. Positive chart distances run from the centre
// outward and continue along the fender after .98. Dimensions of the
// mouldings are estimates from docs/references/09-explorer.md.
const sides=[-1,1]
const close=p=>[...p,p[0]]
const edge=p=>close([...p.map(([z,y])=>[z,y]),...p.slice().reverse().map(([z,,y])=>[z,y])])
const shrink=(p,x,y,w,h)=>p.map(([z,v])=>[mix(x,z,w),mix(y,v,h)])

// The slots, the rubbing edges and the lamp returns all follow the actual
// bumper curvature. Match the sections before joining their edges.
function tools(skin,at){
  function sweep(m,...sections){
    const rows=sections.map(()=>[])
    for(let j=1;j<sections[0][1].length;j++){
      const n=Math.max(1,...sections.map(([,p])=>{
        const [x,y]=p[j-1],[z,v]=p[j]
        return Math.ceil(Math.hypot(x-z,y-v)/(Math.max(x,z)>.764?.009:.021))
      }))
      sections.forEach(([d,p],i)=>{
        const [x,y]=p[j-1],[z,v]=p[j]
        for(let k=j===1?0:1;k<=n;k++)rows[i].push(at(mix(x,z,k/n),mix(y,v,k/n),d))
      })
    }
    skin(m,rows)
  }
  function fill(m,p,d,n=5){
    sweep(m,...seq(n,t=>[d,p.map(([z,y,h])=>[z,mix(y,h,t)])]))
  }
  return {sweep,fill}
}

export function explorerFront(c){
  const {skin,begin,fx,nose,side,black,liner,seal,trim,paint}=c
  const grille=material('Black moulded grille',0x3c4045,.23,.337)
  const lip=material('Charcoal valance',0x383b41,.21,.57)
  const metal=material('Lamp reflector',0xb6c0c9,.69,.175)
  const vane=material('Air shutter',0x171b20,.2,.41)
  const lamp=material('Sealed lamp cover',0xb6c9d7,.12,.08,0,.139)
  const amber=material('Amber outer marker',0xff8d1f,.18,.235,0x401207)
  const diffuser=material('Reflective brow',0xd9dfe4,.29,.251)
  const led=material('LED low beam',0xe5ebfa,.18,.126,0x748dad)
  const optic=material('Reflector facets',0x697886,.56,.225)
  const face=(z,y,d=0)=>{
    const a=Math.abs(z)
    if(a>.98)return side(Math.sign(z),fx+a-.98,y,d)
    // Correct the centre stations for the taper up to the hood.
    const scale=mix(1,.4/nose(.4,y,0)[2],curve(.874,.61,a))
    return nose(z*scale,y,d)
  }
  begin('Front bumper cover',[-1.07,.12,0])
  const grid=[-.98,-.976,-.971,-.964,-.956,-.947,-.936,-.924,-.911,-.896,-.88,-.862,-.843,
    ...seq(82,t=>mix(-.823,.823,t)),.843,.862,.88,.896,.911,.924,.936,.947,.956,.964,.971,.976,.98]
  const seam=z=>.338+.042*curve(.597,.98,Math.abs(z))
  const across=(t,d)=>grid.map(z=>nose(z,mix(seam(z),.419,t),d*curve(.98,.88,Math.abs(z))))
  const floor=grid.map(z=>nose(z,.236))
  skin(liner,[floor,floor.map(([x,y,z])=>[mix(x,fx,.855),y,z])])
  skin(trim,seq(12,t=>grid.map(z=>nose(z,mix(.236,seam(z),t)))))
  skin(trim,[across(0,0),across(.062,.008)])
  // Continuous painted shelf above the black chin. The top of the licence
  // recess on the unplated cover is the forward datum at Y=.540.
  const beam=[[.419,0],[.448,.004],[.478,.007],[.492,.01],[.515,.016],
    [.54,.018],[.56,.015],[.58,.007],[.591,0]]
  skin(paint,[across(.062,.008),across(.18,.011),across(.54,.007),
    ...beam.map(([h,d])=>grid.map(z=>nose(z,h,d*curve(.54,.418,Math.abs(z))))),
    ...seq(36,t=>grid.map(z=>nose(z,mix(.591,1.075,t)))).slice(1)])
  skin(seal,[1.069,1.075].map(y=>grid.map(z=>nose(z,y,.002))))

  for(const s of sides){
    const at=(z,y,d)=>face(s*z,y,d)
    const {fill,sweep}=tools(skin,at)
    // Black curtain surround and deep ribbed blanks on the no-fog cover.
    const pocket=[[.496,.59,.636],[.505,.566,.661],[.535,.539,.671],
      [.615,.464,.682],[.639,.451,.686],[.672,.448,.69],[.818,.46,.713],
      [.856,.465,.716],[.882,.471,.704],[.894,.481,.679],[.9,.492,.638]]
    const border=edge(pocket)
    const outer=shrink(border,.688,.592,1.116,1.169)
    const inner=shrink(border,.688,.592,.943,.91)
    sweep(paint,[.001,outer],[.025,border],[.027,inner])
    sweep(seal,[.027,inner],[.006,inner])
    fill(liner,pocket.map(([z,a,b])=>[mix(.688,z,.943),mix(.592,a,.91),mix(.592,b,.91)]),.008,18)
    // Inboard wall of the thin vertical passage at the outboard corner.
    sweep(grille,[.008,[[.821,.485],[.836,.528],[.839,.649],[.824,.691]]],
      [.023,[[.812,.487],[.824,.53],[.825,.647],[.811,.694]]],
      [.018,[[.782,.493],[.807,.557],[.807,.646],[.783,.69]]])
    const block=[[.521,.586,.625],[.535,.575,.635],[.776,.598,.665],
      [.802,.606,.664],[.81,.622,.654]]
    sweep(grille,[.008,edge(block)],[.021,edge(block)])
    fill(trim,block,.021,6)
    for(let i=0;i<4;i++){
      const y=.584+.013*i
      sweep(grille,[.022,[[.536,y],[.772,y+.024],[.795,y+.029]]],
        [.026,[[.536,y+.004],[.772,y+.028],[.795,y+.033]]],
        [.022,[[.536,y+.008],[.772,y+.032],[.795,y+.037]]])
    }
    for(let i=0;i<3;i++){
      const y=.511+.021*i,z=.651-i*.024
      sweep(trim,[.008,[[z,y],[.799,y+.014]]],[.018,[[z,y+.007],[.799,y+.021]]],
        [.01,[[z,y+.014],[.799,y+.028]]])
    }
    // Four short ribs in the centre of the moulded undertray.
    for(const z of [.145,.37]){
      sweep(lip,[0,[[z-.068,.244],[z+.068,.244]]],
        [.014,[[z-.061,.248],[z+.061,.248]]],[.017,[[z-.052,.283],[z+.052,.283]]],
        [0,[[z-.05,.287],[z+.05,.287]]])
    }
    sweep(lip,[0,[[.56,.279],[.656,.279],[.821,.294],[.969,.348]]],
      [.011,[[.586,.271],[.667,.271],[.824,.29],[.969,.344]]],
      [.013,[[.607,.248],[.674,.251],[.849,.259],[.965,.311]]],
      [0,[[.613,.24],[.686,.244],[.843,.252],[.962,.301]]])
  }

  begin('Upper grille and lower cooling intake',[-1.49,.22,0])
  // The grille widens below the reflectors, turns under their inner edge
  // and folds back into a narrow horizontal opening above the bumper beam.
  const frame=[[0,1.025],[.451,1.026],[.462,1.02],[.553,.894],[.57,.883],
    [.632,.885],[.675,.886],[.65,.862],[.525,.745],[.498,.726],
    [.456,.712],[.403,.705],[0,.705]]
  const throat=[[0,1.011],[.446,1.011],[.452,1.008],[.541,.887],[.565,.869],
    [.61,.869],[.635,.869],[.623,.858],[.513,.758],[.49,.741],
    [.452,.728],[.398,.723],[0,.723]]
  const width=h=>{
    for(let i=1;i<throat.length;i++){
      const [x,a]=throat[i-1],[z,b]=throat[i]
      if(a>b&&h>=b&&h<=a)return mix(x,z,(a-h)/(a-b))
    }
    return 0
  }
  const heights=[...new Set(throat.map(([,h])=>h))].sort((a,b)=>a-b)
  const rows=heights.flatMap((h,i)=>i?seq(6,t=>mix(heights[i-1],h,t)).slice(1):[h])
  skin(liner,rows.map(h=>seq(58,t=>face((2*t-1)*width(h),h,.003))))
  for(const s of sides){
    const at=(z,y,d)=>face(s*z,y,d)
    const {sweep,fill}=tools(skin,at)
    sweep(grille,[0,frame],[.015,frame],[.017,throat],[.003,throat])
    // Three subtly bowed, solid black dividers beneath the paired rows.
    for(const y of [.939,.859,.779]){
      const end=width(y)
      const ledge=(h,d)=>[d,[[0,y+h],[end*.61,y+h+.001],[width(y+h+.005),y+h+.005]]]
      sweep(grille,ledge(-.009,.003),ledge(-.008,.013),ledge(-.005,.015),
        ledge(.005,.015),ledge(.008,.012),ledge(.009,.003))
    }
    for(const z of [.064,.19,.315,.423]){
      sweep(vane,[.004,[[z-.007,.723],[z-.007,.772]]],
        [.01,[[z,.723],[z,.772]]],[.004,[[z+.006,.723],[z+.006,.772]]])
    }
    // Intermediate cooling slot, supported by narrow upright ribs.
    const slot=[[0,.59],[.344,.59],[.383,.593],[.411,.604],[.417,.648],[0,.648]]
    const inner=[[0,.6],[.341,.6],[.376,.603],[.399,.609],[.404,.64],[0,.64]]
    sweep(paint,[0,slot],[.016,slot],[.013,inner])
    sweep(black,[.013,inner],[.004,inner])
    fill(liner,[[0,.6,.64],[.342,.6,.64],[.376,.603,.64],[.401,.609,.64]],.005)
    for(const z of [.069,.197,.324]){
      sweep(vane,[.006,[[z-.006,.6],[z-.006,.64]]],
        [.013,[[z,.6],[z,.64]]],[.006,[[z+.006,.6],[z+.006,.64]]])
    }

    // Broad trapezoid, filled at its outer ends and open at the cooler.
    const apron=[[0,.288],[.521,.288],[.573,.296],[.602,.328],
      [.503,.442],[.47,.47],[.433,.478],[0,.478]]
    const inset=[[0,.303],[.516,.303],[.561,.31],[.576,.329],
      [.489,.429],[.457,.45],[.427,.456],[0,.456]]
    sweep(trim,[.001,apron],[.013,apron],[.017,inset],[.007,inset])
    fill(trim,[[0,.303,.456],[.428,.303,.456],[.456,.303,.45],[.489,.303,.429],
      [.516,.303,.399],[.562,.31,.347],[.578,.328,.329]],.008,11)
    fill(liner,[[0,.309,.418],[.343,.309,.418]],.01,8)
    for(const z of [.108,.228,.332]){
      sweep(vane,[.011,[[z-.006,.308],[z-.006,.42]]],
        [.015,[[z-.004,.308],[z-.004,.42]]],[.015,[[z+.004,.308],[z+.004,.42]]])
    }
    for(const [y,w] of [[.338,.55],[.376,.514],[.415,.482]]){
      const rib=(dy,d)=>[d,[[0,y+dy],[.345,y+dy],[w,y+dy+.002]]]
      sweep(grille,rib(-.006,.01),rib(-.004,.016),rib(.004,.016),rib(.006,.01))
    }
    sweep(lip,[0,[[0,.28],[.509,.28],[.597,.298]]],
      [.011,[[0,.288],[.516,.288],[.599,.311]]],
      [.009,[[0,.296],[.52,.296],[.591,.318]]])
  }

  // Each two-row moulding has stretched hexagonal mouths with small
  // bevels. Preserve the offset between rows when clipping at each end.
  const hex=close([[-1,0],[-.735,1],[.735,1],[1,0],[.735,-1],[-.735,-1]])
  for(const h of [.82,.90,.98]){
    for(const row of sides){
      const y=h+row*.014
      for(let i=-8;i<=8;i++){
        const x=(i+(row>0?.5:0))*.093
        if(Math.abs(x)>width(y)+.033||Math.abs(y-.886)<.037&&Math.abs(x)<.087)continue
        const ring=(r,d)=>hex.map(([u,v])=>{
          const height=y+v*.014*r
          const span=width(height)
          return face(Math.max(-span,Math.min(span,x+u*.046*r)),height,d)
        })
        skin(grille,[ring(1,.01),ring(.87,.013),ring(.77,.01),ring(.77,.004)])
      }
    }
  }
  fordOval(c,(z,y,d)=>face(z,.886+y,.007+d),.24)

  // Base lamps use rectangular LED reflector chambers and a passive
  // upper diffuser. The amber marker tapers into the rear edge of the lens.
  for(const s of sides){
    begin((s>0?'Left':'Right')+' headlamp',[-1.45,.52,.675*s])
    const at=(z,y,d=0)=>face(s*z,y,d*(1-.69*curve(.77,.995,z)))
    const {fill,sweep}=tools(skin,at)
    const housing=[[.462,1.019,1.025],[.476,.999,1.025],[.551,.892,1.026],
      [.565,.882,1.026],[.58,.879,1.026],[.625,.881,1.027],[.77,.897,1.031],
      [.834,.911,1.035],[.895,.919,1.042],[.95,.926,1.045],[.98,.927,1.045],
      [1.099,.938,1.046],[1.174,.945,1.047],[1.249,.96,1.049],
      [1.309,.987,1.05],[1.348,1.022,1.05],[1.361,1.041,1.047]]
    const outline=edge(housing)
    const bevel=edge(housing.map(([z,a,b])=>[mix(.866,z,.982),mix(a,b,.062),mix(a,b,.938)]))
    fill(black,housing,.006,11)
    sweep(seal,[0,outline],[.024,outline],[.027,bevel],[.008,bevel])
    const shelf=housing.slice(1,-1).map(([z,y])=>[z,y+.008])
    sweep(metal,[.011,shelf],[.022,shelf],[.013,shelf.map(([z,y])=>[z,y+.004])])

    for(const [z,h,w,r] of [[.624,.946,.065,.041],[.788,.952,.069,.039]]){
      const rim=(a,b,d)=>close([[-.86,-1],[.69,-1],[.96,-.64],[1,.48],
        [.69,1],[-.74,1],[-1,.46],[-1,-.57]]).map(([u,v])=>
          at(z+a*(u*w-v*.012),h+v*b*r,d))
      skin(metal,[rim(1,1,.007),rim(.97,.924,.016),rim(.935,.86,.012)])
      skin(optic,[rim(.935,.86,.012),rim(.62,.396,.008),rim(.24,.151,.01),rim(.002,.002,.01)])
      // Each chamber has an upper bank of vertical reflector facets,
      // a narrow horizontal shield and a darker return underneath.
      for(let i=-3;i<=3;i++){
        const x=z+.22*w*i
        sweep(i%2?metal:optic,[.011,[[x-.006,h+.004],[x-.008,h+.032]]],
          [.017,[[x,h+.004],[x-.002,h+.032]]],[.012,[[x+.005,h+.004],[x+.003,h+.032]]])
      }
      const rail=dy=>[[z-w*.85,h+dy],[z+.8*w,h+dy+.002]]
      sweep(metal,[.008,rail(-.013)],[.02,rail(-.006)],[.023,rail(.003)],[.012,rail(.008)])
      if(z>.7)sweep(led,[.022,rail(-.003)],[.024,rail(.003)])
    }
    fill(optic,[[.865,.929,.995],[.943,.938,1.003],[1.064,.945,1.008],
      [1.148,.957,1.013],[1.182,.965,1.013]],.01,6)
    for(let i=0;i<11;i++){
      const z=.875+i*.025,y=.934+.095*(z-.875)
      sweep(i%3?grille:metal,[.011,[[z,y],[z+.018,y+.056]]],
        [.017,[[z+.009,y],[z+.025,y+.056]]],[.012,[[z+.013,y],[z+.03,y+.055]]])
    }
    fill(amber,[[1.142,.952,1.012],[1.197,.957,1.016],[1.248,.968,1.018],
      [1.304,.993,1.02],[1.334,1.02,1.021]],.018)
    for(let i=0;i<3;i++){
      const y=.978+i*.013
      sweep(amber,[.019,[[1.16,y],[1.22,y+.003],[1.263,y+.008]]],
        [.024,[[1.16,y+.003],[1.22,y+.006],[1.263,y+.011]]])
    }
    const brow=housing.slice(1,-1).map(([z,,y])=>[z,y-.01])
    const lower=brow.map(([z,y])=>[z,y-.023*curve(.476,.529,z)*curve(1.348,1.309,z)])
    sweep(diffuser,[.013,brow],[.024,brow],[.024,lower],[.01,lower])
    fill(lamp,housing,.031,12)
  }
}
