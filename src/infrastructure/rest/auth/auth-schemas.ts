import { z } from "@hono/zod-openapi";

export const GoogleLoginRequest = z
	.object({
		idToken: z.string().min(1).openapi({ description: "Google ID Token" }),
	})
	.openapi("GoogleLoginRequest");

export const AppleLoginRequest = z
	.object({
		idToken: z.string().min(1).openapi({ description: "Apple ID Token" }),
		nonce: z.string().optional().openapi({ description: "Nonce for Apple Sign In" }),
		name: z.string().optional().openapi({ description: "User name (provided by Apple on first login)" }),
	})
	.openapi("AppleLoginRequest");

export const UserResponse = z
	.object({
		id: z.string().uuid().openapi({ description: "User ID" }),
		name: z.string().openapi({ description: "User name" }),
		iconUrl: z.string().url().nullable().openapi({ description: "User icon URL" }),
	})
	.openapi("UserResponse");

export const SessionResponse = z
	.object({
		accessToken: z.string().openapi({ description: "Access token for API authorization" }),
		refreshToken: z.string().openapi({ description: "Refresh token for session renewal" }),
		expiresIn: z.number().openapi({ description: "Token expiration time in seconds" }),
		tokenType: z.string().openapi({ description: "Token type (e.g., Bearer)" }),
		user: UserResponse,
	})
	.openapi("SessionResponse");

export const AuthErrorResponse = z
	.object({
		error: z.string().openapi({ description: "Error code" }),
		message: z.string().openapi({ description: "Error message" }),
	})
	.openapi("AuthErrorResponse");
