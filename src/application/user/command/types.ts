export type LoginResult = {
	accessToken: string;
	refreshToken: string;
	expiresIn: number;
	tokenType: string;
	user: {
		id: string;
		name: string;
		iconUrl: string | null;
	};
};
