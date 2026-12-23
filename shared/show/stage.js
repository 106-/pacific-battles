/* 舞台。場面ごとに three.js のグループを分け、映すものだけを表示する */
export const scene = new THREE.Scene();

/** {名前: グループ} */
export const stages = {};

export function createStages(names) {
  for (const name of names) {
    stages[name] = new THREE.Group();
    scene.add(stages[name]);
  }
}

const frameTasks = [];

/** その舞台を映しているあいだ、毎フレーム update(time) を呼ぶ。照明を決めたあとに実行される */
export const onStageFrame = (stage, update) => frameTasks.push({ stage, update });

export function runFrameTasks(time, currentStage) {
  for (const { stage, update } of frameTasks) if (stage === currentStage) update(time);
}
