import type { TestProject } from "vitest/node";
import { createTestHarness } from "wrangler";

declare module "vitest" {
	export interface ProvidedContext {
		baseUrl: string;
	}
}

/**
 * E2E 用に Worker をローカルで起動し、テストからは本物の HTTP で叩く。
 * Cloudflare へのデプロイや認証は不要。
 */
export default async function setup(project: TestProject) {
	const server = createTestHarness({
		workers: [{ configPath: "./wrangler.jsonc" }],
	});
	const { url } = await server.listen();
	project.provide("baseUrl", url.href);

	return async () => {
		await server.close();
	};
}
