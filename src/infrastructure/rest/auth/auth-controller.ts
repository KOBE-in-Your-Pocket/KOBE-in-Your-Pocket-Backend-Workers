import { createRoute, OpenAPIHono } from "@hono/zod-openapi";
import { LoginWithAppleCommand } from "../../../application/user/command/LoginWithAppleCommand";
import { LoginWithGoogleCommand } from "../../../application/user/command/LoginWithGoogleCommand";
import { authMiddleware } from "../../auth/auth-middleware";
import { AuthError, createSupabaseAuthClient } from "../../auth/supabase-auth-client";
import { createDb } from "../../persistence/db";
import { DrizzleUserRepository } from "../../persistence/user/drizzle-user-repository";
import type { AppEnv } from "../app";
import { AppleLoginRequest, AuthErrorResponse, GoogleLoginRequest, SessionResponse } from "./auth-schemas";

const logoutRoute = createRoute({
	method: "post",
	path: "/auth/logout",
	tags: ["auth"],
	summary: "ログアウト",
	description: "現在のセッションを無効化してログアウトする",
	security: [{ Bearer: [] }],
	middleware: [authMiddleware] as const,
	responses: {
		204: {
			description: "ログアウト成功",
		},
		401: {
			description: "認証エラー",
			content: { "application/json": { schema: AuthErrorResponse } },
		},
		500: {
			description: "サーバーエラー",
			content: { "application/json": { schema: AuthErrorResponse } },
		},
	},
});

const googleLoginRoute = createRoute({
	method: "post",
	path: "/auth/google",
	tags: ["auth"],
	summary: "Google OAuth ログイン",
	description: "Google ID Token を使用してログインし、セッション情報を返す",
	request: {
		body: {
			content: { "application/json": { schema: GoogleLoginRequest } },
			required: true,
		},
	},
	responses: {
		200: {
			description: "ログイン成功",
			content: { "application/json": { schema: SessionResponse } },
		},
		401: {
			description: "認証エラー（無効な ID Token）",
			content: { "application/json": { schema: AuthErrorResponse } },
		},
		500: {
			description: "サーバーエラー",
			content: { "application/json": { schema: AuthErrorResponse } },
		},
	},
});

const appleLoginRoute = createRoute({
	method: "post",
	path: "/auth/apple",
	tags: ["auth"],
	summary: "Apple OAuth ログイン",
	description: "Apple ID Token を使用してログインし、セッション情報を返す",
	request: {
		body: {
			content: { "application/json": { schema: AppleLoginRequest } },
			required: true,
		},
	},
	responses: {
		200: {
			description: "ログイン成功",
			content: { "application/json": { schema: SessionResponse } },
		},
		401: {
			description: "認証エラー（無効な ID Token）",
			content: { "application/json": { schema: AuthErrorResponse } },
		},
		500: {
			description: "サーバーエラー",
			content: { "application/json": { schema: AuthErrorResponse } },
		},
	},
});

export const authRoutes = new OpenAPIHono<AppEnv>()
	.openapi(googleLoginRoute, async (c) => {
		const body = c.req.valid("json");
		const env = c.env;

		try {
			const supabase = createSupabaseAuthClient(env);
			const db = createDb(env);
			const userRepository = new DrizzleUserRepository(db);
			const command = new LoginWithGoogleCommand(supabase, userRepository);

			const result = await command.execute({ idToken: body.idToken });

			return c.json(result, 200);
		} catch (error) {
			if (error instanceof AuthError) {
				return c.json({ error: "AUTH_ERROR", message: error.message }, error.statusCode as 401 | 500);
			}
			console.error("Google login error:", error);
			return c.json({ error: "INTERNAL_SERVER_ERROR", message: "Internal Server Error" }, 500);
		}
	})
	.openapi(appleLoginRoute, async (c) => {
		const body = c.req.valid("json");
		const env = c.env;

		try {
			const supabase = createSupabaseAuthClient(env);
			const db = createDb(env);
			const userRepository = new DrizzleUserRepository(db);
			const command = new LoginWithAppleCommand(supabase, userRepository);

			const result = await command.execute({
				idToken: body.idToken,
				nonce: body.nonce,
				name: body.name,
			});

			return c.json(result, 200);
		} catch (error) {
			if (error instanceof AuthError) {
				return c.json({ error: "AUTH_ERROR", message: error.message }, error.statusCode as 401 | 500);
			}
			console.error("Apple login error:", error);
			return c.json({ error: "INTERNAL_SERVER_ERROR", message: "Internal Server Error" }, 500);
		}
	})
	.openapi(logoutRoute, async (c) => {
		try {
			const supabase = createSupabaseAuthClient(c.env);
			const { error } = await supabase.auth.signOut();

			if (error) {
				console.error("Logout error:", error);
				return c.json({ error: "LOGOUT_ERROR", message: error.message }, 500);
			}

			return c.body(null, 204);
		} catch (error) {
			console.error("Logout error:", error);
			return c.json({ error: "INTERNAL_SERVER_ERROR", message: "Internal Server Error" }, 500);
		}
	});
