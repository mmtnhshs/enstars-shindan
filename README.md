# あんスタ性格診断

「あんさんぶるスターズ！！」の非営利のファンメイド診断です（公式・公認ではありません）。

## 構成

| ファイル | 内容 |
| --- | --- |
| `index.html` | ページの骨組み |
| `style.css` | 見た目 |
| `data.js` | 質問・性格の傾向の文・キャラクターのデータ |
| `app.js` | 出題・採点・マッチング・結果表示・シェアの動作 |
| `c/01.html` ～ `c/61.html` | キャラ別のシェア用ページ（Xなどで画像つきカードを出すため） |
| `c/img/01.jpg` ～ `c/img/61.jpg` | 上記ページ用の画像 |
| `robots.txt` / `sitemap.xml` | 検索エンジン向け |
| `.nojekyll` | GitHub PagesでJekyllの処理を使わない設定（空ファイル） |

外部ライブラリ・外部通信はなく、回答はブラウザ内だけで処理されます。

## 公開手順

GitHubのWeb画面からは一度に100ファイルまでしかアップロードできないため、次の3回に分けてください。

1. 直下のファイル（`index.html` `style.css` `data.js` `app.js` `robots.txt` `sitemap.xml` `README.md`）
2. `c` フォルダの中の `01.html` ～ `61.html`（Add file → Upload files で、フォルダごとドラッグすると `c/` に入ります）
3. `c/img` フォルダの中の画像61枚（同様に、フォルダごとドラッグ）


1. このフォルダの中身をリポジトリ直下に置く
2. Settings → Pages で、公開するブランチの `/ (root)` を選ぶ
3. 公開URL（`https://ユーザー名.github.io/リポジトリ名/`）が決まったら、`robots.txt` と `sitemap.xml` の `YOUR-NAME` / `YOUR-REPO` をそれに置き換える
4. 検索結果に出やすくしたい場合は、Google Search Console にURLを登録して `sitemap.xml` を送信する

---

©Happy Elements K.K  
当ページの内容の転載・配布等は禁止しております。
