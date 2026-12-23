/* 湾内の米艦隊と、各艦の被害 */
import { DEG, pos, smoothstep } from '../../../shared/math.js';
import { addBlast, explode } from '../../../shared/show/attacks.js';
import { addWake, path, poses } from '../../../shared/show/ships.js';
import { stages } from '../../../shared/show/stage.js';
import { addSplash } from '../../../shared/world/effects/smoke-and-water.js';
import {
  alongPier,
  alongTenTenDock,
  DRY_DOCK_HEADING,
  FLOATING_DOCK,
  fromFordIsland,
  inDryDock,
} from '../geography.js';
import { american, moor } from '../ships.js';

/** 係留の向き（度、東が0で反時計回り） */
const SOUTHWEST = 222.1;
const NORTHEAST = 42.1;
const TEN_TEN_DOCK_HEADING = 200.2;
const PIER_HEADING = -79.6;

/** 揺れの位相が置いた順で決まるため、順序を変えると絵が変わる */
export function buildHarbor() {
  addBattleshipRow();
  addDryDocks();
  addTenTenDock();
  addWestShore();
  addNavyYard();
  addEastLoch();
  addMiddleLoch();
  addMidgetSubmarineHunt();
}

/** 横に並べてつないだ同型艦 */
function moorNest(model, [x, y], heading, count) {
  const SPACING = 12.4;
  const dx = -Math.sin(heading * DEG) * SPACING;
  const dy = Math.cos(heading * DEG) * SPACING;
  for (let i = 0; i < count; i++) moor(null, model, [x + dx * i, y + dy * i], heading);
}

