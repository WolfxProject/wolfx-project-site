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

`pnpm content:audit` で各言語の文書と公開 API の仕様を照合できます。`pnpm generate` は検索索引を含む静的サイトを `.output/public` に生成します。ブラウザーテストと Wrangler のドライランも同じ生成物を使います。Playwright のブラウザーは初回に `pnpm exec playwright install chromium firefox webkit` で用意してください。

配信の検証では、生成後に `pnpm cf:dev` を起動し、別のターミナルで `pnpm cf:test` を実行します。Nginx は [配信用設定](./deploy/nginx-cache.conf) を使ってローカルのポート 8790 で起動し、`pnpm nginx:test` を実行します。

## ライセンス

このリポジトリのソースコードには [GNU General Public License v3.0](./LICENSE) が適用されます。
