import * as T from 'three'

// Cross-section is in metres, around +Z. Keep the tread and the molded
// size mark in one indexed mesh so an axle pair can share buffers.
const glyphs={
  0:'02860',1:'147',2:'025368',3:'028,35,68',4:'035,28',5:'203586',6:'2036853',
  7:'026',8:'02860,35',9:'302586,35',R:'60253,48','/':'26','x':'08,26','.':'78','-':'35'
}
const tau=2*Math.PI
function tireGeometry({R,B,W,lip,low=false,tread='touring',size=''}) {
  const half=W/2,H=R-B,at=tread==='terrain',sport=tread==='performance'
  const slick=tread==='slick',steps=low?36:72
  const crown=half*(at ? .87:sport ? .9:.84),depth=Math.min(H*.115,at ? .013:.0075)
  const positions=[],indices=[],colors=[]
  function point(r,a,z,shade){
    positions.push(r*Math.cos(a),r*Math.sin(a),z)
    colors.push(shade,shade*1.055,shade*1.13)
    return positions.length/3-1
  }
  const quad=(a,b,c,d)=>indices.push(a,b,d,b,c,d)
  // Revolve a section from the inside bead across the crown to the outside.
  function lathe(profile,shade){
    let last
    for(const [r,z] of profile){
      const start=positions.length/3
      for(let i=0;i<steps;i++)point(r,tau*i/steps,z,shade)
      if(last!==undefined)for(let i=0;i<steps;i++){
        const j=(i+1)%steps
        quad(last+i,last+j,start+j,start+i)
      }
      last=start
    }
  }
  const bead=Math.min(half-.001,lip+.003)
  const side=[[B,bead],[B+H*.12,Math.max(bead,half*.952)],[B+H*.27,half*.99],
    [B+H*.32,half],[B+H*.35,half-.00065],
    [B+H*.55,half-.00065],[B+H*.58,half],[B+H*.72,half*.982],[R-depth*1.5,crown+(half-crown)*.55],
    [R-depth,crown]]
  lathe([...side.map(([r,z])=>[r,-z]),...side.slice().reverse()],.014)
  // The tire can also be inspected off its rim. Turn back along the inner liner.
  lathe([[B,bead],[B,bead-.009],[B+.5*H,half-.01],[R-depth-.014,crown-.009],
    [R-depth-.014,-crown+.009],[B+.5*H,-half+.01],[B,-bead+.009],[B,-bead]],.009)
  function rib(center,width,drop=0){
    const top=R-drop
    lathe([[R-depth-.0006,center-width],[top-.0007,center-width+.0008],
      [top,center-width+.002],[top,center+width-.002],
      [top-.0007,center+width-.0008],[R-depth-.0006,center+width]],.020)
  }
  if(slick)rib(0,crown)
  else{
    const gap=(at ? .025:.017)*crown
    rib(0,crown*(at ? .155:.18)-gap)
    // Slanted, stepped shoulder blocks. A continuous land between channels
    // on road tires and open, alternating blocks on all-terrain tires.
    const n=low?(at?24:28):(at?50:64)
    const pitch=tau/n
    function blocks(s,z0,z1,stagger,sweep,outer){
      for(let i=0;i<n;i++){
        const a=(i+stagger)*pitch,span=pitch*(at ? .79:sport ? .935:.902)
        const b=a+sweep*pitch
        const d=outer?(at?(i%2 ? .004:.0015):.002):0
        const r0=R-(outer ? .0006:0)
        const start=positions.length/3
        for(const floor of [true,false]){
          for(const [angle,z,r] of [[a,z0,r0],[a+span,z0,r0],[b+span,z1,R-d],[b,z1,R-d]])
            point(floor?R-depth-.001:r,angle,z,floor ? .009:.023)
        }
        const k=start+4
        if(s>0)quad(k,k+1,k+2,k+3)
        else quad(k,k+3,k+2,k+1)
        for(let j=0;j<4;j++){
          const u=(j+1)%4
          if(s>0)quad(start+j,start+u,k+u,k+j)
          else quad(start+u,start+j,k+j,k+u)
        }
      }
    }
    for(const s of [-1,1]){
      if(at)blocks(s,s*crown*.19,s*crown*.57,s*.25,-.32,false)
      else{
        rib(s*crown*.324,crown*.144-gap)
        if(sport)rib(s*crown*.56,crown*.092-gap,.0004)
        else blocks(s,s*crown*.485,s*crown*.656,s*.15,-.196,false)
      }
      blocks(s,s*crown*(at ? .615:.69),s*crown,s*.39,sport ? .345:at ? .21:.29,true)
    }
  }
  // Bead protector, sidewall cords and low relief size lettering.
  for(const u of [.305,.59]){
    const r=B+u*H,z=half-.0008
    lathe([[r+.0016,z-.0015],[r+.0005,z+.0008],[r-.0006,z+.0008],[r-.0017,z-.0015]],.021)
  }
  if(!low&&size){
    const scale=Math.min(.009,H*.087),base=B+.45*H
    for(const [i,ch] of [...size].entries()){
      const paths=glyphs[ch]?.split(',')??[]
      const x0=(i-size.length*.5)*scale*2.24
      for(const path of paths)for(let j=1;j<path.length;j++){
        const x=p=>x0+(p%3)*scale*.75,y=p=>base+(1-Math.floor(p/3))*scale
        const a=path[j-1],b=path[j],ang=Math.atan2(y(b)-y(a),x(b)-x(a))
        const dx=-Math.sin(ang)*scale*.115,dy=Math.cos(ang)*scale*.115
        const start=positions.length/3
        for(const [p,s] of [[a,-1],[b,-1],[b,1],[a,1]])
          point(y(p)+s*dy,Math.PI/2-(x(p)+s*dx)/base,half,.043)
        quad(start,start+1,start+2,start+3)
      }
    }
  }
  const geo=new T.BufferGeometry()
  geo.setIndex(indices)
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geo.computeVertexNormals()
  return geo
}

// Castings merge their parts in world space. Preserve the molded colors,
// and rotate the marked sidewall outboard without reversing its lettering.
export function addFactoryTire(wheel,hub,side,axle,tread,low){
  const tire=tireGeometry({...axle,tread,low})
  if(side<0)tire.rotateY(Math.PI)
  wheel.parts.push(tire.translate(...hub))
}

export function factoryTire(options){
  const {size='',tread='touring'}=options
  const mesh=new T.Mesh(tireGeometry(options),new T.MeshStandardMaterial({vertexColors:true,roughness:.89}))
  mesh.name=(size+' '+tread+' tire').trim()
  return mesh
}
