# Amazon.co.jp検索非表示（GitHub運用版）

ユーザースクリプト「Amazon.co.jp検索非表示」v1.5.2（作者 nanashi、MIT ライセンス、Greasy Fork 配布）を、自分の GitHub で改変・運用するために移したリポジトリ。本体コードは原典のまま。

## 使い方（ユーザースクリプト版が本命）

Tampermonkey が入ったブラウザで次の URL を開くとインストールできる：

https://raw.githubusercontent.com/g-kari/amazon-search-hide-extension/main/amazon-search-hide.user.js

- ヘッダの `@updateURL` / `@downloadURL` をこのリポジトリの raw URL に向けてあるので、**Tampermonkey の自動更新が GitHub から効く**
- 改変するときは `amazon-search-hide.user.js` を編集し、`@version` を上げて main へ push する。それだけで各ブラウザへ自動配布される
- スクリプト名と `@namespace` は原典と同じなので、原典を入れている環境では同じスクリプトとして上書きされ、更新元がこちらに切り替わる
- 原典からの改変点： 更新元 URL の変更のほか、v1.5.3 で「ページ表示時に購入済みを自動スキャンして非表示」（各種設定で OFF 可）、v1.5.4 で「[シリーズ非表示] ボタン（シリーズ名をキーにシリーズ全巻を非表示。同じボタンの再押しで解除、Undo にも対応）」、v1.5.5 で自動スキャンの発火方式を「結果アイテムの追加検知＋デバウンス」に変更（再読み込みなしのページ遷移や結果の遅延描画でも効くように）、v1.6.0 で「漫画のみ表示」（詳細ページのパンくず・商品情報のカテゴリに「マンガ」を含むかで判定し、漫画以外を隠す。Tampermonkey メニューコマンドで ON/OFF、判定結果は30日キャッシュ、ライトノベルは漫画に含めない）を追加

## ライセンスと原典

- 原典: ユーザースクリプト「Amazon.co.jp検索非表示」v1.5.2
  - 作者: nanashi <welcometikyu-stayhome@yahoo.co.jp>
  - 配布元: https://greasyfork.org/ja/scripts/375866 （ダウンロード: https://update.greasyfork.org/scripts/375866/ ）
  - ライセンス: MIT（`@license MIT`、全文は [LICENSE](LICENSE)）
- 本リポジトリは上記の改変版であり、同じく MIT ライセンスで公開する。改変・再配布は MIT の条件（著作権表示とライセンス文の保持）のもとで自由に行える。

## Chrome 拡張機能版（副次）

`manifest.json` 以下は同じスクリプトを Manifest V3 拡張に移植したもの。フォルダ形式（パッケージ化されていない拡張機能）は Chrome の仕様で自動更新できないため、常用はユーザースクリプト版を推奨。

移植で変えた点：

- `GM_addStyle` → コンテントスクリプト内で `<style>` 要素を挿入するシムに置換
- `GM_registerMenuCommand` → コマンド登録シムに置換。実行はツールバーのポップアップ、または右クリックメニューから
- 対象 URL（@match）は manifest の content_scripts.matches にそのまま移行
- 非表示リスト等の保存は元のとおりページ側 localStorage / sessionStorage を使用（Tampermonkey 版で貯めたデータは引き継がれないので、移行する場合は「NGASIN管理」からエクスポート/インポートする）

読み込み方： `chrome://extensions` → デベロッパーモード ON → 「パッケージ化されていない拡張機能を読み込む」でこのフォルダを選択。

## ファイル

- `amazon-search-hide.user.js` — ユーザースクリプト本体（本命）
- `manifest.json` / `content.js` / `popup.html` / `popup.js` / `background.js` — Chrome 拡張版
- `dlsite-hide.user.js` — DLsite 版ユーザースクリプト。DLsite の検索結果（/fsr/）で、作品単位の [非表示]、[サークル非表示]、漫画のみ表示（作品形式 MNG 以外を隠す）が使える。インストールは https://raw.githubusercontent.com/g-kari/amazon-search-hide-extension/main/dlsite-hide.user.js から（Tampermonkey の自動更新対応）
- `LICENSE` — MIT ライセンス全文