/** フォード島の東岸：バトルシップ・ロウ */
function addBattleshipRow() {
  moor(
    'CA',
    'tennessee',
    fromFordIsland(-100, -600),
    SOUTHWEST,
    american({
      name: 'カリフォルニア',
      fate: '浸水し着底',
      condition: 'lost',
      poses: poses([142.6, 0, 0, 0], [144, -3, 0.2, 0], [165, -5, 1.6, -0.4], [250, -5.5, 5.2, -0.5]),
    }),
  );
  moor(
    'NEO',
    'neosho',
    fromFordIsland(140, -603),
    SOUTHWEST,
    american({
      name: '給油艦ネオショー',
      fate: '無傷で退避',
      condition: 'intact',
      length: 168,
      labelHeight: 30,
      path: [
        fromFordIsland(140, -603),
        fromFordIsland(90, -690),
        [520, -660],
        [800, -820],
        [1030, -920],
        [1290, -1085],
      ],
      pathTime: [188, 206],
    }),
  );
  moor(
    'MD',
    'colorado',
    fromFordIsland(381, -597),
    SOUTHWEST,
    american({
      name: 'メリーランド',
      fate: '爆弾2発・軽微',
      condition: 'damaged',
      poses: poses([250, 0, 0.5, -0.4], [251, 0, 0.6, -0.5]),
    }),
  );
  moor(
    'OK',
    'oklahoma',
    fromFordIsland(381, -634),
    SOUTHWEST,
    american({
      name: 'オクラホマ',
      fate: '転覆・全損',
      condition: 'lost',
      poses: poses(
        [139.6, 0, 0, 0],
        [141, -5, 0.4, 0],
        [144, -14, 1.2, 0],
        [148.5, -38, 2.6, 0],
        [152, -82, 3.4, 0],
        [155, -128, 3.6, 0],
        [158, -149, 4.2, 0],
      ),
    }),
  );
  moor(
    'TN',
    'tennessee',
    fromFordIsland(612, -597),
    SOUTHWEST,
    american({ name: 'テネシー', fate: '爆弾2発', condition: 'damaged' }),
  );
  moor(
    'WV',
    'colorado',
    fromFordIsland(612, -633),
    SOUTHWEST,
    american({
      name: 'ウェストバージニア',
      fate: '着底',
      condition: 'lost',
      poses: poses(
        [140.8, 0, 0, 0],
        [143, -8, 0.6, 0],
        [148, -17, 2, 0],
        [156, -11, 4, 0],
        [166, -4, 5.4, 0],
        [250, -3, 5.6, 0],
      ),
    }),
  );
  moor(
    'AZ',
    ['arizonaMain', 'arizonaFore'],
    fromFordIsland(842, -600),
    SOUTHWEST,
    american({
      name: 'アリゾナ',
      fate: '爆沈・全損',
      condition: 'lost',
      poses: poses(
        [172, 0, 0, 0],
        [172.5, 1, -1.2, 0.6],
        [175, -1.5, 2.6, -0.8],
        [180, -1, 5.6, -1.3],
        [186, -0.6, 6.9, -1.2],
      ),
      /** 前部が折れて沈む */
      onUpdate(time) {
        const fore = this.parts[1];
        const progress = smoothstep(172.6, 177, time);
        fore.position.set(progress * 7, progress * 2, 0);
        fore.rotation.z = -0.62 * progress;
      },
    }),
  );
  moor(
    'VES',
    'vestal',
    fromFordIsland(842, -631),
    NORTHEAST,
    american({
      name: '工作艦ヴェスタル',
      fate: '損傷・自力で離脱',
      condition: 'damaged',
      length: 142,
      labelHeight: 36,
      poses: poses([172, 0, 0, 0], [190, 2, 0.8, 0]),
      path: [
        fromFordIsland(842, -631),
        fromFordIsland(930, -700),
        fromFordIsland(1120, -740),
        [1690, 420],
        [1830, 640],
      ],
      pathTime: [187, 205],
    }),
  );

  addWake(
    moor(
      'NV',
      'nevada',
      fromFordIsland(1090, -588),
      SOUTHWEST,
      american({
        name: 'ネバダ',
        fate: '座礁・大破',
        condition: 'lost',
        poses: poses(
          [144.5, 0, 0, 0],
          [147, 3, 0.4, -0.3],
          [215, 2, 0.8, -0.4],
          [222, 2.5, 1.6, -0.9],
          [226, 3, 2.6, -1.1],
        ),
        path: [
          fromFordIsland(1090, -588),
          fromFordIsland(1010, -668),
          fromFordIsland(842, -752),
          fromFordIsland(612, -770),
          fromFordIsland(381, -768),
          fromFordIsland(-100, -765),
          [130, -890],
          [-170, -1115],
          [-420, -1330],
          [-612, -1470],
        ],
        pathTime: [201, 224],
      }),
    ),
    178,
    32,
  );
}

/** 乾ドックと浮きドック */
function addDryDocks() {
  moor(
    'PA',
    'pennsylvania',
    inDryDock(101, 0),
    DRY_DOCK_HEADING,
    american({ name: 'ペンシルベニア', fate: '爆弾1発・旗艦', condition: 'damaged', lift: -2.4 }),
  );
  moor('DOW', 'destroyer', inDryDock(251, -8), DRY_DOCK_HEADING, {
    side: 'us',
    name: 'ダウンズ',
    fate: '大破',
    condition: 'lost',
    length: 104,
    labelHeight: 24,
    lift: -7.6,
  });
  moor('CAS', 'destroyer', inDryDock(251, 8), DRY_DOCK_HEADING, {
    side: 'us',
    name: 'カッシン',
    fate: '大破',
    condition: 'lost',
    length: 104,
    labelHeight: 24,
    lift: -7.6,
    poses: poses([233, 0, 0, 0], [238, 17, 0.4, 0]),
  });
  moor(null, 'floatdock', FLOATING_DOCK, DRY_DOCK_HEADING, { lift: -0.4 });
  moor('SHAW', ['shawAft', 'shawBow'], FLOATING_DOCK, DRY_DOCK_HEADING, {
    side: 'us',
    name: 'ショー',
    fate: '艦首切断',
    condition: 'lost',
    length: 104,
    labelHeight: 26,
    lift: 4.4,
    poses: poses([240, 0, 0, 0], [242, -3, 1.6, -1], [250, -6, 3.4, -2]),
    /** 艦首が吹き飛ぶ */
    onUpdate(time) {
      this.parts[1].visible = time < 240.12;
    },
  });
}

