import NextAuth, { DefaultSession } from "next-auth";

declare module "next-auth" {
	interface Session {
		user: {
			id: strgin;
			name: string;
			email: string;
			attributes: Record<string, any>;
			group: Record<string, string[]>;
			role: string;
			image?: string;
		} & DefaultSession["user"];
	}
}
