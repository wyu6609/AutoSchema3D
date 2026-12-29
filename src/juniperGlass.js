// The three exported roof surfaces are 97 x 97 grids. Reparameterize
// them along their original curvature so that the glass, ceramic edge
// and painted surround meet at shared vertices, with no overlay/z-fighting.
const N=96, stride=N+1, shoulder=45, edge=42
const mix=(a,b,t)=>a+(b-a)*t

// A cross-section through each pane has a painted margin, a black ceramic
// band (frit) and the optical area. Dimensions here are in model metres.
function width(key,t,span) {
  if(key==='screenFront') return span-.009
  if(key==='sunroof') return Math.min(span-.008,.643-.038*t*t*(3-2*t))
  return .605-.071*t*t
}

// Edge stations along the length of the surface. The outer and inner
// arcs are separate, leaving a wider black band over the wiper tray.
function length(key,j,d) {
  const a=Math.min(d/shoulder,1), b=Math.min(d/edge,1)
  const lower=key==='screenFront' ? .003+.094*a**2.8 : 0
  const start=key==='screenFront' ? .119+.103*b**2.4 : key==='sunroof' ? .044+.012*b*b : .050
  // Widen the ceramic mask at the camera carrier with a soft return
  // either side. The roof itself remains one uninterrupted glass panel.
  const visor=.095*Math.max(0,1-(b/.267)**2)**2
  const end=key==='screenRear' ? .775-.091*b*b-.189*b**9 :
    key==='screenFront' ? .955-.047*b*b-visor : .974-.009*b*b
  const upper=key==='screenRear' ? .962-.093*a*a-.263*a**9 : 1
  const head=key==='screenFront'?4:0,tail=key==='screenRear'?92:N
  if(j<head)return mix(0,lower,j/head)
  if(j<head+5)return mix(lower,start,(j-head)/5)
  if(j<=tail-5)return mix(start,end,(j-head-5)/(tail-head-10))
  if(j<=tail)return mix(end,upper,(j-tail+5)/5)
  return mix(upper,1,(j-tail)/(N-tail))
}

export function fitGlass(key,source) {
  const {position:p,normal:n,index}=source
  if(p.length!==stride*stride*3 || index.length!==6*N*N) return null
  const position=new Float32Array(p.length), normal=new Int16Array(n.length)
  const triangles=new Map()
  const front=key==='screenFront',rear=key==='screenRear'
  // Where a pane touches the next pane, extend the ceramic band to its
  // edge. Reserve the outermost cells for paint only at the hood and deck.
  const first=front ? 4 : 0,last=rear ? 92 : N
  for(let i=0;i<=N;i++) {
    const d=Math.abs(i-N/2)
    for(let j=0;j<=N;j++) {
      const t=length(key,j,d)
      const x=Math.min(N-1,Math.floor(t*N)), f=t*N-x
      const span=-mix(p[x*3+2],p[x*3+5],f)
      const outer=width(key,t,span)
      const inner=outer-(front ? .033+.011*(1-t)**2 : rear ? .04+.016*t*t : .026)
      const z=d<=edge ? inner*d/edge : d<=shoulder ?
        mix(inner,outer,(d-edge)/(shoulder-edge)) :
        mix(outer,span,(d-shoulder)/(N/2-shoulder))
      const across=(1+Math.sign(i-N/2)*z/span)*N/2
      const y=Math.max(0,Math.min(N-1,Math.floor(across))),g=across-y
      const src=3*(y*stride+x),dst=3*(i*stride+j)
      for(let k=0;k<3;k++) {
        const a=src+k,b=a+stride*3
        position[dst+k]=mix(mix(p[a],p[a+3],f),mix(p[b],p[b+3],f),g)
        normal[dst+k]=Math.round(mix(mix(n[a],n[a+3],f),mix(n[b],n[b+3],f),g))
      }
    }
  }
  // Preserve the original winding and diagonal of every quad.
  for(let k=0;k<index.length;k+=3) {
    const a=index[k],b=index[k+1],c=index[k+2]
    const i=Math.floor(Math.min(a,b,c)/stride)
    const j=Math.min(a%stride,b%stride,c%stride)
    const side=Math.abs(i+.5-N/2)
    const region=side>=shoulder ? (i<N/2?'railR':'railL') :
      j<first ? 'hood' : j>=last ? 'deck' :
      side>=edge || j<first+5 || j>=last-5 ? 'frit' : 'pane'
    if(!triangles.has(region))triangles.set(region,[])
    triangles.get(region).push(index[k],index[k+1],index[k+2])
  }
  return {position,normal,regions:Array.from(triangles,([region,faces])=>({region,index:new Uint16Array(faces)}))}
}

// Flux exports a 4 mm edge return around each original rectangular panel.
// Move that return to the new perimeter. Keep the separate pillar strips
// (six rows per side) on the painted body when the glass lifts away.
export function fitSeal(key,source,pane) {
  const roof=key==='sunroof',p=source.position
  if(!pane || p.length!==(roof?14:20)*stride*3)return null
  const first=key==='screenFront'?4:0, last=key==='screenRear'?92:N
  function move(row,col,i,j,depth) {
    const dst=(row*stride+col)*3,src=(i*stride+j)*3
    for(let k=0;k<3;k++)p[dst+k]=pane.position[src+k]-depth*pane.normal[src+k]/32767
  }
  for(let col=0;col<=N;col++) {
    const i=3+Math.round(90*col/N),j=first+Math.round((last-first)*col/N)
    for(let layer=0;layer<2;layer++) {
      const depth=.004*layer
      move(layer,col,i,first,depth)
      move(2+layer,col,i,last,depth)
      move(4+layer,col,3,j,depth)
      move((roof?6:12)+layer,col,N-3,j,depth)
    }
    if(roof)for(let r=0;r<3;r++) {
      move(8+r,col,i,first,.004+.001*r)
      move(11+r,col,i,last,.004+.001*r)
    }
  }
  const groups={pane:[]}
  if(!roof){groups.railL=[];groups.railR=[]}
  const idx=source.index
  for(let i=0;i<idx.length;i+=3) {
    const row=Math.floor(idx[i]/stride)
    const name=roof||row<6||row===12||row===13?'pane':row<12?'railR':'railL'
    groups[name].push(idx[i],idx[i+1],idx[i+2])
  }
  return {...source,regions:Object.entries(groups).map(([region,faces])=>({region,index:new Uint16Array(faces)}))}
}

// Close the millimetre-wide reveal at the two joints. The separate buffers
// still travel with their own pane during an explosion.
export function matchGlassEdges(front,rear) {
  if(!front || !rear)return
  for(let i=0;i<=N;i++)for(let k=0;k<3;k++) {
    const b=i*stride*3+k,a=b+N*3
    for(const channel of ['position','normal']) {
      const l=front[channel],r=rear[channel]
      l[a]=r[b]=(l[a]+r[b])/2
    }
  }
}