/** 工廠の1010ドック */
function addTenTenDock() {
  moor(
    'HEL',
    'brooklyn',
    alongTenTenDock(240, 12.5),
    TEN_TEN_DOCK_HEADING,
    american({
      name: 'ヘレナ',
      fate: '雷撃で損傷',
      condition: 'damaged',
      labelHeight: 40,
      poses: poses([121.6, 0, 0, 0], [124, 3, 0.8, 0]),
    }),
  );
  moor('OGL', 'oglala', alongTenTenDock(235, 31), TEN_TEN_DOCK_HEADING, {
    side: 'us',
    name: 'オグララ',
    fate: '転覆',
    condition: 'lost',
    length: 118,
    labelHeight: 32,
    poses: poses([121.8, 0, 0, 0], [130, -4, 0.5, 0], [215, -11, 1.6, 0], [250, -32, 2.6, 0], [262, -84, 4.4, 0]),
    path: [alongTenTenDock(235, 31), alongTenTenDock(160, 40), alongTenTenDock(76, 32), alongTenTenDock(66, 16)],
    pathTime: [205, 240],
    /** 曳かれて動くので、向きは変わらない */
    onUpdate() {
      this.node.rotation.y = this.heading * DEG;
    },
  });
}

/** フォード島の西岸 */
function addWestShore() {
  moor(
    'UT',
    'utah',
    fromFordIsland(172, 565),
    NORTHEAST,
    american({
      name: '標的艦ユタ',
      fate: '転覆・全損',
      condition: 'lost',
      length: 159,
      labelHeight: 36,
      poses: poses([115.2, 0, 0, 0], [117, -9, 0.5, 0], [120.5, -34, 2, 0], [124.5, -96, 3.2, 0], [128, -163, 3.4, 0]),
    }),
  );
  moor(
    'TAN',
    'cargo',
    fromFordIsland(-60, 563),
    NORTHEAST,
    american({ name: '水上機母艦タンジール', length: 150, labelHeight: 34 }),
  );
  moor(
    'RAL',
    'omaha',
    fromFordIsland(400, 560),
    NORTHEAST,
    american({
      name: 'ローリー',
      fate: '雷撃で損傷',
      condition: 'damaged',
      length: 169,
      labelHeight: 40,
      poses: poses([117, 0, 0, 0], [121, -6, 1.2, 0], [250, -4, 1.5, 0]),
    }),
  );
  moor(
    'DET',
    'omaha',
    fromFordIsland(610, 560),
    NORTHEAST,
    american({ name: 'デトロイト', length: 169, labelHeight: 40 }),
  );
}

/** 工廠の桟橋と潜水艦基地 */
function addNavyYard() {
  moor('HON', 'brooklyn', alongPier(0, 110, -36), PIER_HEADING, american({ name: 'ホノルル', labelHeight: 38 }));
  moor(
    'STL',
    'brooklyn',
    alongPier(0, 112, -15),
    PIER_HEADING + 180,
    american({ name: 'セントルイス', labelHeight: 38 }),
  );
  moor(null, 'destroyer1', alongPier(0, 90, 40), PIER_HEADING + 180);
  moor(
    'NOR',
    'neworleans',
    alongPier(1, 115, -36),
    PIER_HEADING,
    american({ name: 'ニューオーリンズ', labelHeight: 38 }),
  );
  moor(
    'SFR',
    'neworleans',
    alongPier(1, 120, 36),
    PIER_HEADING + 180,
    american({ name: 'サンフランシスコ', labelHeight: 38 }),
  );
  moor(null, 'fourstack', alongPier(2, 60, -41), PIER_HEADING);
  moor(null, 'fourstack', alongPier(2, 62, -31), PIER_HEADING);
  moor(null, 'destroyer', alongPier(2, 64, -20), PIER_HEADING);
  moor(null, 'tender', alongPier(2, 100, 36), PIER_HEADING + 180);
  for (let i = 0; i < 4; i++)
    moor(null, 'submarine', [1418.6 + i * 95 + (i % 2 ? 12.935 : -12.935), -848.93 - i * 22], 84.3);
  moor(null, 'tender', [1640, -968], 171);
  moor(null, 'cargo', [1520, -1196], 176);
}

