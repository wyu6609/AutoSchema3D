import {optics} from './f90Optics.js'
import {material,mix,seq} from './bodyKit.js'

// 2023 US M5 with ZCP, F90 LCI. Half elevation from the BMW Competition
// four-view (UK catalogue p.21, 2048 x 1536). Distances from page x=377,
// y measured from the page top. Local section depths are inferred.
const pitch=2.982/685
const sides=[-1,1]
const both=p=>[...p.slice().reverse().map(([x,y])=>[-x,y]),...p]
const loop=p=>[...p,p[0]]
const outside=[[0,467],[4,466],[9,462],[18,460],[42,459],[76,459],[91,460],
  [100,463],[105,466],[108,472],[108,485],[105,492],[98,500],[91,506],
  [82,509],[62,510],[17,510],[10,509],[6,506],[0,503]]
const inside=[[6,481],[7,476],[10,471],[17,467],[42,465],[76,465],[89,466],
  [96,468],[99,470],[101.5,475],[101.5,484],[99,490],[94,496],[88,501],
  [80,504],[62,505],[18,505],[12,503],[8,500],[6,494]]
const mouth=[[0,536],[90,536.5],[96,538],[100,542],[110,566],
  [110,571],[107,575],[96,582],[89,584],[0,584]]
const meshEdge=[[0,540],[88,540.5],[93,542],[96,545],[104,566],
  [104,569],[102,571],[93,577],[86,579],[0,579]]

// Top and bottom edges of each light at the same lateral station. After
// the bumper corner, the stations continue rearwards along the fender.
const headlight=[[104,464,472],[107,463,487],[111,462,488],[151,456,486],
  [174,453,485],[190,452,484],[202,453,483],[208,454,482],[222,453,481],
  [240,453,478],[257,454,473],[269,457,467],[272,460,464]]

