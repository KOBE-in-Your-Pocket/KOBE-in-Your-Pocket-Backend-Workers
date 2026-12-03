import { describe, expect, it } from "vitest";
import { User } from "../../src/domain/user/User";
import { UserIconUrl } from "../../src/domain/user/UserIconUrl";
import { UserId } from "../../src/domain/user/UserId";
import { UserName } from "../../src/domain/user/UserName";

describe("UserId", () => {
	it("有効な UUID を受け入れる", () => {
		const id = UserId.create("123e4567-e89b-12d3-a456-426614174000");
		expect(id.value).toBe("123e4567-e89b-12d3-a456-426614174000");
	});

	it("無効な形式は拒否する", () => {
		expect(() => UserId.create("invalid")).toThrow("Invalid UserId format");
		expect(() => UserId.create("")).toThrow("Invalid UserId format");
		expect(() => UserId.create("123e4567-e89b-12d3-a456")).toThrow("Invalid UserId format");
	});

	it("equals で同一性を判定できる", () => {
		const id1 = UserId.create("123e4567-e89b-12d3-a456-426614174000");
		const id2 = UserId.create("123e4567-e89b-12d3-a456-426614174000");
		const id3 = UserId.create("223e4567-e89b-12d3-a456-426614174001");

		expect(id1.equals(id2)).toBe(true);
		expect(id1.equals(id3)).toBe(false);
	});
});

describe("UserName", () => {
	it("1-100 文字の名前を受け入れる", () => {
		expect(UserName.create("John").value).toBe("John");
		expect(UserName.create("a".repeat(100)).value).toBe("a".repeat(100));
	});

	it("空文字は拒否する", () => {
		expect(() => UserName.create("")).toThrow("cannot be empty");
	});

	it("空白のみは拒否する", () => {
		expect(() => UserName.create("   ")).toThrow("cannot be empty");
	});

	it("100 文字を超える名前は拒否する", () => {
		expect(() => UserName.create("a".repeat(101))).toThrow("cannot exceed 100 characters");
	});

	it("前後の空白はトリムする", () => {
		expect(UserName.create("  John  ").value).toBe("John");
	});
});

describe("UserIconUrl", () => {
	it("有効な URL を受け入れる", () => {
		const url = UserIconUrl.create("https://example.com/icon.png");
		expect(url.value).toBe("https://example.com/icon.png");
	});

	it("null を受け入れる", () => {
		expect(UserIconUrl.create(null).value).toBe(null);
	});

	it("undefined を null として扱う", () => {
		expect(UserIconUrl.create(undefined).value).toBe(null);
	});

	it("空文字を null として扱う", () => {
		expect(UserIconUrl.create("").value).toBe(null);
	});

	it("無効な URL は拒否する", () => {
		expect(() => UserIconUrl.create("not-a-url")).toThrow("Invalid URL format");
	});

	it("500 文字を超える URL は拒否する", () => {
		const longUrl = `https://example.com/${"a".repeat(500)}`;
		expect(() => UserIconUrl.create(longUrl)).toThrow("cannot exceed 500 characters");
	});
});

describe("User", () => {
	const validId = "123e4567-e89b-12d3-a456-426614174000";

	it("createNew で新規ユーザーを作成できる", () => {
		const user = User.createNew({
			id: validId,
			name: "John",
			iconUrl: "https://example.com/icon.png",
		});

		expect(user.id.value).toBe(validId);
		expect(user.name.value).toBe("John");
		expect(user.iconUrl.value).toBe("https://example.com/icon.png");
		expect(user.createdAt).toBeInstanceOf(Date);
		expect(user.updatedAt).toBeInstanceOf(Date);
	});

	it("createNew で iconUrl が null でも作成できる", () => {
		const user = User.createNew({
			id: validId,
			name: "John",
			iconUrl: null,
		});

		expect(user.iconUrl.value).toBe(null);
	});

	it("create で既存ユーザーを再構築できる", () => {
		const createdAt = new Date("2024-01-01T00:00:00Z");
		const updatedAt = new Date("2024-01-02T00:00:00Z");

		const user = User.create({
			id: validId,
			name: "John",
			iconUrl: "https://example.com/icon.png",
			createdAt,
			updatedAt,
		});

		expect(user.createdAt).toEqual(createdAt);
		expect(user.updatedAt).toEqual(updatedAt);
	});

	it("update でユーザー情報を更新できる", () => {
		const user = User.createNew({
			id: validId,
			name: "John",
			iconUrl: null,
		});

		const updated = user.update({ name: "Jane" });

		expect(updated.name.value).toBe("Jane");
		expect(updated.id.equals(user.id)).toBe(true);
		expect(updated.updatedAt.getTime()).toBeGreaterThanOrEqual(user.createdAt.getTime());
	});
});
