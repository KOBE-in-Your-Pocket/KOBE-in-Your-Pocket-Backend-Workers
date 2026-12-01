import { cloudflareTest } from "@cloudflare/vitest-plugin";
import { defineConfig } from "vitest/config";

export default defineConfig({
	plugins: [
		cloudflareTest({
			wrangler: { configPath: "./wrangler.jsonc" },
		}),
	],
	test: {
		include: ["test/**/*.test.ts"],
		// E2E は vitest.e2e.config.ts で別に動かす
		exclude: ["test/e2e/**"],
	},
});
