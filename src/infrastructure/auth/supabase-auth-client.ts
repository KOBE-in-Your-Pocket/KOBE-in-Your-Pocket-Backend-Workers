import { createClient, type SupabaseClient } from "@supabase/supabase-js";

type AuthEnv = Pick<Env, "SUPABASE_URL" | "SUPABASE_ANON_KEY">;

/**
 * 認証エラー（HTTP ステータスコード付き）
 */
export class AuthError extends Error {
	constructor(
		message: string,
		public readonly statusCode: number,
	) {
		super(message);
		this.name = "AuthError";
	}
}

export type AuthSession = {
	accessToken: string;
	refreshToken: string;
	expiresIn: number;
	tokenType: string;
	userId: string;
	email: string | undefined;
	name: string | undefined;
	avatarUrl: string | undefined;
};

/**
 * Supabase Auth クライアントを作成する（リクエストごとに作成）
 */
export const createSupabaseAuthClient = (env: AuthEnv): SupabaseClient => {
	return createClient(env.SUPABASE_URL, env.SUPABASE_ANON_KEY, {
		auth: {
			autoRefreshToken: false,
			persistSession: false,
			detectSessionInUrl: false,
		},
	});
};

/**
 * Google ID Token で Supabase にログインする
 */
export const signInWithGoogle = async (supabase: SupabaseClient, params: { idToken: string }): Promise<AuthSession> => {
	const { data, error } = await supabase.auth.signInWithIdToken({
		provider: "google",
		token: params.idToken,
	});

	if (error) {
		if (error.status === 400) {
			throw new AuthError("Invalid Google ID token", 401);
		}
		throw new AuthError(error.message, error.status ?? 500);
	}

	if (!data.session || !data.user) {
		throw new AuthError("Failed to create session", 500);
	}

	return {
		accessToken: data.session.access_token,
		refreshToken: data.session.refresh_token,
		expiresIn: data.session.expires_in,
		tokenType: data.session.token_type,
		userId: data.user.id,
		email: data.user.email,
		name: data.user.user_metadata?.full_name ?? data.user.user_metadata?.name,
		avatarUrl: data.user.user_metadata?.avatar_url ?? data.user.user_metadata?.picture,
	};
};

/**
 * Apple ID Token で Supabase にログインする
 */
export const signInWithApple = async (
	supabase: SupabaseClient,
	params: { idToken: string; nonce?: string },
): Promise<AuthSession> => {
	const { data, error } = await supabase.auth.signInWithIdToken({
		provider: "apple",
		token: params.idToken,
		nonce: params.nonce,
	});

	if (error) {
		if (error.status === 400) {
			throw new AuthError("Invalid Apple ID token", 401);
		}
		throw new AuthError(error.message, error.status ?? 500);
	}

	if (!data.session || !data.user) {
		throw new AuthError("Failed to create session", 500);
	}

	return {
		accessToken: data.session.access_token,
		refreshToken: data.session.refresh_token,
		expiresIn: data.session.expires_in,
		tokenType: data.session.token_type,
		userId: data.user.id,
		email: data.user.email,
		name: data.user.user_metadata?.full_name ?? data.user.user_metadata?.name,
		avatarUrl: data.user.user_metadata?.avatar_url,
	};
};
