# 太平洋の海戦 3D再現

https://106-.github.io/pacific-battles/

八つの海戦を、ブラウザだけで再生できる3Dの俯瞰映像にしたサイトです。ビルドは不要で、このフォルダをそのまま GitHub Pages で配信できます。

<table>
  <tr>
    <td width="50%"><a href="https://106-.github.io/pacific-battles/#/pearl-harbor"><img src="img/readme/pearl-harbor.jpg" alt="真珠湾攻撃の再生画面"></a></td>
    <td width="50%"><a href="https://106-.github.io/pacific-battles/#/coral-sea"><img src="img/readme/coral-sea.jpg" alt="珊瑚海海戦の再生画面"></a></td>
  </tr>
  <tr>
    <td width="50%"><a href="https://106-.github.io/pacific-battles/#/midway"><img src="img/readme/midway.jpg" alt="ミッドウェー海戦の再生画面"></a></td>
    <td width="50%"><a href="https://106-.github.io/pacific-battles/#/santa-cruz"><img src="img/readme/santa-cruz.jpg" alt="南太平洋海戦の再生画面"></a></td>
  </tr>
  <tr>
    <td width="50%"><a href="https://106-.github.io/pacific-battles/#/guadalcanal"><img src="img/readme/guadalcanal.jpg" alt="第三次ソロモン海戦の再生画面"></a></td>
    <td width="50%"><a href="https://106-.github.io/pacific-battles/#/mariana"><img src="img/readme/mariana.jpg" alt="マリアナ沖海戦の再生画面"></a></td>
  </tr>
  <tr>
    <td width="50%"><a href="https://106-.github.io/pacific-battles/#/leyte-gulf"><img src="img/readme/leyte-gulf.jpg" alt="レイテ沖海戦の再生画面"></a></td>
    <td width="50%"><a href="https://106-.github.io/pacific-battles/#/bonomisaki"><img src="img/readme/bonomisaki.jpg" alt="坊ノ岬沖海戦の再生画面"></a></td>
  </tr>
</table>

| URL | 作品 |
|---|---|
| `#/pearl-harbor` | 真珠湾攻撃（1941年12月） |
| `#/coral-sea` | 珊瑚海海戦（1942年5月） |
| `#/midway` | ミッドウェー海戦（1942年6月） |
| `#/santa-cruz` | 南太平洋海戦（1942年10月） |
| `#/guadalcanal` | 第三次ソロモン海戦（1942年11月） |
| `#/mariana` | マリアナ沖海戦（1944年6月） |
| `#/leyte-gulf` | レイテ沖海戦（1944年10月） |
| `#/bonomisaki` | 坊ノ岬沖海戦（1945年4月） |

## 構成

HTMLは `index.html` の1枚だけで、`shared/router.js` がURLのハッシュを見て作品を読み込みます。作品を切り替えるとページを再読み込みします。コードはES modulesで、three.jsだけはグローバルの `THREE` を使います。

`shared/`（全作品共通）

- `router.js` ルーティングと読み込み / `home.css`、`player.css` 見た目
- `math.js` 座標と補間。`pos(東, 北, 高さ)` で地図の座標を three.js の座標にする
- `player/` 再生画面。`player.js` が毎フレームの処理、ほかは名札・位置図・音・自由視点・図鑑など
- `show/` 演出の部品。艦（`ships.js`）、航空機、攻撃、カメラワーク
- `world/` 海、空、地形、天候。`effects/` に煙、水柱、航跡など
- `models/` 艦艇と航空機の形。名前の一覧は `index.js`

`battles/<作品>/`（作品固有）

- `battle.js` 作品の定義。ここから下のファイルをまとめて `player.js` に渡す
- `page.js` 題名、導入文、終幕などの文言
- `story.js` 章、時計、字幕、出来事
- `shots.js` カット割り / `stages.js` 舞台ごとの海と天候
- `scenes/` 場面ごとの艦の配置と攻撃。`index.js` の順に組み立てる
- `world/` 地形と海 / `images.js`、`assets/` 画像
- `ship-guide.js` 図鑑 / `labels.js` 地名 / `map.js` 位置図 / `geography.js` 座標の変換

映像は再生時刻だけから決まるので、どこへ移動しても同じ絵になります。揺れや散らばりは組み立てる順にも左右されるため、`scenes/index.js` の順序や艦を加える順を変えると、細部の見え方が変わります。

作品を足すときは `battles/` にフォルダを作り、`shared/router.js` の `BATTLES` と `index.html` の一覧に加えます。整形は Prettier（設定は `.prettierrc`）です。

`vendor/three.min.js` は three.js r160（MIT License）です。書体は Google Fonts から読み込みます。

## 読み上げ

字幕の読み上げには [chibi-tts](https://github.com/simulacra-inc/chibi-tts) を使い、ブラウザの中で音声を作ります。`vendor/chibi-runtime/` に chibi-runtime 0.4.0 の必要な部分と音声モデル（どちらも Apache License 2.0）を置いてあり、外部のサーバーとは通信しません。読み上げは最初からオンで、作品を開くとモデル（約10MB）も読み込みます。2回目からはブラウザに保存した分を使います。

読み間違える艦名や地名は `shared/player/readings.js` に読みを足して直します。

## 手元で見る

```
python3 -m http.server 8000
```

ブラウザで `http://localhost:8000/` を開きます。画像の画素を読み取るため、`index.html` をファイルとして直接開くと動きません。
