import { describe, expect, inject, it } from "vitest";

const baseUrl = inject("baseUrl");
const request = (path: string, init?: RequestInit) => fetch(new URL(path, baseUrl), init);

describe("E2E: API の基本動作", () => {
	it("GET /api/v1/health は 200 と status=ok を JSON で返す", async () => {
		const res = await request("/api/v1/health");

		expect(res.status).toBe(200);
		expect(res.headers.get("content-type")).toContain("application/json");
		expect(await res.json()).toEqual({ status: "ok" });
	});

	it("存在しないパスは 404 を JSON で返す", async () => {
		const res = await request("/api/v1/does-not-exist");

		expect(res.status).toBe(404);
		expect(await res.json()).toEqual({ error: "NOT_FOUND", message: "Not Found" });
	});

	it("GET /openapi.json に health のエンドポイントが載っている", async () => {
		const res = await request("/openapi.json");
		const doc = (await res.json()) as { openapi: string; paths: Record<string, unknown> };

		expect(res.status).toBe(200);
		expect(doc.openapi).toBe("3.1.0");
		expect(doc.paths).toHaveProperty("/api/v1/health");
	});

	it("/api 配下は CORS のプリフライトに応答する", async () => {
		const res = await request("/api/v1/health", {
			method: "OPTIONS",
			headers: { Origin: "https://example.com", "Access-Control-Request-Method": "GET" },
		});

		expect(res.status).toBe(204);
		expect(res.headers.get("access-control-allow-origin")).toBe("*");
	});

	it("セキュリティ関連のヘッダーが付く", async () => {
		const res = await request("/api/v1/health");

		expect(res.headers.get("x-content-type-options")).toBe("nosniff");
		expect(res.headers.get("x-frame-options")).toBe("SAMEORIGIN");
	});
});
