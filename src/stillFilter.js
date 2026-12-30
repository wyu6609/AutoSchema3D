import {AlwaysDepth,DepthTexture,FramebufferTexture,LinearFilter,NoBlending,ShaderMaterial,UniformsUtils,WebGLRenderTarget} from 'three'
import {FullScreenQuad} from 'three/addons/postprocessing/Pass.js'
import {FXAAShader} from 'three/addons/shaders/FXAAShader.js'

// Smooth a finished still without multisampling the moving view. All
// textures stay on the GPU, in premultiplied display space.
export function createStillFilter(renderer){
  let texture,parked,backdrop
  const uniforms=UniformsUtils.clone(FXAAShader.uniforms)
  const quad=new FullScreenQuad(new ShaderMaterial({
    uniforms,vertexShader:FXAAShader.vertexShader,
    // Include the light CSS background when looking for silhouette edges.
    fragmentShader:FXAAShader.fragmentShader.replace(
      'return dot( Sample( tex2D, uv ).rgb,',
      'vec4 s = Sample( tex2D, uv ); return 0.9 * (1.0 - s.a) + dot( s.rgb,'),
    depthTest:false,depthWrite:false,blending:NoBlending,toneMapped:false,
  }))
  function resize(){
    const {width,height}=renderer.domElement
    if(texture?.image.width===width&&texture.image.height===height)return
    texture?.dispose()
    texture=new FramebufferTexture(width,height)
    texture.minFilter=texture.magFilter=LinearFilter
    uniforms.resolution.value.set(1/width,1/height)
  }
  function apply(){
    resize()
    renderer.copyFramebufferToTexture(texture)
    uniforms.tDiffuse.value=texture
    quad.render(renderer)
  }

  // Only a parked, firing car needs a depth cache. Occlude the animated
  // outlet with the same bumper, ground and body as the normal scene.
  function capture(scene,camera,mist){
    resize()
    const {width,height}=texture.image
    if(!parked){
      parked=new WebGLRenderTarget(width,height,{
        internalFormat:'RGBA8',colorSpace:renderer.outputColorSpace,depthTexture:new DepthTexture(width,height),
      })
      // Three r180 uses this switch for display targets. Keep the same
      // tone mapping and output transfer as the canvas, in an RGBA8 texture.
      parked.isXRRenderTarget=true
      backdrop=new FullScreenQuad(new ShaderMaterial({
        uniforms:{color:{value:null},depth:{value:null}},
        vertexShader:FXAAShader.vertexShader,
        fragmentShader:`
          varying vec2 vUv;
          uniform sampler2D color, depth;
          void main(){
            gl_FragColor = texture2D(color, vUv);
            gl_FragDepth = texture2D(depth, vUv).r;
          }`,
        depthFunc:AlwaysDepth,blending:NoBlending,toneMapped:false,
      }))
    }
    parked.setSize(width,height)
    const previous=renderer.getRenderTarget()
    mist.visible=false
    try{
      renderer.setRenderTarget(parked)
      renderer.render(scene,camera)
    }finally{
      renderer.setRenderTarget(previous)
      mist.visible=true
    }
    uniforms.tDiffuse.value=parked.texture
    quad.render(renderer)
    renderer.copyFramebufferToTexture(texture)
    backdrop.material.uniforms.color.value=texture
    backdrop.material.uniforms.depth.value=parked.depthTexture
    exhaust(camera,mist)
  }
  function exhaust(camera,mist){
    backdrop.render(renderer)
    const clear=renderer.autoClear
    renderer.autoClear=false
    try{renderer.render(mist,camera)}
    finally{renderer.autoClear=clear}
  }
  return {
    apply,capture,exhaust,
    dispose(){
      parked?.dispose()
      backdrop?.material.dispose()
      texture?.dispose()
      quad.material.dispose()
      quad.dispose()
    },
  }
}
