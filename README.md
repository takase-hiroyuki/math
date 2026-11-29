# 数学ドリル集（GitHub Pages 用）

調布北高の数学ドリル3本を、GitHub Pages で公開するためのファイル一式です。
各ドリルは1つのHTMLファイルに画像・数式画像まで全部入りなので、ファイル単体でそのまま動きます。

## ファイル構成

- `index.html` … ドリル一覧ページ（目次）
- `chofukita-zenkashiki-drill.html` … ① 漸化式ドリル（基本・全15問）
- `zenkashiki-oyo-drill.html` … ② 漸化式の応用ドリル（全20問・100点満点）
- `cheba-menelaus-drill.html` … ③ チェバ・メネラウスの定理（全20問・100点満点）

## GitHub Pages での公開手順

1. GitHub にログインし、新しいリポジトリを作成する（Public を選択）。
2. このフォルダの中身（上の4ファイル＋この README）を、リポジトリにアップロードする
   （「Add file」→「Upload files」からドラッグ＆ドロップでOK）。
3. リポジトリの「Settings」→「Pages」を開く。
4. 「Build and deployment」の Source で「Deploy from a branch」を選び、
   Branch は `main`、フォルダは `/ (root)` を選んで「Save」。
5. 数分待つと、`https://（ユーザー名）.github.io/（リポジトリ名）/` で公開される。
   - トップURLで一覧ページ（index.html）が開く。
   - 個別のドリルは `…/chofukita-zenkashiki-drill.html` のようなURLになる。

## 注意

- リポジトリを Public にすると、ファイルの中身（問題・答え・解説のデータ）も誰でも見られる状態になります。
- Muse 側でドリルを直しても、GitHub 側には自動で反映されません。直した場合は、新しいHTMLを書き出してアップロードし直してください。
- 閲覧者はログイン不要・無料で使えます。答えや得点は各閲覧者のブラウザ内だけで処理され、保存・送信されません。
