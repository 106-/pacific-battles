# 太平洋の海戦 3D再現

https://106-.github.io/pacific-battles/

四つの海戦を、ブラウザだけで再生できる3Dの俯瞰映像にしたサイトです。ビルドは不要で、このフォルダをそのまま GitHub Pages で配信できます。

| フォルダ | 作品 |
|---|---|
| `pearl-harbor/` | 真珠湾攻撃（1941年12月） |
| `coral-sea/` | 珊瑚海海戦（1942年5月） |
| `midway/` | ミッドウェー海戦（1942年6月） |
| `leyte-gulf/` | レイテ沖海戦（1944年10月） |

## 各作品のファイル

- `index.html` 画面
- `assets.js` 地形と海図の画像データ
- `ships.js` 艦艇と航空機の形
- `world.js` 海、空、地形、煙や水柱
- `show.js` 時系列、配置、字幕、カメラ割り
- `app.js` 再生と操作

`vendor/three.min.js` は three.js r160（MIT License）です。書体は Google Fonts から読み込みます。

## 手元で見る

```
python3 -m http.server 8000
```

ブラウザで `http://localhost:8000/` を開きます。
