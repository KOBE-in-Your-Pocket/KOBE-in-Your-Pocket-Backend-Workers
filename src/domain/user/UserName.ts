const MIN_LENGTH = 1;
const MAX_LENGTH = 100;

/**
 * ユーザー名（1-100 文字、空白のみは不可）の値オブジェクト
 */
export class UserName {
	private constructor(public readonly value: string) {}

	static create(value: string): UserName {
		const trimmed = value.trim();
		if (trimmed.length < MIN_LENGTH) {
			throw new Error("UserName cannot be empty or whitespace only");
		}
		if (trimmed.length > MAX_LENGTH) {
			throw new Error(`UserName cannot exceed ${MAX_LENGTH} characters`);
		}
		return new UserName(trimmed);
	}

	equals(other: UserName): boolean {
		return this.value === other.value;
	}
}
