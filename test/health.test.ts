import { exports } from "cloudflare:workers";
import { describe, expect, it } from "vitest";

describe("GET /api/v1/health", () => {
	it("API が動いていれば 200 と status=ok を返す", async () => {
		const res = await exports.default.fetch("http://example.com/api/v1/health");

		expect(res.status).toBe(200);
		expect(await res.json()).toEqual({ status: "ok" });
	});

	it("存在しないパスは 404 を JSON で返す", async () => {
		const res = await exports.default.fetch("http://example.com/api/v1/unknown");

		expect(res.status).toBe(404);
		expect(await res.json()).toEqual({
			error: "NOT_FOUND",
			message: "Not Found",
		});
	});
});
