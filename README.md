# KOBE in Your Pocket Backend (Cloudflare Workers)

神戸市特化の外国人観光客向けアプリ「KOBE in Your Pocket」のバックエンド REST API。
Kotlin / Spring Boot 版（[KOBE-in-Your-Poket-Client-Backend](https://github.com/KOBE-in-Your-Pocket/KOBE-in-Your-Poket-Client-Backend)）を Cloudflare Workers へ移行するためのリポジトリです。

## 技術スタック

| 項目 | 採用 |
|---|---|
| 実行環境 | Cloudflare Workers |
| 言語 / フレームワーク | TypeScript / [Hono](https://hono.dev/)（`@hono/zod-openapi` で入力検証と OpenAPI 生成） |
| DB | Supabase（Postgres）。Workers からは **Hyperdrive** 経由で接続。ORM は Drizzle |
| 画像 | AWS S3（`aws4fetch` で署名付き URL を発行し、クライアントが直接アップロード / 取得） |
| テスト | Vitest + `@cloudflare/vitest-plugin`（Workers ランタイム上で実行） |
| Lint / Format | Biome |

## セットアップ

Node.js 22 以上と **npm 11** が必要です（npm 10 は依存解決でエラーになります）。

```sh
npm install -g npm@11
npm install
cp .dev.vars.example .dev.vars   # AWS の認証情報を入れる
cp .env.example .env             # Supabase の接続文字列を入れる
npm run dev                      # http://localhost:8787
```

- `.env` の `CLOUDFLARE_HYPERDRIVE_LOCAL_CONNECTION_STRING_HYPERDRIVE` を設定すると、`wrangler dev` の Hyperdrive が Supabase につながります。未設定なら `supabase start` のローカル Postgres（`127.0.0.1:54322`）を使います。
- Supabase の接続文字列は **Session pooler（ポート 5432）** を使います。Transaction pooler（6543）は Hyperdrive の接続プールと二重になるため使いません。
- AWS のキーは IAM ユーザー `kobe-backend-workers` のものを使います（権限は `kobe-in-your-pocket-media/uploads/*` への `PutObject` などだけ）。

## コマンド

| コマンド | 内容 |
|---|---|
| `npm run dev` | ローカル起動（wrangler dev） |
| `npm test` | ユニットテスト（Workers ランタイム上で実行） |
| `npm run test:e2e` | E2E テスト（Worker をローカルで起動し、HTTP でリクエストして確かめる） |
| `npm run lint` / `npm run format` | Biome のチェック / 自動整形 |
| `npm run typecheck` | 型チェック |
| `npm run cf-typegen` | `wrangler.jsonc` からバインディングの型（`worker-configuration.d.ts`）を再生成 |
| `npm run deploy` | 本番デプロイ |

`wrangler.jsonc` を変えたら `npm run cf-typegen` を実行し、生成物もコミットしてください（CI で差分をチェックします）。

## 本番の初期設定

```sh
# Supabase への Hyperdrive を作成し、出力された id を wrangler.jsonc の hyperdrive[0].id に入れる
npx wrangler hyperdrive create kobe-supabase --connection-string="<Supabase の接続文字列>"

# シークレット（IAM ユーザー kobe-backend-workers のアクセスキー）
npx wrangler secret put AWS_ACCESS_KEY_ID
npx wrangler secret put AWS_SECRET_ACCESS_KEY
```

`S3_BUCKET`（`kobe-in-your-pocket-media`）と `S3_REGION`（`ap-northeast-1`）は `wrangler.jsonc` の `vars` で設定しています。

## ディレクトリ構成（Onion Architecture + CQRS-lite）

```
src/
├── index.ts                     # Worker のエントリポイント
├── domain/{context}/            # ドメインモデル（Hono / Drizzle などに依存しない）
├── application/{context}/       # ユースケース（command / query）
└── infrastructure/
    ├── rest/{context}/          # HTTP 境界（ルート定義・リクエスト/レスポンスのスキーマ）
    ├── persistence/             # 書き込み側の永続化（Drizzle / Hyperdrive）
    ├── query/{context}/         # 読み取り側の Query（ドメインを経由しない）
    └── storage/                 # S3
```

コンテキスト: `tourism` / `manner` / `evacuation` / `contentsubmission` / `user`
