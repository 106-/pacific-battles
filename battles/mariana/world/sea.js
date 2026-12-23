/* マリアナ沖の海面。サイパン島の西側にはサンゴ礁と浅い礁湖がある */
import { createCampaignSea } from '../../../shared/world/sea.js';
import { uniforms } from '../../../shared/world/uniforms.js';

/** sL: 海岸までの距離, wz: 地形の大きさと距離の倍率 */
export const createMarianaSea = () =>
  createCampaignSea({
    uniforms: { sL: uniforms.coastShore, wz: uniforms.coastScale },
    header: 'uniform sampler2D sL;uniform vec2 wz;\n',
    color: /* glsl */ `
      vec2 c = vec2(mp.x / wz.x + .5, .5 + mp.y / wz.x);
      float sd = -900.;
      if (all(greaterThan(c, vec2(.004))) && all(lessThan(c, vec2(.996)))) sd = (texture2D(sL, c).r * 255. - 127.5) * wz.y;
      float n1 = fbm(mp * .011), n2 = fbm(mp * .0035);
      float west = smoothstep(-1200., -2100., mp.x);
      // 礁の縁（岸から約600m）と、その内側の礁湖
      float edge = -600. + (n2 - .5) * 260.;
      float lagoon = west * smoothstep(edge - 40., edge + 60., sd);
      float k = smoothstep(-210., 4., sd + (n1 - .5) * 130.);
      wc = mix(deep * 1.25 + vec3(0., .012, .012) * uF, vec3(.085, .30, .27) * uF, max(k * k, lagoon * .8)) * (.75 + .5 * n0);
      wc = mix(wc, vec3(.17, .21, .15) * uF, lagoon * smoothstep(.52, .68, fbm(mp * .019)) * .6);
      float reef = west * smoothstep(edge - 26., edge, sd) * smoothstep(edge + 44., edge + 8., sd);
      foam = smoothstep(-9., -1., sd + vn(mp * .25 + uW * .3) * 5.) * .35 * step(sd, 3.);
      foam = max(foam, reef * smoothstep(.36, .7, vn(mp * .055 + uW * .16)) * .75);`,
  });
