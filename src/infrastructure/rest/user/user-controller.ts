import { createRoute, OpenAPIHono } from "@hono/zod-openapi";
import { UserId } from "../../../domain/user/UserId";
import { authMiddleware } from "../../auth/auth-middleware";
import { createSupabaseAdminClient, deleteAuthUser } from "../../auth/supabase-auth-client";
import { createDb } from "../../persistence/db";
import { DrizzleUserRepository } from "../../persistence/user/drizzle-user-repository";
import type { AppEnv } from "../app";
import { UpdateProfileRequest, UserErrorResponse, UserProfileResponse } from "./user-schemas";

const getMeRoute = createRoute({
	method: "get",
	path: "/users/me",
	tags: ["user"],
	summary: "現在のユーザー情報を取得",
	description: "認証済みユーザーのプロフィール情報を返す",
	security: [{ Bearer: [] }],
	middleware: [authMiddleware] as const,
	responses: {
		200: {
			description: "ユーザー情報取得成功",
			content: { "application/json": { schema: UserProfileResponse } },
		},
		401: {
			description: "認証エラー",
			content: { "application/json": { schema: UserErrorResponse } },
		},
		404: {
			description: "ユーザーが見つからない",
			content: { "application/json": { schema: UserErrorResponse } },
		},
		500: {
			description: "サーバーエラー",
			content: { "application/json": { schema: UserErrorResponse } },
		},
	},
});

const updateMeRoute = createRoute({
	method: "patch",
	path: "/users/me",
	tags: ["user"],
	summary: "プロフィール更新",
	description: "認証済みユーザーの名前やアイコン URL を更新する",
	security: [{ Bearer: [] }],
	middleware: [authMiddleware] as const,
	request: {
		body: {
			content: { "application/json": { schema: UpdateProfileRequest } },
			required: true,
		},
	},
	responses: {
		200: {
			description: "更新成功",
			content: { "application/json": { schema: UserProfileResponse } },
		},
		400: {
			description: "バリデーションエラー",
			content: { "application/json": { schema: UserErrorResponse } },
		},
		401: {
			description: "認証エラー",
			content: { "application/json": { schema: UserErrorResponse } },
		},
		404: {
			description: "ユーザーが見つからない",
			content: { "application/json": { schema: UserErrorResponse } },
		},
		500: {
			description: "サーバーエラー",
			content: { "application/json": { schema: UserErrorResponse } },
		},
	},
});

const deleteMeRoute = createRoute({
	method: "delete",
	path: "/users/me",
	tags: ["user"],
	summary: "アカウント削除",
	description: "認証済みユーザーのアカウントを完全に削除する",
	security: [{ Bearer: [] }],
	middleware: [authMiddleware] as const,
	responses: {
		204: {
			description: "削除成功",
		},
		401: {
			description: "認証エラー",
			content: { "application/json": { schema: UserErrorResponse } },
		},
		500: {
			description: "サーバーエラー",
			content: { "application/json": { schema: UserErrorResponse } },
		},
	},
});

export const userRoutes = new OpenAPIHono<AppEnv>()
	.openapi(getMeRoute, async (c) => {
		try {
			const authUser = c.get("user");
			const db = createDb(c.env);
			const userRepository = new DrizzleUserRepository(db);

			const userId = UserId.create(authUser.id);
			const user = await userRepository.findById(userId);

			if (!user) {
				return c.json({ error: "NOT_FOUND", message: "User not found" }, 404);
			}

			return c.json(
				{
					id: user.id.value,
					name: user.name.value,
					iconUrl: user.iconUrl.value,
				},
				200,
			);
		} catch (error) {
			console.error("Get user profile error:", error);
			return c.json({ error: "INTERNAL_SERVER_ERROR", message: "Internal Server Error" }, 500);
		}
	})
	.openapi(updateMeRoute, async (c) => {
		try {
			const authUser = c.get("user");
			const body = c.req.valid("json");
			const db = createDb(c.env);
			const userRepository = new DrizzleUserRepository(db);

			const userId = UserId.create(authUser.id);
			const user = await userRepository.findById(userId);

			if (!user) {
				return c.json({ error: "NOT_FOUND", message: "User not found" }, 404);
			}

			const updatedUser = user.update({
				name: body.name,
				iconUrl: body.iconUrl,
			});

			await userRepository.save(updatedUser);

			return c.json(
				{
					id: updatedUser.id.value,
					name: updatedUser.name.value,
					iconUrl: updatedUser.iconUrl.value,
				},
				200,
			);
		} catch (error) {
			if (error instanceof Error && error.message.includes("cannot")) {
				return c.json({ error: "VALIDATION_ERROR", message: error.message }, 400);
			}
			console.error("Update user profile error:", error);
			return c.json({ error: "INTERNAL_SERVER_ERROR", message: "Internal Server Error" }, 500);
		}
	})
	.openapi(deleteMeRoute, async (c) => {
		try {
			const authUser = c.get("user");
			const db = createDb(c.env);
			const userRepository = new DrizzleUserRepository(db);

			const userId = UserId.create(authUser.id);

			// DB からユーザーを削除
			await userRepository.delete(userId);

			// Supabase Auth からユーザーを削除
			const adminClient = createSupabaseAdminClient(c.env);
			await deleteAuthUser(adminClient, authUser.id);

			return c.body(null, 204);
		} catch (error) {
			console.error("Delete user error:", error);
			return c.json({ error: "INTERNAL_SERVER_ERROR", message: "Internal Server Error" }, 500);
		}
	});
