import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

/**
 * Supabase (Postgres) への接続を Hyperdrive 経由で作る。
 * Hyperdrive 側で接続プールするため、リクエストごとに作ってよい。
 */
export const createDb = (env: Pick<Env, "HYPERDRIVE">) => {
	const client = postgres(env.HYPERDRIVE.connectionString, {
		max: 5,
		fetch_types: false,
		prepare: true,
	});
	return drizzle(client, { schema });
};

export type Db = ReturnType<typeof createDb>;
