const MAX_LENGTH = 500;

/**
 * ユーザーアイコン URL（nullable、最大 500 文字）の値オブジェクト
 */
export class UserIconUrl {
	private constructor(public readonly value: string | null) {}

	static create(value: string | null | undefined): UserIconUrl {
		if (value === null || value === undefined || value === "") {
			return new UserIconUrl(null);
		}
		if (value.length > MAX_LENGTH) {
			throw new Error(`UserIconUrl cannot exceed ${MAX_LENGTH} characters`);
		}
		try {
			new URL(value);
		} catch {
			throw new Error(`Invalid URL format: ${value}`);
		}
		return new UserIconUrl(value);
	}

	equals(other: UserIconUrl): boolean {
		return this.value === other.value;
	}
}
