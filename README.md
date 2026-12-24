# Wolfx Project ウェブサイト

[Wolfx Project 公式サイト](https://wolfx.jp/) のソースコードです。地震・津波情報などを配信する Wolfx Open API のドキュメント、SeisJS などの観測プロジェクトの紹介、WolfxMC の案内を日本語・簡体字中国語・英語で公開しています。

- [プロジェクト一覧](https://wolfx.jp/projects)
- [Open API 利用ガイド](https://wolfx.jp/docs/open-api) / [WebSocket API 利用ガイド](https://wolfx.jp/docs/websocket)
- [利用規約](https://wolfx.jp/legal/terms) / [プライバシーポリシー](https://wolfx.jp/legal/privacy)

## ローカルでの開発

Nuxt 4 と Nuxt Content を使用しています。Node.js と pnpm のバージョンは [package.json](./package.json) の `engines` と `packageManager` を参照してください。

```bash
pnpm install --frozen-lockfile
pnpm dev
```

本文は [content](./content) に言語別の Markdown で収録しています。文書を編集する際は、対応する日本語・簡体字中国語・英語のページも確認してください。

## 静的サイトの生成と検証

```bash
pnpm typecheck
pnpm lint
pnpm content:audit
pnpm generate
pnpm check
pnpm test:e2e
pnpm cf:dry-run
```

`pnpm typecheck` は Wrangler の型定義を生成し、Nuxt と Worker の型を検査します。生成された `worker/worker-configuration.d.ts` は Git の管理対象外です。

`pnpm content:audit` は各言語のページ構成や API のフィールド名、型、WebSocket の接続先とクエリコマンドなどをオフラインで照合します。規約の文言や地域ごとの適用範囲は、三言語の原稿を読み比べて確認してください。

`pnpm generate` は検索索引を更新し、静的サイトを `.output/public` に生成します。`pnpm check` は生成物のリンク、言語別 URL、サイトマップ、検索索引などを検査します。

初回は `pnpm test:e2e` の前に `pnpm exec playwright install chromium` を実行してください。Chromium で言語切り替え、検索、モバイルメニュー、WolfxMC の状態表示とアドレスのコピーを確認します。`pnpm cf:dry-run` は Worker のエラー処理をテストし、デプロイせずにパッケージを作成します。

配信の検証では、生成後に `pnpm cf:dev` を起動し、別のターミナルで `pnpm cf:test` を実行します。Nginx は [配信用設定](./deploy/nginx-cache.conf) を使ってローカルのポート 8790 で起動し、`pnpm nginx:test` を実行します。

## ライセンス

このリポジトリのソースコードには [GNU General Public License v3.0](./LICENSE) が適用されます。
