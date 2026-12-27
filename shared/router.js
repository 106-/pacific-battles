'use strict';
/* ハッシュルーティング。#/midway なら再生画面、それ以外は作品一覧。
   作品の切り替えはページの再読み込みで行い、3D・音・再生状態の後片付けはブラウザに任せる。
   一覧が一瞬見えるのを防ぐため、描画の前に走る普通の script にしている */
(() => {
  const BATTLES = [
    'pearl-harbor',
    'coral-sea',
    'midway',
    'santa-cruz',
    'guadalcanal',
    'mariana',
    'leyte-gulf',
    'bonomisaki',
  ];

  const battleInUrl = () => {
    const id = location.hash.replace(/^#\/?|\/$/g, '');
    return BATTLES.includes(id) ? id : '';
  };

  const id = battleInUrl();
  addEventListener('hashchange', () => {
    if (battleInUrl() !== id) location.reload();
  });
  if (!id) return;

  document.documentElement.classList.add('battle');
  document.getElementById('home-css').remove();

  const addToHead = (tag, properties) =>
    new Promise((resolve, reject) => {
      const element = Object.assign(document.createElement(tag), properties);
      element.onload = resolve;
      element.onerror = () => reject(Error('読み込み失敗: ' + (element.src || element.href)));
      document.head.append(element);
    });
  const root = document.currentScript.src.replace(/shared\/router\.js.*$/, '');
  const domReady = new Promise((resolve) => addEventListener('DOMContentLoaded', resolve));

  async function openBattle() {
    const threeReady = addToHead('script', { src: 'vendor/three.min.js' });
    const [{ page }, { mountPage }] = await Promise.all([
      import(`${root}battles/${id}/page.js`),
      import(`${root}shared/player/page.js`),
      addToHead('link', { rel: 'stylesheet', href: 'shared/player.css' }),
      domReady,
    ]);
    mountPage(id, page);
    // 以下のモジュールは画面の要素と THREE を使うので、両方がそろってから読み込む
    await threeReady;
    const [{ battle }, { startPlayer }] = await Promise.all([
      import(`${root}battles/${id}/battle.js`),
      import(`${root}shared/player/player.js`),
    ]);
    await startPlayer(battle);
  }

  function showFailure(error) {
    console.error(error);
    const message = document.createElement('p');
    message.textContent = '読み込みに失敗しました。通信環境を確認して、再読み込みしてください。';
    (document.getElementById('load') || document.body).replaceChildren(message);
  }

  openBattle().catch(showFailure);
})();
