# あんスタ性格診断

「あんさんぶるスターズ！！」の非営利のファンメイド診断です（公式・公認ではありません）。

## 構成

| ファイル | 内容 |
| --- | --- |
| `index.html` | ページの骨組み |
| `style.css` | 見た目 |
| `data.js` | 質問・性格の傾向の文・キャラクターのデータ |
| `app.js` | 出題・採点・マッチング・結果表示・シェアの動作 |
| `robots.txt` / `sitemap.xml` | 検索エンジン向け |
| `.nojekyll` | GitHub PagesでJekyllの処理を使わない設定（空ファイル） |

外部ライブラリ・外部通信はなく、回答はブラウザ内だけで処理されます。

## 公開手順

1. このフォルダの中身をリポジトリ直下に置く
2. Settings → Pages で、公開するブランチの `/ (root)` を選ぶ
3. 公開URL（`https://ユーザー名.github.io/リポジトリ名/`）が決まったら、`robots.txt` と `sitemap.xml` の `YOUR-NAME` / `YOUR-REPO` をそれに置き換える
4. 検索結果に出やすくしたい場合は、Google Search Console にURLを登録して `sitemap.xml` を送信する

---

©Happy Elements K.K  
当ページの内容の転載・配布等は禁止しております。
