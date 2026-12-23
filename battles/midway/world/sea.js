/* ミッドウェーの海面。環礁の浅瀬は航空写真の色を使い、礁に白波を立てる */
import { createCampaignSea } from '../../../shared/world/sea.js';
import { uniforms } from '../../../shared/world/uniforms.js';

/** sL: 海岸までの距離, wz: 地形の大きさと距離の倍率, lC: 地形の色 */
export const createMidwaySea = () =>
  createCampaignSea({
    uniforms: { sL: uniforms.coastShore, wz: uniforms.coastScale, lC: uniforms.coastColor },
    header: 'uniform sampler2D sL,lC;uniform vec2 wz;\n',
    color: /* glsl */ `
      vec2 c = vec2(mp.x / wz.x + .5, .5 + mp.y / wz.x);
      float sd = -900.;
      if (all(greaterThan(c, vec2(.004))) && all(lessThan(c, vec2(.996)))) sd = (texture2D(sL, c).r * 255. - 127.5) * wz.y;
      float n1 = fbm(mp * .011);
      float k = smoothstep(-210., 4., sd + (n1 - .5) * 130.);
      wc = mix(deep * 1.25 + vec3(0., .012, .012) * uF, vec3(.085, .30, .27) * uF, k * k) * (.75 + .5 * n0);
      if (sd > -899.) {
        vec3 q = texture2D(lC, c).rgb;
        float br = smoothstep(.48, .62, q.r);
        wc = mix(deep * 1.2, q * .72 * uF, smoothstep(0., .06, min(min(c.x, 1. - c.x), min(c.y, 1. - c.y)))) * (.86 + .28 * n0);
        foam = br * smoothstep(.35, .75, fbm(mp * .02 + vec2(uW * .12, uW * -.07)) + .25 * sin(uW * .9 + mp.x * .012 + mp.y * .017)) * .8;
      }
      foam = max(foam, smoothstep(-9., -1., sd + vn(mp * .25 + uW * .3) * 5.) * .35 * step(sd, 3.));`,
  });
