import * as T from 'three'

// Face centre, top and bottom widths, height and face normal slopes, all
// in the car frame. Roll is independent of yaw on the tapered Model 3 glass.
const fit={
  juniper:   [[-.196,1.437,0],   .242,.217,.064,.340, .024,0],
  model3:    [[-.300,1.217,.008],.201,.178,.058,.290,-.131,-.047],
  models:    [[-.234,1.2,0],      .219,.219,.072,0,0,0],
  modelx:    [[-.107,1.395,0],   .219,.219,.072,0,0,0],
  cybertruck:[[-.5585,1.600,0],  .250,.248,.064,0,0,0]
}

function mirrorPane(top,bottom,height,inset){
  const a=top/2-inset,b=bottom/2-inset,h=height/2-inset,r=.012-inset
  const outline=new T.Shape()
  outline.moveTo(-b+r,-h)
  outline.lineTo(b-r,-h)
  outline.quadraticCurveTo(b,-h,b+(a-b)*r/height,-h+r)
  outline.lineTo(a-(a-b)*r/height,h-r)
  outline.quadraticCurveTo(a,h,a-r,h)
  outline.lineTo(-a+r,h)
  outline.quadraticCurveTo(-a,h,-a+(a-b)*r/height,h-r)
  outline.lineTo(-b-(a-b)*r/height,-h+r)
  outline.quadraticCurveTo(-b,-h,-b+r,-h)
  const geometry=new T.ShapeGeometry(outline,6)
  const {position,uv}=geometry.attributes
  for(let i=0;i<uv.count;i++){
    // Reflect once in the glass. The rear camera looks along +X.
    uv.setXY(i,.5-position.getX(i)/(2*a),.5+position.getY(i)/(2*h))
  }
  return geometry
}

// Only render the moving road, with a narrow rear glazing aperture and
// the tops of the rear head restraints in the foreground. On Cybertruck
// the closed tonneau blocks the optical view. There is no live feed here.
function reflection(texture){
  return new T.ShaderMaterial({
    defines:texture?{OPEN_GLASS:1}:{},
    uniforms:{road:{value:texture}},
    vertexShader:`
      varying vec2 glass;
      void main(){
        glass=uv;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      uniform sampler2D road;
      varying vec2 glass;
      float cushion(vec2 p) {
        vec2 q=abs(p)-vec2(.068,.089);
        return length(max(q,0.))+min(max(q.x,q.y),0.);
      }
      void main(){
        float u=abs(glass.x-.5)*2.,v=glass.y;
        vec3 cabin=mix(vec3(.005,.008,.012),vec3(.055,.075,.101),v);
        #ifdef OPEN_GLASS
          vec3 view=texture2D(road,glass).rgb*vec3(.62,.72,.80);
        #else
          float slat=fract((v+.023*u*u)*6.);
          float seam=1.-smoothstep(.01,.112,slat);
          vec3 view=mix(vec3(.018,.028,.038),vec3(.081,.112,.144),v);
          view*=1.-.43*seam;
        #endif
        float window=smoothstep(.052,.062,v)*(1.-smoothstep(.923,.934,v+.108*u*u));
        window*=1.-smoothstep(1.01,1.025,u+.202*v*v);
        vec3 c=mix(cabin,view,window);
        float seat=cushion(vec2(u*.5-.35,(v+.061)*.25));
        vec3 leather=mix(vec3(.009,.013,.018),vec3(.056,.068,.079),smoothstep(.008,.016,seat));
        c=mix(c,leather,1.-smoothstep(.016,.019,seat));
        c+=vec3(.015,.019,.024)*smoothstep(.34,1.1,glass.x*.48+v);
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }`
  })
}

export function createTeslaMirror(id,group){
  const [[x,y,z],top,bottom,height,yaw,pitch,roll]=fit[id]
  const inset=.004
  const aspect=(top-2*inset)/(height-2*inset)
  const target=id==='cybertruck'?null:new T.WebGLRenderTarget(512,Math.round(512/aspect))
  const rear=new T.PerspectiveCamera(18,aspect,.1,175)
  rear.position.set(x,y,z)
  rear.lookAt(22,.73,0)
  const frame=new T.Mesh(mirrorPane(top,bottom,height,0),new T.MeshBasicMaterial({color:0x11151c}))
  frame.name='Rearview mirror surround'
  const normal=new T.Vector3(1,pitch,yaw).normalize()
  const right=new T.Vector3(0,1,0).cross(normal).normalize()
  const up=normal.clone().cross(right)
  frame.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(right,up,normal))
  frame.rotateZ(roll)
  frame.position.set(x,y,z).addScaledVector(normal,.001)
  const pane=new T.Mesh(mirrorPane(top,bottom,height,inset),reflection(target?.texture))
  pane.name='Rearview glass'
  pane.position.z=.0006
  frame.add(pane)
  group.add(frame)
  let previous,trafficReady
  return {
    render(renderer,road,seconds){
      if(!target)return
      const tick=Math.floor(seconds*30)
      if(tick===previous && trafficReady===road.userData.trafficReady)return
      const output=renderer.getRenderTarget()
      try{
        renderer.setRenderTarget(target)
        renderer.render(road,rear)
        previous=tick
        trafficReady=road.userData.trafficReady
      }finally{renderer.setRenderTarget(output)}
    },
    dispose(){target?.dispose()}
  }
}
