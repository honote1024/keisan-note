# けいさんノート：中学受験算数編

## 使い方

**これをひらけばおしまい**
https://noho134217728.github.io/keisan-note/

 - 四則演算
 - 図形
 - 文章題(1)
 - 文章題(2)


## Macで開く

ZIPをダブルクリックして展開し、最上位の index.html をブラウザで開きます。目次から教材を選び、ブラウザの「戻る」で一覧に戻れます。各フォルダの index.html も直接開けます。

## VSCodeで編集する

「ファイル」→「フォルダーを開く」で keisan-note 全体を選びます。保存後にブラウザを再読み込みして確認します。再読み込みで問題が変わるため、残したい問題は先に印刷またはPDF保存してください。

| 教材        | フォルダ         | 編集箇所                                                             |
| ----------- | ---------------- | -------------------------------------------------------------------- |
| 方程式      | equations        | index.html が画面、style.css が見た目と印刷、app.js が問題生成と操作 |
| 図形        | geometry         | index.html が画面、style.css が見た目と印刷、app.js が作図と問題生成 |
| 文章題（1） | word-problems-01 | index.html 内の style が見た目、script が問題生成と図解              |
| 文章題（2） | word-problems-02 | index.html が画面と見た目、app.js が分類・図解・問題生成             |

## GitHubで管理する

1. GitHubで空のリポジトリ keisan-note を作成します。個人管理なら Private を選び、READMEなどの初期ファイルは追加せずに作成します。
2. VSCodeの「ターミナル」→「新しいターミナル」で pwd と ls を実行し、目次の index.html と教材4フォルダがあることを確認します。
3. 下記の YOUR-NAME を自分のGitHubアカウント名に置き換えて順番に実行します。既存リポジトリに追加する場合はこの初期化手順を省き、コピー先で変更内容を確認してください。

```sh
git init -b main
git add README.md index.html equations geometry word-problems-01 word-problems-02
git status
git commit -m "けいさんノートの4教材を追加"
git remote add origin https://github.com/YOUR-NAME/keisan-note.git
git push -u origin main
```

以後はVSCodeのソース管理で変更箇所を確認してコミットし、プッシュします。

このコピーと元の4サイトは独立しています。元サイトの閲覧制限やGitの履歴、配信用設定は含みません。Web公開する場合は公開先で閲覧範囲を確認してください。
