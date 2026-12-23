/* 真珠湾の海面。湾内の浅瀬、オアフ島の沿岸、外洋を1枚で描き分ける */
import { createSea } from '../../../shared/world/sea.js';
import { uniforms } from '../../../shared/world/uniforms.js';

/**
 * sC, sF, sI: 湾の中心・湾の周辺・島全体の、海岸までの距離の画像
 * ocean=外洋なら1, sd=海岸までの距離（陸が正）, inh=湾内なら1, foam=泡
 */
export const createHarborSea = ({ core, far, island }) =>
  createSea({
    size: 400000,
    extraUniforms: { uK: uniforms.surface, sC: { value: core }, sF: { value: far }, sI: { value: island } },
    header: 'uniform float uK;uniform sampler2D sC,sF,sI;\n',
    color: /* glsl */ `
      float ocean = uK < .5 ? 1. : 0.;
      vec2 mp = vec2(vWp.x, -vWp.z);
      if (ocean > .5) mp.x += uDrift;
      float dst = length(vViewPosition);
      float sd = -1500.;
      float isl = -1500.;
      if (ocean < .5) {
        vec2 c = vec2((mp.x + 2048.) / 4096., 1. - (1648. - mp.y) / 4096.), f = vec2((mp.x + 5120.) / 10240., 1. - (4520. - mp.y) / 10240.), i = vec2((mp.x + 41000.) / 76800., 1. - (45000. - mp.y) / 76800.);
        if (all(greaterThan(i, vec2(.002))) && all(lessThan(i, vec2(.998)))) {
          isl = (texture2D(sI, i).r * 255. - 127.5) * 12.;
          sd = isl;
        }
        if (all(greaterThan(f, vec2(.004))) && all(lessThan(f, vec2(.996)))) sd = (texture2D(sF, f).r * 255. - 127.5) * 2.;
        if (all(greaterThan(c, vec2(.003))) && all(lessThan(c, vec2(.997)))) {
          float q = texture2D(sC, c).r * 255. - 127.5;
          sd = q;
          if (q > 7.) discard;
        }
      }
      float inh = (ocean < .5 && abs(mp.x) < 5200. && mp.y > -4700. && mp.y < 4600.) ? 1. : 0.;
      inh *= smoothstep(-4900., -4000., mp.y);
      float n0 = fbm(mp * .0035 + uW * .004), n1 = fbm(mp * .018);
      vec3 deep = mix(vec3(.010, .060, .115), vec3(.020, .085, .088), inh), shal = mix(vec3(.055, .30, .30), vec3(.085, .17, .125), inh);
      float k = mix(smoothstep(-900., -60., sd + (n0 - .5) * 700.), smoothstep(-95., 2., sd + (n1 - .5) * 55.), inh) * (1. - ocean);
      vec3 wc = mix(deep, shal, k * k) * (.75 + .5 * n0);
      float foam = smoothstep(-9., -1., sd + vn(mp * .25 + uW * .3) * 5.) * mix(.75, .16, inh) * step(sd, 3.);
      if (ocean > .5) {
        vec2 fq = vec2(mp.x * .8 - mp.y * .6, mp.x * .6 + mp.y * .8);
        float gust = smoothstep(.42, .72, fbm(mp * .004 + uW * .01));
        float cap = smoothstep(.66, .80, vn(fq * vec2(.055, .16) + uW * vec2(.35, .1)) * .6 + vn(fq * vec2(.21, .55) + uW * .3) * .4) * (.25 + .75 * vn(fq * 1.1)) * (.3 + .7 * gust);
        foam = cap * .62 * (1. - smoothstep(900., 4200., dst));
      }
      diffuseColor.rgb = mix(wc, vec3(.62, .68, .68), clamp(foam, 0., 1.));`,
    roughness: 'mix(.24, .46, smoothstep(200., 6000., dst)) + foam * .5',
    specular: '.30',
    slope: 'wg(mp, uW, dst) * mix(1., 2.2, ocean)',
  });
