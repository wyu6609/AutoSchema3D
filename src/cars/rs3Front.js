import {material,mix,seq} from './bodyKit.js'

// July 2021 RS 3 Sedan four-view, front elevation at 1191 x 1684 px.
// Stations are pixel offsets from the centreline and page Y, respectively.
// Depths, folded returns and optical internals are inferred from photographs.
// See docs/references/01-rs3.md for the drawing and vehicle identification.
export function rs3Front(c){
  const {begin,nose,skin,patch,line,strip,oval,flank,belt,fx,sill,
    paint,black,trim,rubber,gun,satin,alloy,lens,daylight,amber,red}=c
  const grid=material('Anthracite grille',0x41474f,.42,.29)
  const cover=material('RS 3 lamp cover',0xb6c5cf,.12,.1,0,.14)
  daylight.toneMapped=false
  const scale=1.851/400, rise=belt(fx)-sill
  const uv=([x,y])=>{
    const u=x/186, h=(560-y)*scale, v=(h-sill)/rise
    // Remove the crown already supplied by the bumper surface.
    return [u,v+(h-nose(u,v)[1])/rise]
  }
  const at=(x,y,d)=>nose(...uv([x,y]),d)
  const pair=half=>[...half.slice().reverse().map(([x,y])=>[-x,y]),...half]
  const loop=p=>[...p,p[0]]

  // Follow a common set of stations through successive folds. Sample more
  // densely around the two bumper corners than across the middle of the grille.
  function surface(f){
    function fold(mat,...sections){
      const rings=sections.map(([d,path])=>[d,path.map(uv)])
      const steps=rings[0][1].slice(1).map((_,i)=>Math.max(...rings.map(([,points])=>{
        const [x,y]=points[i], [u,v]=points[i+1]
        const wrap=Math.max(Math.abs(x),Math.abs(u))>.8&&Math.abs(x-u)<1
        return Math.max(1,Math.ceil(Math.abs(x-u)*(wrap?70:25)),Math.ceil(Math.abs(y-v)*11))
      })))
      skin(mat,rings.map(([d,points])=>{
        const row=[f(...points[0],d)]
        steps.forEach((n,i)=>{
          const [x,y]=points[i], [u,v]=points[i+1]
          for(let k=1;k<=n;k++)row.push(f(mix(x,u,k/n),mix(y,v,k/n),d))
        })
        return row
      }))
    }
    // A coarse lens can intersect the painted shoulder at the two inflections.
    function face(mat,path,d,depth=0,density=1){
      const sample=(x,y,z)=>f(x/density,y/density,z)
      patch(mat,sample,path.map(p=>uv(p).map(x=>x*density)),d,depth)
    }
    const seam=(mat,path,d,r)=>line(mat,f,path.map(uv),d,r)
    // A continuous grid under the grille prevents pinholes where dissimilar
    // numbers of vertical strips would otherwise meet at the profile breaks.
    function liner(mat,d,sections){
      const rows=[]
      for(let i=1;i<sections.length;i++){
        const [a,l,r]=sections[i-1],[b,x,z]=sections[i]
        const n=Math.ceil((b-a)/6)
        for(let k=i===1?0:1;k<=n;k++){
          const t=k/n,y=mix(a,b,t)
          rows.push([d,[[mix(l,x,t),y],[mix(r,z,t),y]]])
        }
      }
      fold(mat,...rows)
    }

    // Wide octagonal cells with short connecting tabs, as on the original
    // 8Y. Each row fits between the angled jambs without cutting a cell in half.
    function cells(rows,depth){
      for(const [j,[y,left,right,count,h]] of rows.entries()){
        const pitch=(right-left)/count, w=pitch*.435
        for(let i=0;i<count;i++){
          const x=left+(i+.5)*pitch
          const octagon=loop([[-1,-.44],[-.6,-1],[.6,-1],[1,-.44],
            [1,.44],[.6,1],[-.6,1],[-1,.44]])
          const rim=(dx,dy,d)=>octagon.map(([a,b])=>f(...uv([x+a*dx,y+b*dy]),d))
          const inner=rim(w-1.02,h-.94,depth)
          skin(grid,[rim(w,h,depth-.0012),inner,rim(w-1.02,h-.94,depth-.007)])
          if(j>0){
            const [a,l,r,n,t]=rows[j-1], gap=(r-l)/n
            if(x>l&&x<r){
              const center=l+gap*(Math.floor((x-l)/gap)+.5)
              const u=Math.max(center-.22*gap,Math.min(center+.22*gap,x))
              const y0=a+t-.55,y1=y-h+.55
              fold(grid,[depth-.002,[[u-.8,y0],[u+.8,y0]]],[depth-.0005,[[x-.69,y1],[x+.69,y1]]])
            }
          }
          if(i+1<count){
            const a=x+w-.3,b=x+pitch-w+.3
            fold(grid,[depth-.004,[[a,y-2],[b,y-2]]],[depth,[[a,y-1.6],[b,y-1.6]]],
              [depth,[[a,y+1.6],[b,y+1.6]]],[depth-.004,[[a,y+2],[b,y+2]]])
          }
        }
      }
    }
    return {fold,face,seam,cells,liner}
  }

  begin('Singleframe grille and honeycomb insert',[-1.23,.17,0])
  const {fold,face,cells,liner}=surface(nose)
  liner(black,.006,[[408,81],[423,154],[443,154],[453,131],[497,112],
    [507,128],[514,98]].map(([y,x])=>[y,-x,x]))
  face(rubber,pair([[81,409],[75,412],[67,413]]),.009,.004)
  const surround=loop(pair([[74,413],[82,415],[108,428],[111,432],[111,440],
    [106,456],[91,490],[87,496],[81,500],[73,501]]))
  const aperture=[[73,417],[81,419],[105,431],[107,434],[107,439],
    [102,455],[87,488],[84,493],[79,496],[72,497]]
  const opening=loop(pair(aperture))
  liner(rubber,.009,aperture.map(([x,y])=>[y,-x,x]))
  fold(black,[.003,surround],[.026,surround],[.029,opening])
  fold(grid,[.029,opening],[.009,opening])
  // Cooling fins behind the bottom rows, visible through the lattice.
  for(let y=472;y<496;y+=4)
    fold(trim,[.012,[[-73,y],[73,y]]],[.011,[[-73,y+1.4],[73,y+1.4]]])
  cells([
    [424,-86,86,6,4.5],[437.6,-107,107,7,4.8],[451.2,-103,103,8,4.6],
    [464.8,-97,97,7,4.4],[478.4,-90,90,6,4.6],[491.2,-80,80,5,4.4]
  ],.019)

  // Raised rings sit above the first two grille rows. Keep the U.S. centre
  // opening free of the optional long plate carrier.
  for(let i=-1.5;i<2;i++){
    oval(black,(x,y)=>at(x,y,.024),10.8*i,428,7.2,7.2,.006)
    oval(alloy,(x,y)=>at(x,y,.03),10.8*i,428,7.2,7.2,.0038)
  }
  face(black,[[-100,434],[-76,434],[-77,440],[-101,440]],.024,.006)
  face(red,[[-100,435],[-95,435],[-96.5,439],[-101.5,439]],.028,.004)
  for(const glyph of [
    [[-96,439],[-94.6,435],[-90,435],[-90.7,437],[-95,437],[-91.7,439]],
    [[-84,435],[-88,435],[-88.7,437],[-84.8,437],[-85.5,439],[-89.8,439]],
    [[-82.5,435],[-78.2,435],[-79.7,439],[-84,439]],[[-82.7,437],[-79,437]]
  ])strip(alloy,glyph.map(([x,y])=>at(x,y,.029)),.0018,5)

  begin('Front air curtains and splitter',[-1.178,-.177,0])
  // The shallow spoon rolls down into a narrow dark return. Its ends tuck
  // beneath the painted, swept-up inboard points of the outer ducts.
  const top=pair([[89,508],[106,507],[121,506],[139,510]])
  const lip=pair([[89,513],[106,512],[124,511],[139,512]])
  const base=pair([[89,517],[106,516],[124,514],[139,513]])
  fold(black,[0,top],[.014,top])
  fold(paint,[.014,top],[.035,lip])
  fold(black,[.035,lip],[.034,base],[0,base])

  for(const s of [-1,1]){
    const f=(u,v,d)=>nose(s*u,v,d)
    const {fold,cells,seam,liner}=surface(f)
    const shoulder=loop([[101,502],[119,462],[126,450],[132,446],[170,440],[180,443],
      [184,450],[186,480],[184,496],[178,507],[173,513],[160,515],[145,513]])
    const ridge=loop([[103,501],[121,462],[128,451],[134,448],[169,443],[178,445],
      [182,452],[184,480],[182,495],[176,505],[171,511],[160,513],[146,511]])
    const throat=loop([[108,498],[124,464],[130,454],[136,451],[168,447],[174,448],
      [177,454],[181,480],[179,493],[173,501],[169,505],[160,508],[151,506]])
    fold(paint,[.001,shoulder],[.029,ridge],[.032,throat])
    fold(black,[.032,throat],[.002,throat])
    liner(rubber,.007,[[446,167,171],[448,159,176],[451,136,176],[454,130,177],
      [464,124,179],[480,116,181],[493,110,179],[498,108,175],[501,124,173],
      [505,145,169],[506,151,166],[509,159,161]].map(([y,l,r])=>[y,l-1,r+1]))
    // Slanted inner air curtain, divided from the cooling mesh by a blade.
    const blade=[[109,498],[116,495],[120,491],[135,456],[139,451]]
    fold(grid,[.006,blade],[.024,blade],[.027,[[117,501],[121,497],[125,493],[139,459],[144,450]]],
      [.006,[[120,502],[123,498],[127,493],[141,460],[146,450]]])
    seam(gun,[[110,498],[118,494],[137,453]],.026,.0035)
    cells([
      [456.5,143,169,1,4.1],[468.6,139,171,2,4.1],[480.7,132,171,2,4.1],
      [492.8,126,171,2,4.1],[502,148,166,1,2.9]
    ],.016)
    // The outboard guide rolls toward the fender, leaving a deep vertical slot.
    fold(black,[.006,[[166,448],[168,481],[166,506]]],
      [.024,[[168,448],[171,481],[168,505]]],
      [.027,[[171,448],[174,481],[171,503]]],
      [.006,[[174,449],[176,481],[174,501]]])
    seam(trim,[[125,432],[137,429],[140,430],[139,438],[125,442],[124,440],[125,432]],.007,.0015)
  }

  for(const s of [-1,1]){
    begin((s>0?'Driver':'Passenger')+' checkered LED headlight',[-.884,.431,.78*s])
    const f=(u,v,d)=>nose(s*u,v,d)
    const {fold,face,seam,liner}=surface(f)
    const lamp=[[81,408],[142,400],[173,396],[180,396],[186,398],[186,434],
      [178,434],[152,439],[151,426],[130,429],[125,428]]
    const bezel=[[87,409],[143,402],[172,398],[179,398],[186,400],[186,432],
      [177,432],[154,436],[153,424],[130,427],[125,426]]
    liner(black,.011,[[396,173,180],[398,157,186],[400,142,186],[408,81,186],
      [426,120,186],[428,125,186],[429,152,186],[434,152,186],[439,152,153]])
    fold(black,[.001,loop(lamp)],[.023,loop(lamp)],[.025,loop(bezel)])
    fold(gun,[.025,loop(bezel)],[.013,loop(bezel)])
    face(trim,[[101,412],[147,406],[157,409],[155,422],[129,425]],.013)
    // Two shallow projector cups under a split light guide.
    for(const [x,y,w,h] of [[122,416,8,4.4],[141,414.7,9,5.2]]){
      const ring=(scale,d)=>seq(16,t=>{
        const a=2*Math.PI*t
        return f(...uv([x+w*scale*Math.cos(a),y+h*scale*Math.sin(a)]),d)
      })
      skin(satin,[ring(1,.014),ring(.78,.019),ring(.7,.018)])
      skin(lens,[ring(.7,.018),ring(.26,.021),ring(0,.0215)])
    }
    seam(satin,[[101,414],[126,425],[131,425.5],[151,422]],.022,.0026)
    face(daylight,[[90,409.6],[144,403],[144,406],[101,412.4],[97,412.6]],.023,.004)
    for(let i=0;i<4;i++){
      const x=146+i*5.7,y=402.8-i*.72
      face(daylight,[[x,y],[x+4.2,y-.6],[x+4.6,y+3.2],[x+.5,y+3.8]],.023,.003)
    }
    // Original 8Y lower DRL is a separate 5 x 3 checkerboard.
    for(let i=0;i<5;i++)for(let j=0;j<3;j++){
      const x=155+i*4.5+.28*j,y=420-i*.67+j*4.9
      face((i+j)%2?lens:daylight,[[x,y],[x+3.7,y-.54],[x+3.95,y+3.4],[x+.25,y+3.96]],.023,.004)
    }
    seam(amber,[[177,404],[179,414]],.023,.0039)
    face(cover,lamp,.026,0,2)
    // Continue the lamp's upper crease over the shoulder to the fender.
    const high=f(...uv([186,398]),0)[1],low=f(...uv([186,434]),0)[1]
    const tip=fx+.277
    const wrap=[[fx,high],[tip-.023,belt(tip)-.008],[tip,belt(tip)-.021],
      [tip-.176,low+.024],[fx,low]]
    const outboard=(x,y,d)=>flank(s,x,y/6,d)
    const edge=wrap.map(([x,y])=>[x,y*6])
    patch(black,outboard,edge,.014,.015)
    patch(cover,outboard,edge,.024,0)
  }
}