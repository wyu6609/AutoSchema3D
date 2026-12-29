import * as T from 'three'

const {smoothstep}=T.MathUtils

// The Model Y has the circuit board and processors in its model. Other
// Teslas use a schematic insert. These are signal paths, not wiring looms
// or measurements of the hardware on any particular production vehicle.
export function createTeslaCompute(stations,center,hasBoard){
  const group=new T.Group()
  group.name='Camera signals and AI computer'
  const bus=new T.Group(),board=new T.Group()
  group.add(bus,board)
  board.position.copy(center)
  const clock={value:0},alpha={value:0}
  const streams=new T.ShaderMaterial({
    transparent:true,depthWrite:false,depthTest:false,toneMapped:false,
    uniforms:{clock,alpha},
    vertexShader:`
      varying float s;
      void main(){s=uv.x;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
    `,
    fragmentShader:`
      varying float s;
      uniform float clock,alpha;
      void main(){
        float wave=fract(2.*s-clock*1.52);
        float pulse=smoothstep(.5,.95,wave);
        vec3 signal=mix(vec3(.01,.34,.95),vec3(.35,1.,1.),pulse);
        gl_FragColor=vec4(signal,alpha*(.6+.4*pulse));
      }`
  })
  const bead=new T.SphereGeometry(.029,10,8)
  const light=new T.MeshBasicMaterial({color:0x07e6ff,transparent:true,depthTest:false,depthWrite:false,toneMapped:false})
  const feeds=stations.map(({position:p},i)=>{
    const a=p.clone().lerp(center,.35),b=p.clone().lerp(center,.72)
    a.y+=.19
    b.y+=.25
    b.z+=Math.sign(p.z)*.066
    const curve=new T.CatmullRomCurve3([p,a,b,center])
    const signal=new T.Mesh(new T.TubeGeometry(curve,30,.009,6,false),streams)
    const packet=new T.Mesh(bead,light)
    signal.renderOrder=41
    packet.renderOrder=42
    bus.add(signal,packet)
    return {curve,packet,delay:i*.125}
  })

  // One instanced draw for the inset, including fine contacts and traces.
  const blocks=[]
  const block=(color,x,y,z,w,h,d)=>blocks.push([color,x,y,z,w,h,d])
  if(!hasBoard){
    block(0x33455b,0,-.028,0,.178,.031,.358)
    block(0x0a5671,0,-.013,0,.162,.009,.345)
    for(const k of [-1,1]){
      block(0x536a7b,.083*k,-.015,0,.006,.034,.356)
      block(0x6f8297,0,-.017,.175*k,.177,.034,.006)
      for(let i=0;i<14;i++){
        block(0xa9b5bf,.061*k,-.004,.022*(i-6.5),.021,.007,.013)
        block(0x172530,.061*k,-.001,.022*(i-6.5),.018,.007,.01)
      }
    }
  }
  for(const k of [-1,1]){
    const z=k*.068
    if(!hasBoard)block(0xc7d3e3,0,-.003,z,.063,.01,.063)
    block(0x025a9b,0,.003,z,.055,.003,.055)
    block(0x04243c,0,.005,z,.048,.003,.048)
    for(let j=-4;j<=4;j++){
      block(0x33b4e7,.004*j,.002,k*.019,.001,.001,.036)
      for(const side of [-1,1]){
        block(0xeac684,side*.032,.002,z+.005*j,.006,.001,.002)
        block(0xeac684,.005*j,.002,z+side*.032,.002,.001,.006)
      }
    }
  }
  const substrate=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({roughness:.48,metalness:.36}),blocks.length)
  blocks.forEach(([c,x,y,z,w,h,d],i)=>{
    substrate.setMatrixAt(i,new T.Matrix4().makeScale(w,h,d).setPosition(x,y,z))
    substrate.setColorAt(i,new T.Color(c))
  })
  board.add(substrate)

  // Two etched dies read from the final camera without any HTML labels.
  const etching=new T.MeshBasicMaterial({color:0x70e6ff,toneMapped:false})
  const glyph=new T.Shape()
  for(const [x,y] of [[0,0],[.42,1],[.64,1],[1.04,0],[.81,0],[.72,.23],[.31,.23],[.22,0]])glyph.lineTo(x,y)
  const hole=new T.Path()
  hole.moveTo(.38,.42);hole.lineTo(.51,.78);hole.lineTo(.65,.42)
  glyph.holes.push(hole)
  const bar=new T.Shape()
  bar.moveTo(1.18,0);bar.lineTo(1.4,0);bar.lineTo(1.4,1);bar.lineTo(1.18,1)
  const lettering=new T.ShapeGeometry([glyph,bar]).center()
  for(const k of [-1,1]){
    const mark=new T.Mesh(lettering,etching)
    mark.scale.setScalar(.021)
    mark.rotation.set(-Math.PI/2,Math.PI/2,0,'YXZ')
    mark.position.set(0,.007,k*.068)
    board.add(mark)
  }
  const pulse=new T.Mesh(new T.BoxGeometry(.039,.002,.004),etching)
  board.add(pulse)
  function update(t){
    clock.value=t
    light.opacity=alpha.value=smoothstep(t,5.85,6.55)-smoothstep(t,8.05,8.72)
    bus.visible=alpha.value>0
    if(bus.visible)for(const {curve,packet,delay} of feeds){
      curve.getPointAt((t*.76+delay)%1,packet.position)
    }
    pulse.position.set(0,.003,((t*1.6)%1-.5)*.064)
    etching.color.setRGB(.26+.21*Math.sin(t*6),.9,1)
  }
  return {group,update}
}
