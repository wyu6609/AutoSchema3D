import { glassMaterial } from './xray.js'
import * as T from 'three'
import { wheelSections } from '../model/mechanics.js'

// These systems already have a second, articulated version in the tour.
const replaced = new Set(['suspension', 'strut', 'chassis', 'sparePan', 'brakes'])
const steerable = new Set(['Wheel hub', 'Wheel carrier', 'Hub and studs'])
// Query once per context. MAX_SAMPLES can exceed the limits of either
// attachment, and some mobile GPUs round every nonzero request up to 4x.
export function glassSampling(renderer, requested) {
  const max = renderer.capabilities?.maxSamples ?? 0
  if (!requested || max < 2) return () => 0
  const gl = renderer.getContext?.()
  let counts = [Math.min(requested, max)]
  if (gl?.getInternalformatParameter) {
    const supported = format =>
      gl.getInternalformatParameter(gl.RENDERBUFFER, format, gl.SAMPLES) ?? []
    const depth = supported(gl.DEPTH_COMPONENT24)
    counts = Array.from(supported(gl.SRGB8_ALPHA8))
      .filter(n => n >= 2 && n <= Math.min(4, max) && depth.includes(n))
      .sort((a,b) => b - a)
  }
  return pixels => {
    // Limit transient colour + depth to 16M samples across wide displays.
    const limit = 16000000 / pixels
    const best = counts.find(n => n <= requested && n <= limit)
    const smallest = counts.at(-1)
    return best ?? (smallest <= limit ? smallest : 0)
  }
}

