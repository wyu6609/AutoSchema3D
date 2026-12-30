import {material,mix,seq} from './bodyKit.js'
import {optics} from './f90Optics.js'

// 2025 US G90 sedan. Stations are millimetres from the centerline and road,
// traced on BMW's sedan drawing. The returns and bevels are photo estimates.
// The press car's optional illuminated contour is retained.
const sides=[-1,1]
const close=p=>[...p,p[0]]
const kidney=[[0,775],[34,786],[74,809],[112,818],[340,822],[385,820],[414,815],
  [478,789],[497,777],[504,758],[504,699],[497,671],[475,641],[420,582],
  [382,548],[356,536],[311,531],[84,526],[61,529],[31,555],[0,556]]
const lightEdge=[[28,755],[55,782],[91,797],[192,801],[352,802],[397,799],
  [431,788],[466,772],[480,761],[483,745],[483,698],[477,679],[458,654],
  [399,593],[369,568],[346,557],[291,552],[89,546],[68,549],[40,571]]
const chin=[[0,482],[27,502],[450,502],[486,497],[509,479],[666,302],[672,284],
  [662,268],[608,202],[591,195],[0,195]]
const throat=[[0,458],[33,465],[421,465],[451,461],[469,448],[596,303],[599,286],
  [592,272],[561,237],[544,229],[0,229]]

// The outer tip is behind the bumper station. The two edges continue onto
// the fender in the side elevation, avoiding an artificial cut in the lens.
const lamp=[
  [527,765,761],[541,768,725],[562,771,677],[578,774,661],[590,776,657],
  [645,787,657],[667,792,661],[691,797,673],[715,801,675],[822,823,679],
  [855,834,683],[895,843,699],[920,848,708],[990,859,725],[1070,871,756],
  [1150,881,798],[1210,887,841],[1244,891,882]
]

