/* 真珠湾の世界：オアフ島と湾の地形、港湾施設、海と空 */
import { createEnvironmentBaker } from '../../../shared/world/sky.js';
import { colorTexture, dataTexture, loadImages } from '../../../shared/world/images.js';
import { stages } from '../../../shared/show/stage.js';
import { splashStyle } from '../../../shared/world/effects/smoke-and-water.js';
import { SURFACE, uniforms } from '../../../shared/world/uniforms.js';
import { images } from '../images.js';
import { addBuildings } from './buildings.js';
import { createLand } from './land.js';
import { addHarborWorks } from './harbor-works.js';
import { createHarborSea } from './sea.js';
import { createMorningSky } from './sky.js';

/** 島の全景では、山を高く見せる */
const ISLAND_RELIEF = 1.7;

export async function createWorld(renderer, onProgress) {
  splashStyle.spray = ['#b4c0c3', '#9babaf'];
  const loaded = await loadImages(images, onProgress);
  const color = (name) => colorTexture(loaded[name], renderer);
  const shore = { core: 'coreS', far: 'farS', island: 'islandS' };
  for (const name in shore) shore[name] = dataTexture(loaded[shore[name]], renderer);

  setMorningLight();
  const land = createLand(loaded, { core: color('coreC'), far: color('farC'), island: color('islandC') }, shore);
  const paintedMaterial = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9 });
  addHarborWorks(stages.harbor, paintedMaterial);
  addBuildings(stages.harbor, paintedMaterial);
  const sea = createHarborSea(shore);
  const sky = createMorningSky();
  const environment = createEnvironmentBaker(sky, renderer)();

  return {
    images: loaded,
    sea,
    sky,
    terrain: [land],
    enterStage({ surface }, time, { scene }) {
      uniforms.surface.value = SURFACE[surface];
      land.visible = surface !== 'ocean';
      land.scale.y = surface === 'chart' ? ISLAND_RELIEF : 1;
      scene.environment = environment;
    },
  };
}

/** 時刻は午前だけなので、光は変わらない */
function setMorningLight() {
  uniforms.sunInWorld.value.set(0.8, 0.4, 0.45).normalize();
  uniforms.smokeAmbient.value.set(0.3, 0.36, 0.42).multiplyScalar(0.75);
  uniforms.smokeSunlight.value.set(1.35, 1.16, 0.92);
}
