import type { SupabaseClient } from "@supabase/supabase-js";
import { User, UserId, type UserRepository } from "../../../domain/user";
import { signInWithApple } from "../../../infrastructure/auth/supabase-auth-client";
import type { LoginResult } from "./types";

export type LoginWithAppleInput = {
	idToken: string;
	nonce?: string;
	/** Apple は初回のみ名前を提供するため、クライアントから渡された name を優先 */
	name?: string;
};

const DEFAULT_NAME = "User";

export class LoginWithAppleCommand {
	constructor(
		private readonly supabase: SupabaseClient,
		private readonly userRepository: UserRepository,
	) {}

	async execute(input: LoginWithAppleInput): Promise<LoginResult> {
		const session = await signInWithApple(this.supabase, {
			idToken: input.idToken,
			nonce: input.nonce,
		});

		const userId = UserId.create(session.userId);
		let user = await this.userRepository.findById(userId);

		if (!user) {
			// Apple は初回ログイン時のみ名前を提供するため、クライアントから渡された name を優先
			const userName = input.name ?? session.name ?? DEFAULT_NAME;
			user = User.createNew({
				id: session.userId,
				name: userName,
				iconUrl: session.avatarUrl ?? null,
			});
			await this.userRepository.save(user);
		}

		return {
			accessToken: session.accessToken,
			refreshToken: session.refreshToken,
			expiresIn: session.expiresIn,
			tokenType: session.tokenType,
			user: {
				id: user.id.value,
				name: user.name.value,
				iconUrl: user.iconUrl.value,
			},
		};
	}
}
