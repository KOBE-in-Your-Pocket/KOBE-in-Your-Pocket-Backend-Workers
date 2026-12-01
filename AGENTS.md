# AGENTS.md — AI / 人間共通 開発・レビュー基準

このファイルは AI コーディングエージェントおよび PR レビュー（AI レビュー・人間レビュー共通）の判断基準です。
概要は [`README.md`](README.md) を参照してください。

## プロジェクト概要

- 神戸市特化の外国人観光客向けアプリ「KOBE in Your Pocket」のバックエンド REST API
- 観光・マナー啓発・防災（避難）情報を多言語で Expo クライアントへ供給する
- Kotlin / Spring Boot 版（KOBE-in-Your-Poket-Client-Backend）からの移行先
- TypeScript / Hono / Cloudflare Workers / Supabase（Postgres, Hyperdrive 経由）/ AWS S3
- クライアント: [KOBE-in-Your-Poket-Client](https://github.com/KOBE-in-Your-Pocket/KOBE-in-Your-Poket-Client)
- PR は `develop` 向け。コミットは `prefix: summary #issue` 形式

## 開発コマンド

npm 11 を使う（npm 10 は依存解決に失敗する）。

- `npm run dev` — ローカル起動
- `npm test` — テスト（Vitest / Workers ランタイム）
- `npm run lint` / `npm run format` — Biome
- `npm run typecheck` — 型チェック
- `npm run cf-typegen` — `wrangler.jsonc` 変更後にバインディングの型を再生成（生成物もコミット）

## アーキテクチャ（最重要）

**Onion Architecture（layer-first + CQRS-lite）** を守る。

- 依存方向: `infrastructure/rest → application → domain ← infrastructure/{persistence,query}`
- ドメイン層はフレームワーク非依存（Hono / Drizzle / Cloudflare のバインディングを持ち込まない）
- 配置先の判断:
  - HTTP 境界（ルート定義・Zod スキーマ） → `src/infrastructure/rest/{context}/`
  - ユースケース → `src/application/{context}/{command,query}/`
  - ドメインモデル（不変条件・値オブジェクト・集約） → `src/domain/{context}/`
  - 書き込み永続化（Drizzle） → `src/infrastructure/persistence/{context}/`
  - 読み取り Query（CQRS-lite の read） → `src/infrastructure/query/{context}/`
  - 画像（S3） → `src/infrastructure/storage/`
- **CQRS-lite**: command は domain 経由で永続化、query は `infrastructure/query` から直接読む
- コンテキスト: `tourism` / `manner` / `evacuation` / `contentsubmission` / `user`

## ドメインモデル設計方針

- ドメインモデルは **Client の Mock API スキーマを正** として設計する
- レスポンスのスキーマ（Zod）は Client の API スキーマと整合させる。Kotlin 版と互換を保つ
- 多言語（ローカライズ）は仕様に従い、フォールバックを考慮する

## Cloudflare Workers 特有の注意

- DB 接続は必ず `env.HYPERDRIVE` 経由（`src/infrastructure/persistence/db.ts`）。Supabase に直接つながない
- 画像のバイナリを Worker で中継しない。S3 の署名付き URL を発行してクライアントに直接やり取りさせる
- グローバル変数にリクエストをまたぐ状態を持たない（isolate は使い回され、いつ破棄されるか分からない）
- 後回しにしてよい処理は `c.executionCtx.waitUntil()` を使い、レスポンスを待たせない
- Node.js API は `nodejs_compat` の範囲で使う。使えるか分からないライブラリは `wrangler deploy --dry-run` で確認する

## コード品質

- ユーザー向け・外部公開のデータは多言語対応を確認
- トランザクション境界・冪等性・ドメイン不変条件の保護を確認
- N+1 クエリに注意（Hyperdrive 経由でも往復のたびに遅くなる）
- 不要なコード・デバッグログ・未使用 import を残さない

## データベース / マイグレーション

- DB は既存の Supabase をそのまま使う。スキーマの変更は Kotlin 版（Flyway）との並行運用中は慎重に扱う
- 適用済みのマイグレーションは変更禁止 — 新しいマイグレーションを追加する
- NOT NULL・外部キー・インデックス・多言語テーブルの整合性を確認

## テスト

- Vitest。ビジネスロジック・ユースケースにテストを追加
- 境界値・異常系（未検出・権限・空データ・多言語フォールバック）のエッジケースを考慮
- テスト名・アサーションが仕様意図を表現しているか

## セキュリティ

- API キー・認証情報のハードコード禁止（ローカルは `.dev.vars`、本番は `wrangler secret put`）
- センシティブデータのログ出力禁止
- 入力検証（Zod）・エラーレスポンスの適切性を確認

## CI で既に担保されている項目（レビュー不要）

- Biome（lint / format）
- 型チェック（`tsc --noEmit`）
- テスト（`npm test`）
- `worker-configuration.d.ts` が最新か

これらは指摘せず、設計・ロジック・仕様妥当性・データ整合性に集中すること。
