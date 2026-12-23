/* 真珠湾の朝の空 */
import { createSky } from '../../../shared/world/sky.js';
import { uniforms } from '../../../shared/world/uniforms.js';

export const createMorningSky = () =>
  createSky(
    '#define SUN_DISC 14.\nuniform vec3 sunW,fogC;',
    /* glsl */ `
  void main() {
    vec3 d = normalize(vD);
    float h = max(d.y, 0.), s = max(dot(d, sunW), 0.);
    vec3 c = mix(fogC, vec3(.17, .36, .60), pow(smoothstep(0., .62, h), .55));
    c = mix(c, vec3(.085, .20, .40), smoothstep(.35, 1., h));
    c += vec3(1., .72, .42) * (pow(s, 7.) * .20 + pow(s, 60.) * .35) + vec3(1., .9, .7) * pow(s, 1800.) * SUN_DISC;
    if (d.y > .012) {
      vec2 q = d.xz / (d.y + .09) * 1.5;
      float n = fbm(q * 1.6 + 3.) * .65 + fbm(q * 4.7) * .35;
      float cl = smoothstep(.50, .74, n) * smoothstep(.012, .12, d.y) * .62;
      c = mix(c, vec3(.93, .90, .86) * (.86 + .35 * pow(s, 4.)), cl);
    }
    if (d.y < 0.) c = mix(fogC, vec3(.06, .13, .15), smoothstep(0., -.12, d.y));
    gl_FragColor = vec4(c, 1.);
  }
`,
    { sunW: uniforms.sunInWorld, fogC: uniforms.fogColor },
  );
