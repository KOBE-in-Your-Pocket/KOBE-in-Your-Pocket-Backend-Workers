import { defineConfig } from "vitest/config";

// E2E: Worker をローカルで起動し、Node から HTTP でリクエストする（Workers ランタイムの中では動かさない）
export default defineConfig({
	test: {
		include: ["test/e2e/**/*.e2e.test.ts"],
		globalSetup: ["test/e2e/global-setup.ts"],
		environment: "node",
		testTimeout: 30_000,
		hookTimeout: 60_000,
	},
});
