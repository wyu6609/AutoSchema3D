import {material,mix,seq} from './bodyKit.js'

// RS 5 Sportback, Audi's 12/19 four-view at 1191 x 1684. Coordinates below
// are lateral offsets from page x=304 and page y measured from the top.
// Recess depths, moulded returns and internal optics are photo estimates.
const scale=1.866/382
const close=p=>[...p,p[0]]
const pair=p=>[...p.slice().reverse().map(([x,y])=>[-x,y]),...p]
const hex=[[-1,0],[-.65,-1],[.65,-1],[1,0],[.65,1],[-.65,1]]

// Trim each cell against the clockwise aperture in drawing coordinates.
// This leaves partial cells at the sloping edges instead of a ragged border.
function clip(cell,border){
  for(let i=0;i<border.length&&cell.length;i++){
    const [a,b]=border[i], [u,v]=border[(i+1)%border.length]
    const side=([x,y])=>(x-a)*(b-v)+(y-b)*(u-a)
    const next=[]
    let p=cell.at(-1), d=side(p)
    for(const q of cell){
      const e=side(q)
      if(d*e<0)next.push([mix(p[0],q[0],d/(d-e)),mix(p[1],q[1],d/(d-e))])
      if(e>=0)next.push(q)
      p=q
      d=e
    }
    cell=next
  }
  return cell
}

