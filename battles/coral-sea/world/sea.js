/* 珊瑚海の海面。ツラギの浅瀬はエメラルド色になる */
import { createCampaignSea } from '../../../shared/world/sea.js';

/** sC, sF: 精細な地形と粗い地形の、海岸までの距離 */
export const createCoralSea = ({ tulagi, florida }) =>
  createCampaignSea({
    uniforms: { sC: { value: tulagi.shore }, sF: { value: florida.shore } },
    header: 'uniform sampler2D sC,sF;\n',
    color: /* glsl */ `
      vec2 c = vec2((mp.x + 6500.) / 13000., 1. - (6500. - mp.y) / 13000.), f = vec2((mp.x + 24000.) / 48000., 1. - (24000. - mp.y) / 48000.);
      float sd = -900.;
      if (all(greaterThan(f, vec2(.004))) && all(lessThan(f, vec2(.996)))) sd = (texture2D(sF, f).r * 255. - 127.5) * 8.;
      if (all(greaterThan(c, vec2(.003))) && all(lessThan(c, vec2(.997)))) sd = (texture2D(sC, c).r * 255. - 127.5) * 2.;
      float n1 = fbm(mp * .011);
      float k = smoothstep(-210., 4., sd + (n1 - .5) * 130.);
      wc = mix(vec3(.012, .085, .125), vec3(.09, .42, .40), k * k) * (.75 + .5 * n0);
      wc = mix(wc, vec3(.16, .20, .13), smoothstep(-70., 0., sd) * smoothstep(.5, .66, fbm(mp * .03)) * .6);
      foam = smoothstep(-9., -1., sd + vn(mp * .25 + uW * .3) * 5.) * .35 * step(sd, 3.);`,
  });
