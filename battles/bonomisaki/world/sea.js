/* 日本近海の海面。海岸のそばだけ浅瀬の色にする */
import { createCampaignSea } from '../../../shared/world/sea.js';
import { uniforms } from '../../../shared/world/uniforms.js';

/** sL: 海岸までの距離, wz: 地形の大きさと距離の倍率 */
export const createHomeSea = () =>
  createCampaignSea({
    uniforms: { sL: uniforms.coastShore, wz: uniforms.coastScale },
    header: 'uniform sampler2D sL;uniform vec2 wz;\n',
    color: /* glsl */ `
      vec2 c = vec2(mp.x / wz.x + .5, .5 + mp.y / wz.x);
      float sd = -900.;
      if (all(greaterThan(c, vec2(.004))) && all(lessThan(c, vec2(.996)))) sd = (texture2D(sL, c).r * 255. - 127.5) * wz.y;
      float n1 = fbm(mp * .011);
      float k = smoothstep(-130., 4., sd + (n1 - .5) * 80.);
      wc = mix(deep * 1.15 + vec3(0., .012, .006) * uF, vec3(.045, .13, .115) * uF, k * k) * (.75 + .5 * n0);
      foam = smoothstep(-9., -1., sd + vn(mp * .25 + uW * .3) * 5.) * .3 * step(sd, 3.);`,
  });
