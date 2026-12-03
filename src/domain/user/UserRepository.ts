import type { User } from "./User";
import type { UserId } from "./UserId";

/**
 * User リポジトリインターフェース
 */
export interface UserRepository {
	findById(id: UserId): Promise<User | null>;
	save(user: User): Promise<void>;
	delete(id: UserId): Promise<void>;
}