/** 東入江の駆逐艦隊 */
function addEastLoch() {
  moor('DOB', 'tender', [930, 1090], 48);
  moorNest('destroyer', [920, 1102], 48, 5);
  moor('WHI', 'tender', [330, 1430], 52);
  moorNest('destroyer', [318, 1441], 52, 4);
  moorNest('destroyer', [-60, 1235], 60, 3);
  moorNest('destroyer1', [720, 1500], 45, 3);
  moorNest('fourstack', [1400, 960], 50, 2);
  moor(null, 'destroyer1', [1120, 1390], 48);
  moor('PHO', 'brooklyn', [1690, 840], 52, american({ name: 'フェニックス', labelHeight: 38 }));
  moor('SOL', 'solace', [1440, 600], 50, american({ name: '病院船ソレース', length: 125, labelHeight: 36 }));
  moorNest('destroyer', [200, 1180], 58, 1);
}

/** 中央入江 */
function addMiddleLoch() {
  moor(
    'CUR',
    'curtiss',
    [-1450, 400],
    100,
    american({ name: 'カーティス', fate: '爆弾と体当たりで損傷', condition: 'damaged', length: 161, labelHeight: 40 }),
  );
  moor(null, 'tender', [-1640, 650], 70);
  moorNest('fourstack', [-1800, 1010], 72, 4);
  moorNest('fourstack', [-1900, 1420], 72, 4);
}

/** 湾内に入った特殊潜航艇と、向かう駆逐艦 */
function addMidgetSubmarineHunt() {
  const stage = stages.harbor;
  addWake(
    moor('HLM', 'destroyer1', [-1220, 330], -100, {
      side: 'us',
      name: 'ヘルム',
      length: 104,
      labelHeight: 22,
      path: path([-1300, 400], [-1180, 0], [-1130, -600], [-1040, -1250], [-920, -1900], [-900, -2400], [-1110, -3000]),
      pathTime: [176, 200],
      steady: true,
    }),
    104,
    10.9,
  );
  addWake(
    moor('MON', 'destroyer', [-90, 1165], 200, {
      side: 'us',
      name: 'モナハン',
      length: 104,
      labelHeight: 24,
      path: path(
        [-90, 1165],
        [-150, 940],
        [-260, 735],
        [-469, 519],
        [-692, 330],
        [-900, 322],
        [-1130, 330],
        [-1230, 100],
        [-1190, -300],
        [-1120, -900],
      ),
      pathTime: [185.5, 207.5],
    }),
    104,
    10.9,
  );
  moor('midget2', 'midget', [-1130, 330], 200, {
    side: 'jp',
    name: '特殊潜航艇',
    length: 24,
    labelHeight: 9,
    lift: 0.4,
    poses: poses([186, 0, 9, 0], [191, 0, 0.4, 0], [196.8, 0, 0.4, 0], [198.5, 30, 9, -20]),
  });

  addSplash(stage, pos(-1130, 328, 0), 197.4, 34, 0.6);
  explode(stage, pos(-1130, 328, 0), 197.4, 0.3);
  addSplash(stage, pos(-1175, 262, 0), 198.5, 75, 1);
  addBlast(stage, pos(-1175, 262), 198.5, 1, true);
}
