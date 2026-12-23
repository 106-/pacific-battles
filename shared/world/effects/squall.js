/* スコール：雲底から海面へ落ちる雨の幕 */
import { NOISE_GLSL } from '../noise.js';
import { uniforms } from '../uniforms.js';
import { CYLINDER_VERTEX_GLSL } from './lights-and-fire.js';

export function addSquall(stage, position, radius, height) {
  const curtains = [
    [radius, 0.62],
    [radius * 0.72, 0.6],
    [radius * 0.42, 0.6],
  ];
  for (const [r, opacity] of curtains) {
    const geometry = new THREE.CylinderGeometry(r * 1.12, r, height, 48, 1, true).translate(0, height / 2, 0);
    const material = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      uniforms: { uW: uniforms.clock, fogC: uniforms.fogColor, o: { value: opacity } },
      vertexShader: CYLINDER_VERTEX_GLSL,
      fragmentShader:
        'uniform float uW,o;uniform vec3 fogC;varying vec2 v;varying vec3 n,e;' +
        NOISE_GLSL +
        /* glsl */ `
  void main() {
    float s = fbm(vec2(v.x * 46., v.y * 1.4 + uW * .55)), b = fbm(vec2(v.x * 9., 2.));
    float f = pow(abs(dot(n, e)), .8);
    float a = o * f * (.35 + .9 * s) * (.5 + .8 * b) * smoothstep(0., .05, v.y) * smoothstep(1., .45, v.y + (b - .5) * .3);
    gl_FragColor = vec4(fogC * mix(.52, .74, s), clamp(a, 0., .92));
  }
`,
    });
    const curtain = new THREE.Mesh(geometry, material);
    curtain.position.copy(position);
    curtain.renderOrder = 1.8;
    stage.add(curtain);
  }
}
