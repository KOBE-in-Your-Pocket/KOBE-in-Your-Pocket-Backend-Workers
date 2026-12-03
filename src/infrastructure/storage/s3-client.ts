import { AwsClient } from "aws4fetch";

type S3Env = Pick<Env, "S3_BUCKET" | "S3_REGION"> & {
	AWS_ACCESS_KEY_ID: string;
	AWS_SECRET_ACCESS_KEY: string;
};

const DEFAULT_EXPIRES_SECONDS = 300;

/**
 * 画像は AWS S3 に保存する。Worker はファイル本体を中継せず、
 * クライアントが直接 S3 とやり取りするための署名付き URL だけを発行する。
 */
export const createS3Client = (env: S3Env) => {
	const aws = new AwsClient({
		accessKeyId: env.AWS_ACCESS_KEY_ID,
		secretAccessKey: env.AWS_SECRET_ACCESS_KEY,
		region: env.S3_REGION,
		service: "s3",
	});
	const objectUrl = (key: string) =>
		new URL(
			`https://${env.S3_BUCKET}.s3.${env.S3_REGION}.amazonaws.com/${key.split("/").map(encodeURIComponent).join("/")}`,
		);

	const presign = async (method: "GET" | "PUT", key: string, expiresSeconds: number) => {
		const url = objectUrl(key);
		url.searchParams.set("X-Amz-Expires", String(expiresSeconds));
		const signed = await aws.sign(new Request(url, { method }), {
			aws: { signQuery: true },
		});
		return signed.url;
	};

	return {
		presignPut: (key: string, expiresSeconds = DEFAULT_EXPIRES_SECONDS) => presign("PUT", key, expiresSeconds),
		presignGet: (key: string, expiresSeconds = DEFAULT_EXPIRES_SECONDS) => presign("GET", key, expiresSeconds),
	};
};
