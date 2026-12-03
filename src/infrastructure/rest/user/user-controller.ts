import { createRoute, OpenAPIHono } from "@hono/zod-openapi";
import { UserId } from "../../../domain/user/UserId";
import { authMiddleware } from "../../auth/auth-middleware";
import { createDb } from "../../persistence/db";
import { DrizzleUserRepository } from "../../persistence/user/drizzle-user-repository";
import type { AppEnv } from "../app";
import { UserErrorResponse, UserProfileResponse } from "./user-schemas";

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

export const userRoutes = new OpenAPIHono<AppEnv>().openapi(getMeRoute, async (c) => {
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
});
