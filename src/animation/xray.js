import * as T from 'three'

// Leave the center of each panel clear. Stronger grazing angles pick out
// the hood, roof, wheel arches and the edges of the mechanical assemblies.
export function glassMaterial(weight, brightness = 1) {
  return new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { weight: { value: weight }, brightness: { value: brightness } },
    vertexShader: `
      #include <batching_pars_vertex>
      varying float edge;
      varying float light;
      void main() {
        #include <batching_vertex>
        #include <beginnormal_vertex>
        #include <defaultnormal_vertex>
        #include <begin_vertex>
        #include <project_vertex>
        vec4 p = mvPosition;
        vec3 n = normalize(transformedNormal);
        edge = 1.0 - abs(dot(n, normalize(-p.xyz)));
        light = 0.5 + 0.5 * dot(n, vec3(-0.36, 0.80, 0.48));
      }`,
    fragmentShader: `
      uniform float weight, brightness;
      varying float edge;
      varying float light;
      void main() {
        vec3 tint = mix(vec3(0.008, 0.034, 0.071), vec3(0.24, 0.51, 0.69), light * light);
        gl_FragColor = vec4(tint * brightness, weight * (0.104 + 0.40 * edge * edge));
        #include <colorspace_fragment>
      }`,
  })
}
