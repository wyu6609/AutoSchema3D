import {material,seq,mix} from './bodyKit.js'
import {optics} from './f90Optics.js'

// G80 Competition, before the headlight revision. Stations use the front
// elevation on p.24 of the BMW UK launch catalogue, rendered at 2048 x 1536.
// Offsets from x=365, road y=630.5. Depth and edge radii follow photos.
const scale=2.857/657
const sides=[-1,1]
const loop=p=>[...p,p[0]]
const kidney=[
  [469,24,53],[470,17,65],[473,12,70],[478,9,74],[486,6,78],
  [496,5,81],[505,4,83],[518,4,82],[530,4,80],[536,4,78],
  [545,4,73],[555,5,66],[565,7,59],[570,10,55],[573,16,51],[574,24,45]
]
const duct=[
  [535,80,140],[539,78,143],[548,73,149],[556,68,153],
  [560,65,154],[564,62,151],[569,59,144],[573,56,135],[576,54,122]
]
// Above x=198 continue in the side elevation, up to the pointed outer
// tip at X about -1.70. Housing, bezel and cover share this contour.
const lamp=[
  [454,212,231],[455,195,246],[456,178,252],[458,166,258],
  [462,146,264],[467,126,257],[473,104,246],[476,96,239],
  [480,93,229],[483,94,218],[486,99,207],[488,102,198],
  [489,104,179],[492,111,139],[493,118,126]
]

// The rows retain the actual inner and outer edges. Interpolate between
// them so the slats, louvres and recesses all finish on the same curve.
function bounds(rows,y){
  let i=1
  while(i<rows.length-1&&rows[i][0]<y)i++
  const [a,l,r]=rows[i-1],[b,u,v]=rows[i],t=(y-a)/(b-a)
  return [mix(l,u,t),mix(r,v,t)]
}

