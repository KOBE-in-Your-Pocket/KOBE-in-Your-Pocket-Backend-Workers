import { describe, expect, it } from "vitest";
import { createS3Client } from "../src/infrastructure/storage/s3-client";

const env = {
	S3_BUCKET: "example-bucket",
	S3_REGION: "ap-northeast-1",
	AWS_ACCESS_KEY_ID: "AKIAEXAMPLE",
	AWS_SECRET_ACCESS_KEY: "secret",
};

describe("createS3Client", () => {
	it("PUT 用の署名付き URL にバケット・キー・有効期限・署名が入る", async () => {
		const url = new URL(await createS3Client(env).presignPut("spots/1/main image.jpg", 120));

		expect(url.host).toBe("example-bucket.s3.ap-northeast-1.amazonaws.com");
		expect(url.pathname).toBe("/spots/1/main%20image.jpg");
		expect(url.searchParams.get("X-Amz-Expires")).toBe("120");
		expect(url.searchParams.get("X-Amz-Signature")).toMatch(/^[0-9a-f]{64}$/);
	});

	it("有効期限を省略すると 300 秒になる", async () => {
		const url = new URL(await createS3Client(env).presignGet("a.png"));

		expect(url.searchParams.get("X-Amz-Expires")).toBe("300");
	});
});
