const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * ユーザー ID（UUID 形式）の値オブジェクト
 */
export class UserId {
	private constructor(public readonly value: string) {}

	static create(value: string): UserId {
		if (!UUID_REGEX.test(value)) {
			throw new Error(`Invalid UserId format: ${value}`);
		}
		return new UserId(value);
	}

	equals(other: UserId): boolean {
		return this.value === other.value;
	}
}
