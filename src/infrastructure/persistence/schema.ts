// Drizzle のテーブル定義を置く。
// Supabase の既存スキーマから生成する場合は `npx drizzle-kit pull` の出力をここへ移す。

import { pgTable, timestamp, uuid, varchar } from "drizzle-orm/pg-core";

export const users = pgTable("users", {
	id: uuid("id").primaryKey(),
	name: varchar("name", { length: 100 }).notNull(),
	iconUrl: varchar("icon_url", { length: 500 }),
	createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
	updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});
