# 数学ドリル集（GitHub Pages 用）

調布北高の数学ドリル6本を、GitHub Pages で公開するためのファイル一式です[cite: 4]。
各ドリルは1つのHTMLファイルに図形・問題・解説まで全部入りなので、ファイル単体でそのまま動きます[cite: 4]。

## ファイル構成

- `index.html` … ドリル一覧ページ（目次）[cite: 4]
- `chofukita-zenkashiki-drill.html` … ① 漸化式ドリル（基本・全20問）[cite: 2, 4]
- `zenkashiki-oyo-drill.html` … ② 漸化式の応用ドリル（全20問・100点満点）[cite: 3, 4]
- `cheba-menelaus-drill.html` … ③ チェバ・メネラウスの定理（全20問・100点満点）[cite: 3, 4]
- `circle-line-drill.html` … ④ 円と直線 実践ドリル（全20問・100点満点）
- `circle-tangent-drill.html` … ⑤ 円と接線 実践ドリル（全20問・100点満点）
- `power-of-a-point-drill.html` … ⑥ 方べき定理 実践ドリル（全20問・100点満点）

## GitHub Pages での公開・更新手順

1. GitHub のリポジトリ（`takase-hiroyuki/math`）を開く。
2. 今回追加・更新するファイル（`circle-line-drill.html`、`circle-tangent-drill.html`、`power-of-a-point-drill.html`、および更新した `index.html`・`README.md`）をアップロードする
   （「Add file」→「Upload files」からドラッグ＆ドロップし、「Commit changes」で確定）[cite: 4]。
   ※ 新規リポジトリから公開する場合は、「Settings」→「Pages」を開き、「Build and deployment」の Source で「Deploy from a branch」を選び、Branch は `main`、フォルダは `/ (root)` を選んで「Save」[cite: 4]。
3. 数分待つと、`https://takase-hiroyuki.github.io/math/` で公開・反映される[cite: 4]。
   - トップURLで一覧ページ（`index.html`）が開く[cite: 4]。
   - 個別のドリルは `https://takase-hiroyuki.github.io/math/circle-line-drill.html` のようなURLになる[cite: 4]。

## 注意

- リポジトリを Public にすると、ファイルの中身（問題・答え・解説のデータ）も誰でも見られる状態になります[cite: 4]。
- ローカルや Muse 側でドリルを修正しても、GitHub 側には自動で反映されません[cite: 4]。修正した場合は、新しいHTMLをアップロードし直してください（同名ファイルをアップロードすると自動で上書きされます）[cite: 4]。
- 閲覧者はログイン不要・無料で使えます[cite: 4]。答えや得点は各閲覧者のブラウザ内だけで処理され、保存・送信されません[cite: 4]。
