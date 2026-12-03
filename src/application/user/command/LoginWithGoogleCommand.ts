import type { SupabaseClient } from "@supabase/supabase-js";
import { User, UserId, type UserRepository } from "../../../domain/user";
import { signInWithGoogle } from "../../../infrastructure/auth/supabase-auth-client";
import type { LoginResult } from "./types";

export type LoginWithGoogleInput = {
	idToken: string;
};

const DEFAULT_NAME = "User";

export class LoginWithGoogleCommand {
	constructor(
		private readonly supabase: SupabaseClient,
		private readonly userRepository: UserRepository,
	) {}

	async execute(input: LoginWithGoogleInput): Promise<LoginResult> {
		const session = await signInWithGoogle(this.supabase, { idToken: input.idToken });

		const userId = UserId.create(session.userId);
		let user = await this.userRepository.findById(userId);

		if (!user) {
			user = User.createNew({
				id: session.userId,
				name: session.name ?? DEFAULT_NAME,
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
