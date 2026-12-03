import { eq } from "drizzle-orm";
import { User, type UserId, type UserRepository } from "../../../domain/user";
import type { Db } from "../db";
import { users } from "../schema";

export class DrizzleUserRepository implements UserRepository {
	constructor(private readonly db: Db) {}

	async findById(id: UserId): Promise<User | null> {
		const rows = await this.db.select().from(users).where(eq(users.id, id.value)).limit(1);
		const row = rows[0];
		if (!row) {
			return null;
		}
		return User.create({
			id: row.id,
			name: row.name,
			iconUrl: row.iconUrl,
			createdAt: row.createdAt,
			updatedAt: row.updatedAt,
		});
	}

	async save(user: User): Promise<void> {
		await this.db
			.insert(users)
			.values({
				id: user.id.value,
				name: user.name.value,
				iconUrl: user.iconUrl.value,
				createdAt: user.createdAt,
				updatedAt: user.updatedAt,
			})
			.onConflictDoUpdate({
				target: users.id,
				set: {
					name: user.name.value,
					iconUrl: user.iconUrl.value,
					updatedAt: user.updatedAt,
				},
			});
	}

	async delete(id: UserId): Promise<void> {
		await this.db.delete(users).where(eq(users.id, id.value));
	}
}
