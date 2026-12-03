import { z } from "@hono/zod-openapi";

export const UserProfileResponse = z
	.object({
		id: z.string().uuid().openapi({ description: "User ID" }),
		name: z.string().openapi({ description: "User name" }),
		iconUrl: z.string().url().nullable().openapi({ description: "User icon URL" }),
	})
	.openapi("UserProfileResponse");

export const UserErrorResponse = z
	.object({
		error: z.string().openapi({ description: "Error code" }),
		message: z.string().openapi({ description: "Error message" }),
	})
	.openapi("UserErrorResponse");