export function f90Front(c,badge,blue){
  const {begin,skin,strip,patch,oval,black,paint,gun,satin,trim,rubber,
    lens,daylight,amber,nose,flank,sill,fx,belt}=c
  const project=optics(c)
  const grille=material('Shadowline grille',0x191c22,.46,.16)
  const ribs=material('Graphite mesh',0x383e46,.32,.35)
  const clear=material('Headlamp cover',0xa8bbce,.12,.07,0,.13)
  const rise=belt(fx)-sill
  daylight.toneMapped=false
  function point(x,y,d=0){
    const height=(634.5-y)*pitch, width=Math.abs(x)
    if(width>208){
      const step=width-208
      return flank(Math.sign(x),fx+pitch*step,height,d*(1-.55*Math.min(1,step/46)))
    }
    const u=x/208, v=(height-sill)/rise
    return nose(u,v+(height-nose(u,v)[1])/rise,d)
  }

  // Roll the exterior, bevel and recessed edge through matching stations.
  function folded(at,mat,...layers){
    const grid=layers.map(()=>[])
    for(let i=1;i<layers[0][1].length;i++){
      const n=Math.max(...layers.map(([,p])=>{
        const [x,y]=p[i-1],[a,b]=p[i]
        return Math.max(1,Math.ceil(Math.hypot(a-x,b-y)/(Math.max(x,a)>158?2:5)))
      }))
      layers.forEach(([d,p],index)=>{
        const [x,y]=p[i-1],[a,b]=p[i]
        for(let k=i===1?0:1;k<=n;k++)grid[index].push(at(mix(x,a,k/n),mix(y,b,k/n),d))
      })
    }
    skin(mat,grid)
  }
  const cap=(at,mat,p,d,depth=0)=>patch(mat,(x,y,z)=>at(72*x,36*y,z),
    p.map(([x,y])=>[x/72,y/36]),d,depth)

  begin('Twin kidney grille and double slats',[-1.29,.269,0])
  for(const s of sides){
    const f=(x,y,d)=>point(s*x,y,d)
    cap(f,rubber,inside,.005)
    // Both lobes have a single painted-black perimeter, joined at the camera.
    cap(f,grille,[[0,467],[7,465],[12,503],[0,503]],.013,.012)
    folded(f,grille,[.001,outside],[.026,outside],[.03,inside],[.005,inside])
    folded(f,black,[.005,[inside.at(-1),inside[0]]],[.027,[inside.at(-1),inside[0]]])
    // Six pairs in each opening. Their top ends bend away from the center
    // and the outer pair is shortened to clear the chamfered lower corner.
    for(const [x,y0,y1] of [[16,467,504],[31,465,505],[46,465,505],
      [61,465,505],[76,465,504],[91,468,498]]){
      for(const offset of [-1.55,1.55]){
        const station=(w,d)=>seq(12,t=>{
          const bend=2.9*Math.max(0,1-4*t)**1.3
          return f(x+offset+w+bend,mix(y0,y1,t),d+.002*Math.sin(t*Math.PI))
        })
        skin(grille,[station(-.93,.005),station(-.81,.022),station(-.48,.025),
          station(.62,.025),station(.98,.022),station(1,.005)])
        skin(gun,[station(-.58,.025),station(-.36,.0254)])
      }
    }
  }
  cap(point,black,[[69,471],[96,471],[95,479],[69,479]],.028,.008)
  badge((x,y)=>point(83+x/pitch,475-y/pitch,.031),.72,true)
  oval(black,(x,y)=>point(x,y,.023),0,482,2.65,2.65,.004)
  oval(blue,(x,y)=>point(x,y,.023),0,482,1.1,1.1,.0012)
  oval(lens,(x,y)=>point(x,y,.024),0,482,.6,.6,.0027)

  begin('M lower intake and corner scoops',[-1.327,-.309,0])
  cap(point,rubber,both(meshEdge),.006)
  const hex=loop([[-1,0],[-.5,-1],[.5,-1],[1,0],[.5,1],[-.5,1]])
  // The radiator mesh fills only the center intake. Terminate each row
  // against the side walls of the hexagonal opening.
  const width=y=>y<566?Math.min(103,91+(y-540)*.48):Math.min(103,86+(579-y)*1.58)
  for(let i=-10;i<=10;i++)for(let j=0;j<7;j++){
    const x=10.5*i,y=542.9+j*5.56+(Math.abs(i)%2)*2.78
    if(y<542||y>577||Math.abs(x)>width(y)-1||Math.abs(x)<16&&y<568)continue
    const ring=(q,d)=>hex.map(([u,v])=>{
      const h=y+2.78*v*q,b=width(h)
      return point(Math.max(-b,Math.min(b,x+7*u*q)),h,d)
    })
    skin(ribs,[ring(1,.013),ring(.85,.015),ring(.85,.007)])
  }
  // Radar in the optional US driver-assistance package.
  const shroud=both([[17,540],[21,543],[24,556],[22,565],[16,573]])
  const sensor=both([[15,543],[17,545],[18,555],[16,562],[13,565]])
  cap(point,black,shroud,.016)
  folded(point,trim,[.01,loop(shroud)],[.022,loop(shroud)],[.024,loop(sensor)],[.017,loop(sensor)])
  cap(point,black,sensor,.018)
  for(const s of sides){
    const f=(x,y,d)=>point(s*x,y,d)
    folded(f,paint,[0,mouth],[.018,mouth],[.019,meshEdge],[.002,meshEdge])
    const surround=loop([[103,536],[120,516],[130,510],[149,507],[176,505],[184,506],
      [190,510],[192,519],[193,560],[191,567],[184,570],[131,571],[115,544]])
    const vent=loop([[109,536],[123,521],[132,517],[150,515],[174,513],[181,514],
      [185,517],[186,524],[187,558],[185,562],[180,565],[134,566],[119,540]])
    folded(f,paint,[0,surround],[.016,surround],[.024,vent])
    folded(f,black,[.024,vent],[.002,vent])
    cap(f,rubber,vent.slice(0,-1),.007)
    // A satin-black wedge shields the upper portion of the corner scoop.
    const brow=[[109,536],[124,521],[133,517],[155,514],[179,513],[185,517]]
    const tip=[[109,539],[123,539],[133,538],[155,536],[179,533],[186,532]]
    folded(f,trim,[.009,brow],[.024,brow],[.028,tip],[.011,tip])
    const zig=[[125,554],[160,550],[165,551],[175,563],[179,564],[186,563]]
    folded(f,black,[.006,zig],[.02,zig],[.022,zig.map(([x,y])=>[x,y+2.4])])
    folded(f,gun,[.02,zig],[.022,zig.map(([x,y])=>[x,y+.54])])
    oval(trim,(x,y)=>f(x,y,.027),178,522,2.3,2.3,.0025)
    oval(trim,(x,y)=>f(x,y,.003),78,529,2.15,2.15,.0016)

    // Lower return above the black undertray. The outer scoop blends into
    // the downward-pointing corners of the painted center lip.
    folded(f,paint,
      [.001,[[0,583],[81,583],[95,581],[108,574],[133,570],[181,569],[192,566],[198,555]]],
      [.014,[[0,585],[81,585],[95,583],[111,580],[132,579],[180,575],[191,574],[201,568]]],
      [.019,[[0,591],[81,591],[92,590],[108,590],[127,590],[176,591],[192,592],[205,593]]],
      [.001,[[0,593],[81,593],[92,592],[108,592],[127,593],[176,595],[192,595],[205,595]]])
    folded(f,black,[.002,[[0,592],[88,592],[152,593],[202,594]]],
      [.014,[[0,594],[88,594],[152,595],[202,595]]],
      [.001,[[0,596],[88,596],[152,597],[202,597]]])
  }

  for(const s of sides){
    begin((s>0?'Driver':'Passenger')+' adaptive LED headlamp',[-1.019,.414,s*.777])
    const f=(x,y,d)=>point(x*s,y,d)
    const outline=loop([...headlight.map(([x,y])=>[x,y]),
      ...headlight.slice().reverse().map(([x,,y])=>[x,y])])
    const inset=outline.map(([x,y])=>[mix(182,x,.976),mix(469,y,.87)])
    const grid=seq(12,t=>headlight.map(([x,top,bottom])=>[x,mix(top,bottom,t)]))
    folded(f,black,...grid.map(path=>[.009,path]))
    folded(f,black,[.001,outline],[.024,outline],[.026,inset],[.008,inset])
    cap(f,trim,[[110,465],[179,455],[219,456],[230,473],[167,481],[112,485]],.012)
    project(f,130,474,.0225,.012)
    project(f,167,469,.025,.012)
    // Lift the outboard leg across the fender taper to keep both guides
    // slanted outwards in front elevation. Leave a dark gap at the bend.
    for(const p of [
      [[108,483],[137,481.8],[141,481],[144,479],[147,474],[151,465]],
      [[153,480.5],[172,478],[177,477],[180,475],[183,471],[192,462]]
    ]){
      const band=(dx,dy)=>p.map(([x,y],i)=>[x+dx*Math.min(1,i/3),y+dy*Math.min(1,(5-i)/3)])
      folded(f,satin,[.016,band(2.5,2.5)],[.021,band(1.8,1.8)],[.019,band(-1.6,-1.6)])
      const a=band(1.5,1.5),b=band(1.15,1.15),e=band(-1.05,-1.05),g=band(-1.25,-1.25)
      folded(f,daylight,[.021,a],[.028,b],[.028,e],[.02,g])
      for(const i of [0,5])skin(daylight,[
        [f(...a[i],.021),f(...g[i],.02)],[f(...b[i],.028),f(...e[i],.028)]
      ])
    }
    folded(f,grille,[.015,[[107,464],[148,457],[178,454],[219,454],[259,456]]],
      [.022,[[110,468],[148,463],[178,459],[219,457],[259,458]]])
    folded(f,lens,[.012,[[195,462],[221,459],[261,459]]],
      [.018,[[194,473],[216,470],[259,462]]])
    for(let i=0;i<6;i++){
      const x=197+4*i
      strip(gun,[f(x,466,.018),f(x-3,476,.018)],.0014)
    }
    folded(f,clear,...grid.map(path=>[.03,path]))
    const wing=(x,y,d)=>flank(s,x,y,d)
    patch(trim,wing,[[fx+.068,.346],[fx+.087,.346],[fx+.122,.497],[fx+.1,.497]],.005,.006)
    patch(amber,wing,[[fx+.072,.352],[fx+.083,.352],[fx+.117,.491],[fx+.104,.491]],.008,.003)
  }
}