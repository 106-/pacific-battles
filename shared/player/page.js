/* 再生画面のHTML。文言は battles/<作品>/page.js から入れる */

const button = (id, text, attributes = '') => `<button id="${id}" ${attributes}>${text}</button>`;
const allBattlesLink = '<a class="nav" href="#/">作品一覧</a>';

const intro = (page) => `
  <main id="intro">
    <div>
      <h1>${page.title}</h1>
      <p id="ld">${page.lead}</p>
      <div id="load">
        <p id="lt">準備しています</p>
        <div id="tr"><div id="bar"></div></div>
      </div>
      ${button('go', '準備中', 'disabled')}
      ${allBattlesLink}
      <p id="nt">${page.note}</p>
    </div>
  </main>`;

const closeButton = `
  <a id="close" href="#/" aria-label="作品一覧に戻る" title="作品一覧に戻る">
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg>
  </a>`;

/** 日時、出来事、位置図、章の題、字幕 */
const overlays = (page) => `
  <header id="top">
    <p id="dt">${page.firstClock.date}</p>
    <p id="ck">${page.firstClock.clock}</p>
    <div id="ev" aria-live="polite"></div>
  </header>
  <figure id="mapw" hidden>
    <canvas id="map" width="480" height="${page.hasTacticalMap ? 424 : 480}"></canvas>
    ${page.hasTacticalMap ? '<canvas id="tac" width="480" height="300"></canvas>' : ''}
    <figcaption>${page.mapNote}</figcaption>
  </figure>
  <section id="card">
    <h2 id="ct"></h2>
    <p id="cs"></p>
  </section>
  <p id="cap" hidden></p>`;

const playIcon = `
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path class="a" d="M7 4l13 8-13 8z"/>
    <path class="b" d="M6 4h4v16H6zM14 4h4v16h-4z"/>
  </svg>`;

const controls = (page) => `
  <nav id="ui" aria-label="再生操作">
    <div id="line">
      <input id="seek" type="range" min="0" step="0.1" value="0" aria-label="再生位置">
      <div id="chs"></div>
    </div>
    <div id="btns">
      ${button('pp', playIcon, 'aria-label="再生"')}
      <span id="tm">0:00 / ${page.length}</span>
      ${button('mn', '章を選ぶ')}
      ${button('sp', '1倍速')}
      ${button('lbtn', '名称', 'aria-pressed="true"')}
      ${button('snd', '音', 'aria-pressed="true"')}
      ${button('vo', '読み上げ', 'aria-pressed="true"')}
      ${button('back', '番組カメラに戻る', 'hidden')}
      ${button('zu', page.guideButton, page.guideLabel ? `aria-label="${page.guideLabel}"` : '')}
    </div>
  </nav>`;

const chapterMenu = `
  <aside id="menu" hidden>
    <div class="hd">
      <h3>章を選ぶ</h3>
      ${button('mclose', '閉じる')}
    </div>
    <div id="chl"></div>
  </aside>`;

const shipGuide = (page) => `
  <aside id="info" hidden>
    <h3 id="in"></h3>
    <p id="is"></p>
    <p id="id"></p>
    <p id="if"></p>
    <div id="ib">
      ${button('iprev', page.previousEntry)}
      ${button('inext', page.nextEntry)}
      ${button('ilist', '一覧')}
      ${button('iclose', '再現映像に戻る')}
    </div>
    <div id="drawer" hidden><div id="list"></div></div>
  </aside>`;

function endCard({ title, statistics, text, source, lookButton, nextBattle }) {
  const rows = statistics.map(([label, value]) => `<div><dt>${label}</dt><dd>${value}</dd></div>`);
  const nextLink = nextBattle ? `<a class="nav" href="#/${nextBattle[0]}">次の作品：${nextBattle[1]}</a>` : '';
  return `
  <section id="end" hidden>
    <div>
      <h2>${title}</h2>
      <dl>${rows.join('')}</dl>
      <p>${text}</p>
      <p id="src">${source}</p>
      ${button('again', '最初から見る')}
      ${button('look', lookButton)}
      <br>
      ${nextLink}
      ${allBattlesLink}
    </div>
  </section>`;
}

export function mountPage(id, page) {
  document.title = page.title + ' 3D再現';
  document.querySelector('meta[name=description]').content = page.description;
  document.body.dataset.battle = id;
  const html = [
    `<canvas id="gl" aria-label="${page.title}の3D再現映像"></canvas>`,
    '<div id="labels" aria-hidden="true"></div>',
    overlays(page),
    closeButton,
    controls(page),
    chapterMenu,
    shipGuide(page),
    intro(page),
    endCard(page.ending),
  ].join('');
  document.body.innerHTML = html.replace(/\n\s*/g, ''); // 改行が残ると、ボタンの間に空白が入る
}
