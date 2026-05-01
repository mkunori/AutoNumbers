# AutoNumbers

AutoNumbers は、クリックで数字を増やさない超シンプルな放置系インクリメンタルゲームです。最初から Number が自動で増え、増えた Number を使って生成量や倍率を強化していきます。

## 遊び方

1. 何もしなくても Number が 1 秒あたり +1 で増えます。
2. Number が貯まったら強化ボタンを押して購入します。
3. 数字が増えると、Speed Boost、Multiplier、Stream Engine、Reserve Tank、Archive Node、Harmony Lens、Fractal Core、Burst Mode が順番に解放されます。
4. 手元の Number、これまでに消費した Number、強化の育て方のバランス、到達単位によって派生ボーナスが変わります。
5. Burst Mode は Number を直接増やすクリックではなく、20 秒間だけ生成量を 2 倍にする発動ボタンです。
6. Number が 1Qa に到達するとクリアです。クリア後もそのまま遊べます。

## GitHub Pages での公開方法

1. このフォルダの `index.html`、`style.css`、`script.js`、`game-data.js`、`game-utils.js`、`README.md` を GitHub リポジトリに入れます。
2. GitHub のリポジトリ画面で `Settings` を開きます。
3. `Pages` を開き、`Deploy from a branch` を選びます。
4. 公開するブランチを選び、フォルダは `/root` を指定します。
5. 保存後、表示された GitHub Pages の URL にアクセスします。

## ファイル構成

```text
AutoNumbers/
  index.html
  style.css
  game-data.js
  game-utils.js
  script.js
  README.md
```

## 実装した機能

- HTML / CSS / JavaScript のみで動作
- ES Modules で JavaScript を分割
- フレームワークなし
- 外部 API、外部画像、音声なし
- Number の自動生成
- Generator Level、Speed Boost、Multiplier、Stream Engine、Reserve Tank、Archive Node、Harmony Lens、Fractal Core、Burst Mode
- 強化の解放条件
- 手元保持ボーナス、累計消費ボーナス、バランス投資ボーナス、単位到達ボーナス
- 大きな数値の単位表示
- 次の単位までの進捗表示
- クリア目標までの進捗表示
- 直近のイベントログ
- 購入時、新単位到達時、クリア時の軽い演出
- localStorage によるセーブ・ロード
- オフライン中の増加量を反映
- リセットボタン
- モバイル画面でも崩れにくいレスポンシブレイアウト

## 今後の改善案

- 強化をまとめ買いできるボタンを追加する
- クリア後の追加目標を増やす
- 実績や称号を追加する
- グラフで増加量の伸びを見られるようにする
- Burst Mode 以外の一時効果を追加する
