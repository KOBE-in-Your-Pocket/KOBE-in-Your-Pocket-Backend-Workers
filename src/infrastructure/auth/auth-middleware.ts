import type { Context, Next } from "hono";
import { HTTPException } from "hono/http-exception";
import type { AppEnv } from "../rest/app";
import { createSupabaseAuthClient } from "./supabase-auth-client";

/**
 * Authorization ヘッダーから Bearer トークンを取得する
 */
function extractBearerToken(authHeader: string | undefined): string | null {
	if (!authHeader?.startsWith("Bearer ")) {
		return null;
	}
	return authHeader.slice(7);
}

/**
 * 認証済みユーザー情報
 */
export type AuthUser = {
	id: string;
	email: string | undefined;
};

/**
 * 認証必須のエンドポイント用ミドルウェア
 * Authorization ヘッダーの JWT を検証し、ユーザー情報を c.set("user", ...) にセットする
 */
// biome-ignore lint/suspicious/noConfusingVoidType: Hono middleware standard pattern
export async function authMiddleware(c: Context<AppEnv>, next: Next): Promise<Response | void> {
	const authHeader = c.req.header("Authorization");
	const token = extractBearerToken(authHeader);

	if (!token) {
		throw new HTTPException(401, { message: "Authorization header is required" });
	}

	const supabase = createSupabaseAuthClient(c.env);
	const { data, error } = await supabase.auth.getUser(token);

	if (error || !data.user) {
		throw new HTTPException(401, { message: "Invalid or expired token" });
	}

	c.set("user", {
		id: data.user.id,
		email: data.user.email,
	} satisfies AuthUser);

	await next();
}