export function createGlassCar(renderer, shell, power, chassis, profile = {}, glassFade, motion) {
  const scene = new T.Scene()
  scene.background = new T.Color(0xffffff)
  const panels = glassMaterial(.38, 1, glassFade)
  const wheels = glassMaterial(1.12, .48, glassFade)
  // The front tires are part of the steering demonstration. Keep their
  // outlines readable even when the surrounding car is completely hidden.
  const steeringWheels = glassMaterial(1.9, .32)
  const systems = glassMaterial(.85, .47, glassFade)
  const instances = []
  const assemblies = []
  const frontParts = []
  // The offscreen glass pass does not inherit canvas MSAA.
  const samplesFor = glassSampling(renderer, profile.glassSamples)
  const target = new T.WebGLRenderTarget(1, 1, { colorSpace: T.SRGBColorSpace })
  // Composite the glass and moving mechanisms with the same projection.
  const backdrop = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({
    depthWrite: false,
    uniforms: { image: { value: target.texture } },
    vertexShader: `
      varying vec2 tex;
      void main() {
        tex = uv;
        gl_Position = vec4(position.xy, -1.0, 1.0);
      }`,
    fragmentShader: `
      uniform sampler2D image;
      varying vec2 tex;
      void main() {
        gl_FragColor = texture2D(image, tex);
        #include <colorspace_fragment>
      }`,
  }))
  backdrop.name = 'Glass vehicle'
  backdrop.frustumCulled = false
  backdrop.renderOrder = -2
  let previousView

  // Snapshot the installed transforms once, including when resuming cached
  // rigs left on an exploded shot. The garage still owns its mesh buffers.
  function borrow(source, material) {
    const mesh = source.isInstancedMesh
      ? new T.InstancedMesh(source.geometry, material, source.count)
      : new T.Mesh(source.geometry, material)
    if (source.isInstancedMesh) {
      mesh.instanceMatrix.copy(source.instanceMatrix)
      instances.push(mesh)
    }
    mesh.name = source.name
    mesh.matrixAutoUpdate = false
    mesh.matrix.copy(source.matrixWorld)
    if ((material === wheels || steerable.has(source.parent.name)) && mesh.matrix.elements[12] < 0)
      frontParts.push(mesh)
    scene.add(mesh)
    return mesh
  }
  shell.frame(new T.PerspectiveCamera(), 0, 0, 1, { mode: 'all', amount: 0 })
  shell.root.updateMatrixWorld(true)
  shell.root.traverseVisible(node => {
    if (node.isMesh && !replaced.has(node.name)) {
      const proxy = borrow(node, wheelSections.has(node.name) ? wheels : panels)
      motion?.bind(node, proxy)
    }
  })

  function assembly(rig, group, brake = false) {
    const parts = []
    group.traverseVisible(node => {
      // Keep the chain rollers in place. Animated flow pulses are hidden
      // by the 'all' pose and must never be frozen into the backdrop.
      if (node.isMesh) parts.push(borrow(node, systems))
    })
    assemblies.push({ rig, group, parts, brake })
  }
  for (const rig of [power, chassis]) {
    rig.update('all', 0)
    rig.root.updateMatrixWorld(true)
    for (const group of rig.root.children) {
      if (group.name === 'Running gear') {
        for (const part of group.children) assembly(rig, part)
      } else if (group.name === 'Four-wheel disc brakes') {
        // The moving pad close-up replaces just the driver's front hub.
        for (const hub of group.children) assembly(rig, hub, hub.position.x < 0 && hub.position.z > 0)
      } else if (group.visible) assembly(rig, group)
    }
  }

  // Compute the bind pose once in each knuckle's local coordinates. The
  // steering solver works in millimetres, the shell in metres, and the two
  // sides have mirrored hubs. Use the actual matrices for all three.
  const corners = chassis.root.getObjectsByProperty('name', 'Steering knuckle').map(knuckle => {
    const inverse = knuckle.matrixWorld.clone().invert()
    const parts = frontParts
      .filter(mesh => mesh.matrix.elements[14] * knuckle.matrixWorld.elements[14] > 0)
      .map(mesh => ({
        mesh, material: mesh.material, rest: mesh.matrix.clone(),
        local: new T.Matrix4().multiplyMatrices(inverse, mesh.matrix),
      }))
    return { knuckle, parts }
  })

  function steer(active) {
    for (const { knuckle, parts } of corners) {
      // The glass pass precedes the main pass, so refresh the solved joint
      // here rather than using its matrix from the previous frame.
      if (active) knuckle.updateWorldMatrix(true, false)
      for (const { mesh, material, rest, local } of parts) {
        if (active) mesh.matrix.multiplyMatrices(knuckle.matrixWorld, local)
        else mesh.matrix.copy(rest)
        mesh.matrixWorldNeedsUpdate = true
        if (material === wheels) {
          // Composite both tires over even the densest surrounding tint.
          mesh.material = active ? steeringWheels : wheels
          mesh.renderOrder = active ? 1 : 0
        }
      }
    }
  }

  function draw(view, main, width, height) {
    const limit = renderer.capabilities?.maxTextureSize ?? 4096
    const scale = Math.min(renderer.domElement.width / width, limit / width, limit / height,
      Math.sqrt((profile.pixels ?? 2000000) / (width * height)))
    const tw = Math.max(1, Math.floor(width * scale))
    const th = Math.max(1, Math.floor(height * scale))
    if (view === 'steering' || previousView === 'steering') steer(view === 'steering')
    if (view !== previousView) {
      for (const { rig, group, parts, brake } of assemblies) {
        const active = (rig.root.visible && group.visible && group.parent.visible) || (brake && view === 'disc')
        for (const part of parts) part.visible = !active
      }
      previousView = view
    }
    // A change in sample count always coincides with setSize reallocating the buffers.
    target.samples = samplesFor(tw * th)
    target.setSize(tw, th)
    const saved = renderer.getRenderTarget()
    try {
      renderer.setRenderTarget(target)
      renderer.render(scene, main)
    } finally {
      renderer.setRenderTarget(saved)
    }
  }

  function dispose() {
    backdrop.geometry.dispose()
    backdrop.material.dispose()
    target.dispose()
    for (const mesh of instances) mesh.dispose()
    for (const material of [panels, wheels, steeringWheels, systems]) material.dispose()
    scene.clear()
  }
  return { backdrop, draw, dispose }
}
