import * as T from 'three'

// Keep flat surfaces almost clear. Compute the rim per pixel so even large
// panels show the silhouette without tinting everything behind the panel.
export function glassMaterial(weight, brightness = 1, fade = { value: [1, 0] }) {
  return new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { weight: { value: weight }, brightness: { value: brightness }, fade },
    vertexShader: `
      #include <batching_pars_vertex>
      #include <morphtarget_pars_vertex>
      varying vec3 viewNormal, toEye;
      void main() {
        #include <batching_vertex>
        #include <beginnormal_vertex>
        #include <morphinstance_vertex>
        #include <morphnormal_vertex>
        #include <defaultnormal_vertex>
        #include <begin_vertex>
        #include <morphtarget_vertex>
        #include <project_vertex>
        // The active opaque parts have already written depth. Composite
        // glass only into the remaining pixels, even through many layers.
        gl_Position.z = gl_Position.w;
        viewNormal = transformedNormal;
        toEye = -mvPosition.xyz;
      }`,
    fragmentShader: `
      uniform float weight, brightness;
      uniform vec2 fade;
      varying vec3 viewNormal, toEye;
      void main() {
        vec3 n = normalize(viewNormal);
        float edge = 1.0 - abs(dot(n, normalize(toEye)));
        float light = 0.5 + 0.5 * dot(n, vec3(-0.36, 0.80, 0.48));
        vec3 tint = mix(vec3(0.024, 0.062, 0.108), vec3(0.54, 0.72, 0.83), light * light);
        float rim = edge * edge * edge;
        float alpha = weight * (0.032 + 0.41 * rim);
        gl_FragColor = vec4(tint * brightness, min(1.0, alpha * fade.x + fade.y));
        #include <colorspace_fragment>
      }`,
  })
}

// Full-car cutaways use fixed translucent materials, unlike part inspection.
// Scale their authored opacity only while the phone slider controls them.
export function wholeCarFade(...materials) {
  const original=materials.map(m=>m.opacity)
  let last
  return ({mobile,mode,xray,context,transparency,film})=>{
    const value=mobile && !film && mode==='all' && xray && !context ? transparency : undefined
    if(value===last)return
    last=value
    materials.forEach((material,i)=>{
      const base=original[i]
      material.opacity=value===undefined ? base : value<75
        ? base ** (value/75) : base*(100-value)/25
    })
  }
}
