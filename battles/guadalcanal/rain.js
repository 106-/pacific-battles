/* カメラのまわりに降る雨。カメラと一緒に動く箱の中で、線を繰り返し落とす */
import { createRandom } from '../../shared/math.js';
import { uniforms } from '../../shared/world/uniforms.js';

const COUNT = 2600;

export function addRain(stage) {
  const random = createRandom(77);
  const positions = [];
  const ends = [];
  for (let i = 0; i < COUNT; i++) {
    const drop = [random() * 260, random() * 160, random() * 260];
    for (const end of [0, 1]) {
      positions.push(...drop);
      ends.push(end);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('end', new THREE.Float32BufferAttribute(ends, 1));
  const material = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { uW: uniforms.clock },
    vertexShader: /* glsl */ `
  attribute float end;
  uniform float uW;
  varying float a;
  void main() {
    const vec3 box = vec3(260., 160., 260.);
    const vec3 fall = vec3(-26., -96., 14.);
    vec3 p = mod(position + fall * uW - cameraPosition, box) - box * .5;
    a = (1. - end * .8) * smoothstep(130., 60., length(p.xz)) * smoothstep(6., 22., length(p));
    p += cameraPosition - fall * end * .05;
    gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.);
  }
`,
    fragmentShader: 'varying float a;void main(){gl_FragColor=vec4(.16,.2,.27,a*.5);}',
  });
  const rain = new THREE.LineSegments(geometry, material);
  rain.frustumCulled = false;
  rain.renderOrder = 4;
  stage.add(rain);
}
