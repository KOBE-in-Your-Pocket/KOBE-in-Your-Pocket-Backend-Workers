import { createRoute, OpenAPIHono, z } from "@hono/zod-openapi";
import type { AppEnv } from "../app";

const HealthResponse = z.object({ status: z.literal("ok") }).openapi("HealthResponse");

const getHealth = createRoute({
	method: "get",
	path: "/health",
	tags: ["health"],
	responses: {
		200: {
			description: "API が動いていることを返す",
			content: { "application/json": { schema: HealthResponse } },
		},
	},
});

export const healthRoutes = new OpenAPIHono<AppEnv>().openapi(getHealth, (c) => c.json({ status: "ok" as const }, 200));
