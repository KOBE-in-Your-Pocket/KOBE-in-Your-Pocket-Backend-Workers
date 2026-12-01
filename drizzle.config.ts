import { defineConfig } from "drizzle-kit";

// Supabase の既存スキーマを取り込むときは `npx drizzle-kit pull` を使う
// DATABASE_URL は Supabase の接続文字列（コミットしない）
export default defineConfig({
	dialect: "postgresql",
	schema: "./src/infrastructure/persistence/schema.ts",
	out: "./drizzle",
	dbCredentials: {
		url: process.env.DATABASE_URL ?? "",
	},
});