export function m3Front(c,badge){
  const {begin,skin,strip,patch,oval,paint,black,rubber,trim,gun,satin,
    lens,daylight,amber,nose,sill,belt,fx,flank}=c
  const projector=optics(c)
  const cover=material('Clear lamp lens',0xabc7e6,.1,.06,0,.113)
  const blade=material('Black chrome blades',0x282e35,.55,.19)
  daylight.toneMapped=false
  const rise=belt(fx)-sill
  function point(x,y,d=0){
    const u=x/198,h=(630.5-y)*scale
    let v=(h-sill)/rise
    for(let i=0;i<2;i++)v+=(h-nose(u,v)[1])/rise
    return nose(u,v,d)
  }
  function surface(s,followWing=false){
    const f=(x,y,d=0)=>{
      if(!followWing||x<=198)return point(x*s,y,d)
      const reach=x-198,depth=d*(1-.6*Math.min(1,reach/44))
      return flank(s,fx+reach*scale,(630.5-y)*scale,depth)
    }
    const patchAt=(u,v,d)=>f(u*84,v*42,d)
    const plate=(mat,p,d,thickness=.003)=>patch(mat,patchAt,p.map(([x,y])=>[x/84,y/42]),d,thickness)
    function loft(mat,...profiles){
      const n=profiles[0][1].slice(1).map((_,i)=>Math.max(...profiles.map(([,path])=>{
        const [x,y]=path[i],[u,v]=path[i+1]
        return Math.max(1,Math.ceil(Math.abs(x-u)/(Math.max(x,u)>150?2.5:6)),Math.ceil(Math.abs(y-v)/5))
      })))
      skin(mat,profiles.map(([d,path])=>{
        const row=[f(...path[0],d)]
        n.forEach((count,i)=>{
          const [x,y]=path[i],[a,b]=path[i+1]
          for(let k=1;k<=count;k++)row.push(f(mix(x,a,k/count),mix(y,b,k/count),d))
        })
        return row
      }))
    }
    function fill(mat,rows,d){
      const sections=[]
      rows.forEach(([y,l,r],i)=>{
        if(i){
          const prev=rows[i-1][0],n=Math.ceil((y-prev)/4)
          for(let k=1;k<n;k++){
            const h=mix(prev,y,k/n),[a,b]=bounds(rows,h)
            sections.push([d,[[a,h],[b,h]]])
          }
        }
        sections.push([d,[[l,y],[r,y]]])
      })
      loft(mat,...sections)
    }
    function rim(rows,cx,cy){
      const left=rows.map(([y,l])=>[l,y])
      const right=rows.map(([y,,r])=>[r,y]).reverse()
      return (w,h)=>loop([...left,...right].map(([x,y])=>[mix(cx,x,w),mix(cy,y,h)]))
    }
    return {f,plate,loft,fill,rim}
  }

  begin('Vertical twin kidney grille with horizontal ribs',[-1.134,.162,0])
  for(const s of sides){
    const {f,fill,loft,rim}=surface(s)
    const lip=rim(kidney,40,518)
    fill(rubber,kidney,.005)
    // Leave a painted spine between the two frameless kidneys.
    loft(paint,[0,lip(1.025,1.036)],[.023,lip(1,1)],[.026,lip(.965,.975)])
    loft(black,[.026,lip(.965,.975)],[.004,lip(.952,.965)])
    for(let y=476;y<=567;y+=3.2){
      const [a,b]=bounds(kidney,y)
      loft(trim,[.008,[[a+3,y],[b-3,y]]],[.007,[[a+3,y+.66],[b-3,y+.66]]])
    }
    fill(trim,[[514,6,81],[525,6,80],[533,6,77]],.012)
    // Seven individually cambered horizontal blades and the crash-bar cover.
    for(const y of [478,493,507,523,545,555,565]){
      const [a,b]=bounds(kidney,y),l=a+2,r=b-2
      const row=(h,d)=>seq(13,t=>f(mix(l,r,t),y+h-.6*t,d+.003*Math.sin(t*Math.PI)))
      skin(black,[row(-2.4,.011),row(-1.65,.024),row(.73,.026),row(2.1,.012)])
      skin(blade,[row(-1.65,.024),row(-1.2,.026),row(-.76,.026)])
    }
    oval(trim,(x,y)=>f(x,y,.017),70,530,3.15,3.15,.004)
    oval(gun,(x,y)=>f(x,y,.019),70,530,2.4,2.4,.0014)
  }
  oval(black,(x,y)=>point(x,y,.01),0,492,1.45,1.45,.0038)
  const right=surface(1)
  right.plate(gun,[[43,475],[66,475],[65,481],[41,481]],.029,.009)
  badge((x,y)=>point(54+x/scale,478-y/scale,.032),black)
  right.loft(satin,[.032,[[43,480.7],[64,480.7]]],[.032,[[43,481.2],[64,481.2]]])

  begin('Front air curtains and splitter',[-1.261,-.218,0])
  for(const s of sides){
    const {f,loft,rim,fill}=surface(s)
    const edge=rim(duct,107,555)
    fill(rubber,duct,.006)
    loft(paint,[0,edge(1.08,1.24)],[.02,edge(1.02,1.06)],[.024,edge(1,1)])
    loft(black,[.024,edge(1,1)],[.003,edge(.989,.99)])
    // The honeycomb is confined to the low, swept opening. Keep the
    // diagonal crease and the upright curtain farther out in body colour.
    const hex=loop([[-1,0],[-.5,-1],[.5,-1],[1,0],[.5,1],[-.5,1]])
    for(let i=0;i<10;i++)for(let j=0;j<6;j++){
      const x=58+10.5*i,y=538.6+j*6.7+(i%2)*3.35
      const [l,r]=bounds(duct,y)
      if(x<l+2||x>r-2||y>573)continue
      const ring=(q,d)=>hex.map(([u,v])=>{
        const h=y+3.35*v*q,[a,b]=bounds(duct,h)
        return f(Math.max(a,Math.min(b,x+7*u*q)),h,d)
      })
      skin(gun,[ring(1,.015),ring(.86,.016),ring(.86,.008)])
    }
    // The diagonal cut runs above the intake and tapers out under the lamp.
    const bevel=[[125,510],[141,534],[155,558],[153,565],[145,571],[132,577]]
    loft(paint,[.001,[[125,510],[158,526],[180,551],[182,559],[176,567],[162,577]]],
      [.021,bevel],[.024,[[125,510],[140,535],[154,558],[151,564],[144,569],[132,574]]],
      [.006,[[125,510],[137,535],[151,558],[149,563],[142,568],[130,573]]])
    const slot=[[513,194,195],[519,191,197],[531,190,198],[552,190,198],[572,189,198],[581,196,198]]
    const wall=rim(slot,194,548)
    fill(black,slot,.007)
    loft(paint,[.001,wall(1.38,1.17)],[.02,wall(1,1)])
    loft(black,[.02,wall(1,1)],[.004,wall(.98,.96)])
    for(const y of [534,550,566])
      loft(blade,[.012,[[191,y-1],[197,y-1]]],[.016,[[191,y+1],[197,y+1]]])
    // Twin painted lips join on the centreline, with a separate black
    // corner wing turning back into the longitudinal undertray.
    const top=[[0,581],[65,581],[119,581],[136,578],[146,573]]
    const front=[[0,587],[65,587],[119,587],[139,582],[148,578]]
    const bottom=[[0,593],[65,595],[119,595],[144,588],[159,584]]
    loft(paint,[.001,top],[.026,top],[.034,front],[.031,bottom])
    loft(black,[.031,bottom],[.006,bottom])
    loft(black,[.001,[[137,582],[171,575],[191,573],[198,571]]],
      [.025,[[139,584],[171,580],[191,579],[198,577]]],
      [.033,[[141,590],[171,591],[191,590],[198,588]]],
      [.001,[[141,591],[171,592],[191,591],[198,590]]])
    oval(trim,(x,y)=>f(x,y,.004),166,523,2.1,2.1,.0014)
    if(s<0)oval(trim,(x,y)=>f(x,y,.002),95,522,6.6,6.6,.0013)
  }

  for(const s of sides){
    begin((s>0?'Driver':'Passenger')+' twin LED headlamp',[-.875,.522,.751*s])
    const {f,loft,rim,fill,plate}=surface(s,true)
    const bezel=rim(lamp,144,475)
    fill(black,lamp,.009)
    loft(black,[0,bezel(1,1)],[.021,bezel(1,1)],[.024,bezel(.975,.895)])
    loft(gun,[.024,bezel(.975,.895)],[.008,bezel(.962,.846)])
    plate(trim,[[103,478],[180,460],[215,459],[197,482],[156,486],[116,490]],.012)
    for(const [x,y,w] of [[123,480,15],[159,474,18]]){
      loft(blade,[.012,[[x-w,y-2],[x-w*.7,y-5],[x+w*.65,y-9],[x+w,y-8]]],
        [.021,[[x-w,y],[x-w*.65,y-3],[x+w*.45,y-6],[x+w,y-5]]],
        [.017,[[x-w,y+1],[x-w*.65,y-2],[x+w*.45,y-5],[x+w,y-4]]])
    }
    projector(f,123,480,.019,.0125)
    projector(f,159,474,.024,.0125)
    // The standard US full-LED lamp has two angular, open-topped light guides.
    const inner=[[104,482],[110,485],[129,486],[134,483],[137,478]]
    const outer=[[141,481],[146,483],[167,481],[173,478],[178,469]]
    for(const path of [inner,outer]){
      const offset=(dx,dy)=>path.map(([x,y],i)=>[x+dx*(i-2)/2,y+dy])
      loft(satin,[.018,offset(1,2.8)],[.022,offset(1,1.9)],[.019,offset(-1,-1.5)])
      loft(daylight,[.021,offset(.9,2.3)],[.027,offset(1,1.8)],[.027,offset(-.6,-.85)],[.021,offset(-1,-1.1)])
    }
    loft(satin,[.017,[[109,474],[147,465],[179,459],[195,459],[224,458],[245,460]]],
      [.021,[[110,475],[147,466],[179,460],[195,460],[224,459],[245,461]]])
    loft(lens,[.012,[[189,462],[212,462],[240,461],[253,462]]],
      [.018,[[190,466],[212,467],[236,465],[251,463]]])
    for(let i=0;i<4;i++){
      const x=194+6*i
      loft(gun,[.012,[[x,470],[x+4,469]]],[.017,[[x-5,480],[x-2,480]]])
    }
    fill(cover,lamp,.029)
    const wing=(x,y,d)=>flank(s,x,y,d)
    // US amber reflector sits ahead of the wheel, below the lamp.
    begin((s>0?'Driver':'Passenger')+' front side reflector',[-.69,.24,.98*s])
    const marker=[[fx+.105,.247],[fx+.124,.247],[fx+.137,.421],[fx+.118,.419]]
    patch(trim,wing,marker,.006,.007)
    patch(amber,wing,[[fx+.109,.252],[fx+.12,.252],[fx+.133,.416],[fx+.122,.414]],.008,.003)
  }
}