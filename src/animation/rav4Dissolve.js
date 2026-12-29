import { FramebufferTexture, Mesh, PlaneGeometry, ShaderMaterial } from 'three'

// Copy only during a dissolve. Both passes use the same camera, time and
// panel pose. The captured pixels are already tone-mapped display colours.
// Capturing the opaque X-ray pass also preserves the transparent page behind
// the painted car. No render target depth, GPU readback or frame history.
export function createDissolve(renderer, scene) {
  const image = { value: null }, opacity = { value: 0 }
  const layer = new Mesh(new PlaneGeometry(2, 2), new ShaderMaterial({
    depthWrite: false, depthTest: false, transparent: true, toneMapped: false,
    uniforms: { image, opacity },
    vertexShader: `
      varying vec2 tex;
      void main() {
        tex = uv;
        gl_Position = vec4(position.xy, 0.0, 1.0);
      }`,
    fragmentShader: `
      uniform sampler2D image;
      uniform float opacity;
      varying vec2 tex;
      void main() {
        gl_FragColor = vec4(texture2D(image, tex).rgb, opacity);
      }`,
  }))
  layer.name = 'Documentary dissolve'
  layer.visible = layer.frustumCulled = false
  layer.renderOrder = 10000
  scene.add(layer)

  function capture(weight) {
    const { width, height } = renderer.domElement
    const size = image.value?.image
    if (size?.width !== width || size?.height !== height) {
      image.value?.dispose()
      image.value = new FramebufferTexture(width, height)
    }
    renderer.copyFramebufferToTexture(image.value)
    opacity.value = weight
    layer.visible = true
  }
  function dispose() {
    image.value?.dispose()
    layer.material.dispose()
    layer.geometry.dispose()
  }
  return { capture, clear() { layer.visible = false }, dispose }
}