export function g90Front(c,badge){
  const {begin,nose,fx,flank,belt,sill,strip,skin,patch,oval,black,rubber,trim,
    satin,gun,lens,daylight,paint,amber}=c
  const projector=optics(c)
  const glass=material('Shadowline cover',0x728397,.19,.108,0,.14)
  const polished=material('Polished black trim',0x1d2229,.42,.145)
  const fins=material('Radiator fins',0x22262a,.28,.44)
  const rise=belt(fx)-sill
  daylight.toneMapped=false
  function surface(s){
    const f=(x,y,d=0)=>{
      const h=y/1000
      if(x>920){
        const reach=(x-920)/1000
        return flank(s,fx+reach,h,d*(1-.55*Math.min(1,reach/.18)))
      }
      const u=s*x/920
      let v=(h-sill)/rise
      for(let i=0;i<3;i++)v+=(h-nose(u,v)[1])/rise
      return nose(u,v,d)
    }
    // Shared vertices across the grille face keep specular reflections
    // continuous at each column. The apertures have one span per column.
    function shell(mat,outline,d){
      const stations=[]
      let height=0
      for(let i=1;i<outline.length;i++){
        const [x,h,b]=outline[i-1],[u,v,k]=outline[i]
        const steps=Math.ceil((u-x)/(u>695?12:19))
        height=Math.max(height,h-b,v-k)
        for(let j=i===1?0:1;j<=steps;j++){
          const t=j/steps
          stations.push([mix(x,u,t),mix(h,v,t),mix(b,k,t)])
        }
      }
      skin(mat,seq(Math.max(3,Math.ceil(height/14)),t=>stations.map(
        ([x,h,b])=>f(x,mix(h,b,t),d))))
    }
    function panel(mat,path,d,depth=0){
      const xs=[...new Set(path.map(([x])=>x))].sort((a,b)=>a-b)
      shell(mat,xs.map(x=>{
        const cuts=[]
        path.forEach(([a,h],i)=>{
          const [b,k]=path[(i+1)%path.length]
          if(a!==b&&x>=Math.min(a,b)&&x<=Math.max(a,b))cuts.push(mix(h,k,(x-a)/(b-a)))
        })
        return [x,Math.max(...cuts),Math.min(...cuts)]
      }),d)
      if(depth)fold(mat,[d-depth,close(path)],[d,close(path)])
    }
    // Corresponding contours share sample positions, including on the roll
    // around the outside of the bumper where a flat polygon would bridge it.
    function rows(...profiles){
      const steps=profiles[0][1].slice(1).map((_,i)=>Math.max(...profiles.map(([,path])=>{
        const [x,y]=path[i],[u,v]=path[i+1]
        const step=Math.max(x,u)>695?11:26
        return Math.max(1,Math.ceil(Math.hypot(x-u,y-v)/step))
      })))
      return profiles.map(([d,path])=>{
        const row=[f(...path[0],d)]
        steps.forEach((count,i)=>{
          const [x,y]=path[i],[u,v]=path[i+1]
          for(let j=1;j<=count;j++)row.push(f(mix(x,u,j/count),mix(y,v,j/count),d))
        })
        return row
      })
    }
    const fold=(m,...profiles)=>skin(m,rows(...profiles))
    const trace=(m,path,d,r)=>strip(m,rows([d,path])[0],r)
    return {f,panel,fold,trace,shell}
  }

  begin('Horizontal kidney grille and center radar',[-1.31,.22,0])
  for(const s of sides){
    const {f,panel,fold,trace}=surface(s)
    const rolled=kidney.map(([x,y])=>[x*.981,mix(676,y,.936)])
    panel(black,kidney,.01)
    fold(black,[.001,kidney],[.019,kidney],[.023,rolled],[.008,rolled])
    // Solid upper panel, one double bar and a short matte opening below it.
    panel(polished,[[38,749],[71,778],[117,793],[364,794],[416,784],[469,756],
      [471,734],[159,725],[138,718],[38,718]],.015,.005)
    const opening=close([[150,690],[452,690],[433,664],[389,617],[353,592],[151,585]])
    panel(rubber,opening.slice(0,-1),.012)
    fold(trim,[.01,opening],[.02,opening],
      [.014,close([[166,679],[428,679],[415,666],[379,625],[349,606],[166,602]])])
    for(const y of [696,719]){
      const lip=[[143,y],[347,y+1],[447,y+5],[470,y+9]]
      fold(black,[.013,lip],[.021,lip],[.022,lip.map(([x,h])=>[x,h-10])])
      trace(gun,lip,.021,.0015)
    }
    trace(daylight,lightEdge,.022,.003)
    panel(black,[[0,748],[39,742],[144,729],[144,576],[45,576],[18,584],[0,584]],.017,.008)
    panel(trim,[[24,716],[130,710],[130,582],[24,582]],.019,.003)
    fold(polished,[.017,[[4,746],[4,585]]],[.022,[[14,745],[14,585]]])
    if(s===1)badge((x,y)=>f(341+1000*x,704+1000*y,.023),satin)
  }

  begin('Central radiator intake and split lower apron',[-1.277,-.22,0])
  for(const s of sides){
    const {f,panel,fold,trace}=surface(s)
    panel(rubber,throat,.006)
    const crest=chin.map(([x,y],i)=>[mix(x,throat[i][0],.32),mix(y,throat[i][1],.32)])
    fold(black,[.001,chin],[.021,chin],[.024,crest],[.02,throat],[.004,throat])
    // The heat exchangers sit behind a deep divided aperture. The outer
    // guides have a step in each wall, visible below the parking sensors.
    for(let y=240;y<453;y+=9)
      fold(fins,[.009,[[32,y],[363,y]]],[.008,[[32,y+2.3],[363,y+2.3]]])
    for(const x of [30,369])
      fold(black,[.006,[[x-6,231],[x-6,465]]],[.017,[[x+3,231],[x+3,465]]],
        [.018,[[x+10,231],[x+10,465]]])
    fold(polished,[.021,[[0,195],[0,481]]],[.024,[[22,195],[22,476]]],
      [.019,[[31,225],[31,464]]],[.005,[[35,226],[35,464]]])
    fold(black,[.009,[[377,229],[484,229],[539,231],[555,252]]],
      [.021,[[377,236],[459,236],[521,239],[537,257]]],
      [.01,[[377,329],[446,329],[480,325],[504,320]]])
    fold(trim,[.007,[[375,332],[455,332],[500,325]]],[.02,[[375,337],[451,337],[499,331]]])
    fold(black,[.01,[[39,275],[366,275]]],[.017,[[39,286],[366,286]]],[.008,[[39,296],[366,296]]])
    oval(trim,(x,y)=>f(x,y,.014),336,437,12,12,.0035)
    oval(gun,(x,y)=>f(x,y,.015),336,437,8,8,.0025)

    // A painted cheek rolls into the triangular air curtain. Its diagonal
    // lower edge continues into the projecting corner lip.
    const corner=close([[851,466],[865,448],[912,261],[895,258],[790,289],[806,358]])
    const inside=close([[850,443],[860,430],[899,275],[888,274],[801,296],[817,355]])
    panel(rubber,inside.slice(0,-1),.006)
    fold(paint,[0,corner],[.021,corner],[.023,inside])
    fold(black,[.023,inside],[.004,inside])
    fold(paint,[0,[[549,553],[659,558],[776,582],[861,610]]],
      [.005,[[554,510],[680,506],[807,504],[851,489]]],
      [.023,[[555,505],[680,499],[819,494],[851,466]]],
      [.014,[[609,427],[681,412],[770,394],[806,358]]],
      [.023,[[672,286],[704,287],[753,290],[790,289]]])
    fold(paint,[.023,[[672,286],[704,287],[753,290],[790,289],[895,258],[912,261]]],
      [.025,[[636,225],[682,235],[745,244],[790,249],[890,238],[916,235]]],
      [.014,[[622,197],[681,203],[763,209],[799,211],[892,217],[917,219]]],
      [.001,[[619,192],[682,197],[766,202],[800,205],[895,209],[917,211]]])
    oval(trim,(x,y)=>f(x,y,.019),779,451,9,9,.0015)
    trace(trim,[[4,196],[586,196],[626,202]],.022,.0026)
  }

  for(const s of sides){
    begin((s>0?'Driver':'Passenger')+' twin arrow LED headlamp',[-.95,.48,s*.804])
    const {f,panel,fold,trace,shell}=surface(s)
    const upper=lamp.map(([x,y])=>[x,y]),lower=lamp.map(([x,,y])=>[x,y])
    const edge=close([...upper,...lower.slice().reverse()])
    const inner=edge.map(([x,y])=>[mix(789,x,.984),mix(764,y,.921)])
    // One continuous lens grid crosses the corner of the front panel.
    shell(black,lamp,.008)
    fold(black,[0,edge],[.019,edge],[.022,inner],[.007,inner])
    panel(trim,[[571,753],[827,802],[837,709],[681,692],[587,680]],.011)
    for(const [x,y] of [[615,726],[758,747]]){
      projector(f,x,y,.025,.008)
      const guide=[[x+26,y+43],[x+48,y+22],[x+49,y-40]]
      const outside=[[x+43,y+46],[x+63,y+28],[x+61,y-36]]
      fold(daylight,[.014,guide],[.021,guide],[.022,outside],[.013,outside])
      for(let h=-33;h<=14;h+=9)
        trace(gun,[[x+65,y+h],[x+83,y+h+9]],.016,.0012)
      fold(satin,[.014,[[x-28,y-36],[x+26,y-36]]],[.019,[[x-28,y-42],[x+26,y-42]]])
    }
    trace(gun,[[839,789],[920,817],[1092,852],[1190,867]],.014,.003)
    fold(lens,[.012,[[886,808],[918,812],[1062,847],[1140,863]]],
      [.017,[[887,770],[922,778],[1058,813],[1140,842]]])
    shell(glass,lamp,.025)
    const wing=(x,y,d)=>flank(s,x,y,d)
    begin((s>0?'Driver':'Passenger')+' front side reflector',[-.72,.29,1.02*s])
    patch(trim,wing,[[fx+.112,.304],[fx+.132,.304],[fx+.15,.493],[fx+.13,.493]],.005,.006)
    patch(amber,wing,[[fx+.116,.31],[fx+.128,.31],[fx+.146,.487],[fx+.134,.487]],.008,.004)
  }
}