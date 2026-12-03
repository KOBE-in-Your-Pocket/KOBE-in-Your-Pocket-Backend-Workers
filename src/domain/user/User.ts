import { UserIconUrl } from "./UserIconUrl";
import { UserId } from "./UserId";
import { UserName } from "./UserName";

/**
 * User 集約ルート
 */
export class User {
	private constructor(
		public readonly id: UserId,
		public readonly name: UserName,
		public readonly iconUrl: UserIconUrl,
		public readonly createdAt: Date,
		public readonly updatedAt: Date,
	) {}

	/**
	 * 既存ユーザーを再構築する（リポジトリからの取得用）
	 */
	static create(params: { id: string; name: string; iconUrl: string | null; createdAt: Date; updatedAt: Date }): User {
		return new User(
			UserId.create(params.id),
			UserName.create(params.name),
			UserIconUrl.create(params.iconUrl),
			params.createdAt,
			params.updatedAt,
		);
	}

	/**
	 * 新規ユーザーを作成する
	 */
	static createNew(params: { id: string; name: string; iconUrl: string | null }): User {
		const now = new Date();
		return new User(
			UserId.create(params.id),
			UserName.create(params.name),
			UserIconUrl.create(params.iconUrl),
			now,
			now,
		);
	}

	/**
	 * ユーザー情報を更新する（イミュータブル）
	 */
	update(params: { name?: string; iconUrl?: string | null }): User {
		return new User(
			this.id,
			params.name !== undefined ? UserName.create(params.name) : this.name,
			params.iconUrl !== undefined ? UserIconUrl.create(params.iconUrl) : this.iconUrl,
			this.createdAt,
			new Date(),
		);
	}
}
