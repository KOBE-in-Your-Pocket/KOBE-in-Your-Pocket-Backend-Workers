import { OpenAPIHono } from "@hono/zod-openapi";
import { cors } from "hono/cors";
import { HTTPException } from "hono/http-exception";
import { secureHeaders } from "hono/secure-headers";
import type { AuthUser } from "../auth/auth-middleware";
import { authRoutes } from "./auth/auth-controller";
import { healthRoutes } from "./health/health-controller";
import { userRoutes } from "./user/user-controller";

export type AppEnv = {
	Bindings: Env;
	Variables: {
		user: AuthUser;
	};
};

export const createApp = () => {
	const app = new OpenAPIHono<AppEnv>();

	app.use("*", secureHeaders());
	app.use("/api/*", cors());

	app.route("/api/v1", healthRoutes);
	app.route("/api/v1", authRoutes);
	app.route("/api/v1", userRoutes);

	app.doc31("/openapi.json", {
		openapi: "3.1.0",
		info: { title: "KOBE in Your Pocket API", version: "v1" },
	});

	app.notFound((c) => c.json({ error: "NOT_FOUND", message: "Not Found" }, 404));

	app.onError((err, c) => {
		if (err instanceof HTTPException) {
			return c.json({ error: "HTTP_ERROR", message: err.message }, err.status);
		}
		console.error(err);
		return c.json({ error: "INTERNAL_SERVER_ERROR", message: "Internal Server Error" }, 500);
	});

	return app;
};