export function rs5Front(c){
  const {begin,nose,flank,fx,belt,skin,strip,patch,oval,paint,trim,gun,black,
    rubber,satin,alloy,accent,amber,lens,daylight}=c
  const grille=material('Gloss graphite honeycomb',0x454c55,.38,.25)
  const cover=material('RS 5 headlight cover',0xa9bed2,.11,.095,0,.135)
  daylight.toneMapped=false

  // At a fixed lateral station the rising hood edge changes the height
  // scale. Invert the actual bumper profile rather than a flat rectangle.
  const stations=new Map()
  function at(x,y,d=0){
    const u=x/176, h=(574-y)*scale
    const key=Math.abs(x)+','+y
    let v=stations.get(key)
    if(v===undefined){
      let lo=0,hi=1
      for(let j=0;j<13;j++){
        const mid=(lo+hi)/2
        if(nose(u,mid)[1]<h)lo=mid
        else hi=mid
      }
      v=(lo+hi)/2
      stations.set(key,v)
    }
    return nose(u,v,d)
  }

  function surface(f){
    // Align subdivisions through all folds so the corners turn together.
    function fold(mat,...profiles){
      const n=profiles[0][1].slice(1).map((_,i)=>Math.max(...profiles.map(([,p])=>{
        const [x,y]=p[i],[a,b]=p[i+1]
        const step=Math.max(Math.abs(x),Math.abs(a))>136?2.5:6
        return Math.max(1,Math.ceil(Math.abs(x-a)/step),Math.ceil(Math.abs(y-b)/5))
      })))
      skin(mat,profiles.map(([d,p])=>{
        const row=[f(...p[0],d)]
        n.forEach((steps,i)=>{
          const [x,y]=p[i],[a,b]=p[i+1]
          for(let k=1;k<=steps;k++)row.push(f(mix(x,a,k/steps),mix(y,b,k/steps),d))
        })
        return row
      }))
    }
    // Scan a convex aperture into a single continuous backing surface.
    function fill(mat,path,d){
      const ys=[...new Set(path.map(p=>p[1]))].sort((a,b)=>a-b)
      const xs=path.map(p=>p[0])
      const width=Math.max(...xs)-Math.min(...xs)
      const count=Math.ceil(width/(Math.max(...xs)>135?2.5:5))
      const rows=[]
      for(let i=1;i<ys.length;i++){
        const a=ys[i-1],b=ys[i],steps=Math.ceil((b-a)/4)
        for(let k=i===1?0:1;k<=steps;k++){
          const y=mix(a,b,k/steps),crossings=[]
          path.forEach(([x,h],j)=>{
            const [u,v]=path[(j+1)%path.length]
            if(h!==v&&y>=Math.min(h,v)&&y<=Math.max(h,v))crossings.push(mix(x,u,(y-h)/(v-h)))
          })
          const l=Math.min(...crossings),r=Math.max(...crossings)
          rows.push(seq(count,t=>f(mix(l,r,t),y,d)))
        }
      }
      skin(mat,rows)
    }
    function detail(mat,path,d,thickness=.003){
      patch(mat,(u,v,z)=>f(u*80,v*40,z),path.map(([x,y])=>[x/80,y/40]),d,thickness)
    }
    function honeycomb(border,x0,x1,y0,y1,d){
      // Aligned hexagons leave the B9.5's small diamond apertures between rows.
      for(let x=x0;x<=x1;x+=18)for(let y=y0;y<=y1;y+=6.35){
        const cell=clip(hex.map(([u,v])=>[x+9*u,y+3.175*v]),border)
        if(cell.length<3)continue
        const cx=cell.reduce((a,p)=>a+p[0],0)/cell.length
        const cy=cell.reduce((a,p)=>a+p[1],0)/cell.length
        const ring=(u,v,z)=>close(cell).map(([a,b])=>f(mix(cx,a,u),mix(cy,b,v),z))
        skin(grille,[ring(1,1,d-.001),ring(.895,.79,d),ring(.895,.79,d-.006)])
      }
    }
    return {fold,fill,detail,honeycomb}
  }

  begin('Singleframe grille, rings and RS plaque',[-.803,.19,0])
  const {fold,fill,detail,honeycomb}=surface(at)
  const frame=pair([[72,441.5],[77,443],[101,458],[103,461],[100,470],
    [82,505],[78,511],[72,514]])
  const opening=pair([[70,444],[75,445],[98,459],[100,461.5],[97,469],
    [79,503],[75,507],[69,509.5]])
  fill(rubber,opening,.005)
  fold(paint,[.001,close(frame)],[.019,close(frame)],[.024,close(opening)])
  fold(black,[.025,close(opening)],[.004,close(opening)])
  for(let y=447;y<508;y+=3){
    const w=y<480?73:68
    fold(trim,[.008,[[-w,y],[w,y]]],[.007,[[-w,y+.7],[w,y+.7]]])
  }
  fill(trim,pair([[94,467],[84,489]]),.009)
  honeycomb(opening,-108,108,447,511,.019)
  for(const x of [-72,72]){
    oval(trim,(u,v)=>at(u,v,.022),x,498,2.2,2.2,.0024)
    oval(gun,(u,v)=>at(u,v,.023),x,498,1.5,1.5,.0014)
  }
  // Three shallow slots immediately below the bonnet seam.
  for(const x of [-49,0,49])
    detail(black,[[x-24,439],[x+24,439],[x+22,441],[x-22,441]],.013,.012)
  for(const i of [-1.5,-.5,.5,1.5]){
    oval(black,(x,y)=>at(x,y,.023),i*10.8,453,7.2,7.2,.006)
    oval(alloy,(x,y)=>at(x,y,.029),i*10.8,453,7.2,7.2,.0038)
  }
  detail(black,[[-70,453],[-49,453],[-50,459],[-71,459]],.023,.006)
  detail(accent,[[-70,454],[-65,454],[-66,458.5],[-71,458.5]],.026)
  for(const glyph of [
    [[-66,458],[-65,454],[-61,454],[-61.5,456],[-65,456],[-62,458]],
    [[-55,454],[-59,454],[-59.5,456],[-56,456],[-56.5,458],[-60,458]],
    [[-50,454],[-53.5,454],[-54,456],[-50.5,456],[-51,458],[-55,458]]
  ])strip(alloy,glyph.map(([x,y])=>at(x,y,.028)),.0018,5)

  begin('Front lip and lower splitter',[-.614,-.125,0])
  const inlet=pair([[76,520],[85,521],[111,528]])
  fill(rubber,inlet,.006)
  for(let x=-75;x<=75;x+=15)
    fold(trim,[.006,[[x,520],[x,528]]],[.016,[[x+.8,520],[x+.8,528]]])
  const shelf=pair([[70,515],[85,515],[103,517],[139,526]])
  const edge=pair([[70,519],[85,520],[103,525],[139,532]])
  fold(paint,[.001,shelf],[.016,shelf],[.022,edge],[.004,edge])
  const lip=pair([[70,528],[105,528],[127,531],[153,534]])
  const lower=pair([[70,532],[105,532],[127,534],[153,536]])
  fold(black,[.002,lip],[.034,lip],[.035,lower],[.011,lower])
  fold(grille,[.011,lower],[.028,pair([[70,535],[105,535],[127,536],[153,538]])],
    [.003,pair([[70,538],[105,538],[127,539],[153,540]])])

  for(const s of [-1,1]){
    const side=s>0?'Left ':'Right '
    const f=(x,y,d)=>at(s*x,y,d)
    const {fold,fill,detail,honeycomb}=surface(f)
    begin(side+'cheek duct and inlet blade',[-.67,-.085,s*.354])
    const cheek=[[96,515],[126,480],[132,477],[168,472],[173,473],[176,480],
      [176,519],[171,527],[162,531],[146,532]]
    const throat=[[102,513],[128,484],[134,481],[165,476],[170,478],[173,483],
      [174,516],[168,522],[161,525],[146,526]]
    fold(paint,[0,close(cheek)],[.023,close(cheek)],[.03,close(throat)])
    fold(black,[.03,close(throat)],[.002,close(throat)])
    // The vehicle-left duct is blanked behind the mesh. The right-hand
    // intake has the auxiliary cooler and the outer air curtain alongside.
    fill(s>0?trim:rubber,throat,.006)
    if(s<0)for(let y=491;y<=519;y+=3){
      const left=Math.max(122,135-(y-491)*.5)
      fold(trim,[.009,[[left,y],[161,y]]],[.008,[[left,y+.8],[161,y+.8]]])
    }
    honeycomb(throat,108,162,479,527,.017)
    fold(black,[.007,[[161,477],[163,499],[162,525]]],
      [.026,[[164,477],[166,499],[165,523]]],
      [.029,[[166,477],[168,499],[167,522]]],
      [.005,[[169,478],[171,499],[170,520]]])
    // A second, thin diagonal opening is separated by a painted rib.
    const slit=[[87,511],[102,486],[120,483],[97,509]]
    const slot=[[90,510],[104,488],[116,485],[96,507]]
    fold(paint,[0,close(slit)],[.019,close(slit)],[.021,close(slot)])
    fold(black,[.021,close(slot)],[.003,close(slot)])
    fill(black,slot,.005)
    // Nested circular housing and lens. The traced centre lies just
    // inboard of the vertical divider in each quarter of the bumper.
    const ring=(r,d)=>seq(24,t=>f(146+r*Math.cos(t*2*Math.PI),499+r*Math.sin(t*2*Math.PI),d))
    skin(black,[ring(13,.013),ring(12.4,.022),ring(11.3,.028),ring(10.5,.027)])
    skin(grille,[ring(10.5,.027),ring(10,.025),ring(9,.022)])
    skin(black,[ring(9,.022),ring(6,.024),ring(4,.027)])
    skin(lens,[ring(4,.027),ring(2,.029),ring(0,.03)])
    oval(trim,(x,y)=>f(x,y,.023),154,483.5,2,2,.002)
    const washer=[[135,460],[149,458],[148,466],[134,468]]
    fold(trim,[.001,close(washer)],[.004,close(washer)],
      [.003,close([[135.6,460.5],[148.4,458.8],[147.4,465.5],[134.6,467.2]])])

    begin(side+'segmented LED headlight',[-.539,.364,s*.588])
    const lamp=[[91,439],[111,429],[133,424],[166,419],[176,420],[176,448],[115,452],[111,451]]
    const bezel=[[95,439],[113,430],[134,425],[166,421],[176,422],[176,446],[116,450],[112,449]]
    fill(black,lamp,.009)
    fold(black,[0,close(lamp)],[.023,close(lamp)],[.025,close(bezel)])
    fold(gun,[.025,close(bezel)],[.008,close(bezel)])
    detail(trim,[[106,440],[155,431],[159,445],[118,448]],.012)
    const cup=(x,y,w,h,d)=>seq(16,t=>f(x+w*Math.cos(t*2*Math.PI),y+h*Math.sin(t*2*Math.PI),d))
    for(const [x,y,w] of [[124,441,7.1],[148,439,5.7]]){
      skin(gun,[cup(x,y,w,5,.012),cup(x,y,w*.86,4,.018),cup(x,y,w*.73,3.6,.017)])
      skin(lens,[cup(x,y,w*.73,3.6,.017),cup(x,y,w*.42,2,.02),cup(x,y,0,0,.021)])
    }
    strip(satin,[[112,447],[119,448],[132,445],[146,435],[157,433]].map(([x,y])=>f(x,y,.018)),.0018)
    // Four short slashes, the longer outer blade and a separate downstroke.
    for(let i=0;i<4;i++){
      const x=99+9.8*i,y=436.6-2.34*i
      detail(daylight,[[x,y],[x+6,y-1.45],[x+3.5,y+2.35],[x-2.5,y+3.8]],.022)
    }
    detail(daylight,[[138,427.6],[153,425],[166,422.5],[158,428.5],[135,431.6]],.022)
    detail(daylight,[[164,425],[162,443],[158,444],[159,430]],.022)
    detail(amber,[[167,425],[171,424],[170,443],[166,443]],.022)
    fill(cover,lamp,.026)
    // Wrap the outside corner into the fender. The black vertical strake
    // ends by the front wheel arch, with three short vanes facing forward.
    const wing=(x,y,d)=>flank(s,x,y,d)
    const high=f(176,420,0)[1], low=f(176,448,0)[1]
    const tip=fx+.213
    const wrap=[[fx,high],[tip,belt(tip)-.052],[tip-.093,low+.015],[fx,low]]
    const outboard=(x,y,d)=>wing(x,y/6,d)
    const edge=wrap.map(([x,y])=>[x,y*6])
    patch(black,outboard,edge,.014,.015)
    patch(cover,outboard,edge,.023,0)
    const strake=(t,w,d)=>wing(mix(tip-.093,tip,t)-w,mix(low+.015,belt(tip)-.052,t),d)
    skin(trim,[[.049,.016],[.043,.024],[.008,.024],[.002,.013]].map(
      ([w,d])=>seq(12,t=>strake(t,w,d))))
    for(const t of [.25,.5,.75])
      skin(gun,[[-.028,.024],[0,.031],[.014,.025]].map(
        ([h,d])=>[strake(t+h,.041,d),strake(t+h,.009,d)]))
  }
}