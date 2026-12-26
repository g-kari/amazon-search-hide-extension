# Amazon.co.jp検索非表示（Chrome拡張機能版）

ユーザースクリプト「Amazon.co.jp検索非表示」v1.5.2（作者 nanashi、MIT ライセンス、Greasy Fork 配布）を Manifest V3 の Chrome 拡張機能に移植したもの。本体ロジックは元のまま。

## ライセンスと原典

- 原典: ユーザースクリプト「Amazon.co.jp検索非表示」v1.5.2
  - 作者: nanashi <welcometikyu-stayhome@yahoo.co.jp>
  - 配布元: https://greasyfork.org/ja/scripts/375866 （ダウンロード: https://update.greasyfork.org/scripts/375866/ ）
  - ライセンス: MIT（`@license MIT`、全文は [LICENSE](LICENSE)）
- 本リポジトリは上記の改変版であり、同じく MIT ライセンスで公開する。改変・再配布は MIT の条件（著作権表示とライセンス文の保持）のもとで自由に行える。

## 移植で変えた点

- `GM_addStyle` → コンテントスクリプト内で `<style>` 要素を挿入するシムに置換
- `GM_registerMenuCommand` → コマンド登録シムに置換。実行は以下の2経路から
  - ツールバーの拡張アイコン → ポップアップのボタン
  - ページ上の右クリックメニュー
- 対象URL（@match）は manifest の content_scripts.matches にそのまま移行
- 非表示リスト等の保存は元のとおりページ側 localStorage / sessionStorage を使用（Tampermonkey版で貯めたデータは引き継がれないので、移行する場合は「NGASIN管理」からエクスポート/インポートする）

## 読み込み方

1. Chrome で `chrome://extensions` を開く
2. 右上の「デベロッパーモード」を ON
3. 「パッケージ化されていない拡張機能を読み込む」でこのフォルダを選択

## ファイル

- `manifest.json` — 拡張の定義
- `content.js` — 本体（元スクリプト + GMシム）
- `popup.html` / `popup.js` — コマンド実行用ポップアップ
- `background.js` — 右クリックメニュー登録
