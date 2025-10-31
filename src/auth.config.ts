import NextAuth, { User, type NextAuthConfig } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { z } from "zod";
import ldap, { SearchOptions } from "ldapjs";
import { prisma } from "./lib/prisma";
import bcrypt from "bcryptjs";

export const authConfig: NextAuthConfig = {
	pages: {
		signIn: "/auth/login",
		newUser: "/auth/new-account",
	},
	callbacks: {
		jwt({ token, user }) {
			if (user) token.data = user;
			return token;
		},
		session({ token, session, user }) {
			//console.log("session-middleware:", { session, token, user });
			session.user = token.data as any;
			return session;
		},
		authorized({ auth, request: { nextUrl } }) {
			const isLoggedIn = !!auth?.user;
			// const isOnDashboard = nextUrl.pathname.startsWith("/dashboard");
			// if (isOnDashboard) {
			// 	return false;
			// } else if (isLoggedIn) {
			// 	return Response.redirect(new URL("/dashboard", nextUrl));
			// }
			return true;
		},
	},
	providers: [
		Credentials({
			async authorize(credentials) {
				if (credentials.tipo == "Otro") {
					return await loginBD(credentials);
				}
				if (credentials.tipo == "ITAU") {
					return (await loginAD(credentials)) as any;
				}
				return null;
			},
		}),
	],
};
const loginBD = async (credentials: Partial<Record<string, unknown>>) => {
	const parsedCredentials = z
		.object({
			email: z.email(),
			password: z.string().min(6),
		})
		.safeParse(credentials);

	if (!parsedCredentials) return null;

	const { email, password: pass } = parsedCredentials.data!;

	let user = await prisma.user.findUnique({ where: { email } });

	// Si existe el usuario y la contraseña se corresponder, retornamos el usuario.
	if (user && bcrypt.compareSync(pass, user.password)) {
		const { password, ...rest } = user;
		return rest;
	}

	// Retorna nulo para cualquier otra respuesta
	return null;
};
const loginAD = async (credentials: Partial<Record<string, unknown>>) => {
	const parsedCredentials = z
		.object({
			username: z.string(),
			password: z.string().min(6),
		})
		.safeParse(credentials);

	if (!parsedCredentials) return null;

	const { username, password } = parsedCredentials.data!;
	//const ldap = require("ldapjs");

	// Essentially promisify the LDAPJS client.bind function
	const result = new Promise((resolve, reject) => {
		// Validacion LDAP client on every login
		const client = ldap.createClient({
			url: `ldaps://${process.env.LDAP_URI}`,
			timeout: 2000,
			tlsOptions: { rejectUnauthorized: false }, // Solo si estás usando certificados autofirmados
		});

		const dn = `${username}@${process.env.LDAP_DOMAIN}.cl`; // Ajusta según tu estructura LDAP
		client.bind(dn, password, (err) => {
			if (err) {
				console.error("LDAP bind error:", err);
				return reject(null);
			}

			// Aquí puedes hacer una búsqueda para obtener más atributos si lo deseas
			let user = {
				name: username,
			};

			const attrList =
				"memberOf,idactivedirectory,company,department,title,sn,co,givenName,initials,displayName,description,info,badPwdCount,mail,mailNickname".split(
					","
				);

			const opts: SearchOptions = {
				filter: `(&(objectClass=user)(sAMAccountName=${credentials?.username}))`, // LDAP filter to search for
				// Search scope (base, one, sub, children)
				scope: "sub",
				// Attributes to retrieve
				attributes: attrList,
			};

			client.search(
				`DC=${process.env.LDAP_DOMAIN},DC=CL`,
				opts,
				(err, res) => {
					if (err) {
						console.error("Error en búsqueda LDAP:", err);
						client.unbind();
						return reject(null);
					}

					let userData: any = null;

					res.on("searchEntry", (entry) => {
						let attrs = entry.attributes.reduce((acc, attr) => {
							acc[attr.type] =
								attr.values.length === 1
									? attr.values[0]
									: attr.values;
							return acc;
						}, {} as Record<string, any>);
						attrs = entry.pojo.attributes.reduce((acc, attr) => {
							acc[attr.type] =
								attr.values.length === 1
									? attr.values[0]
									: attr.values;
							return acc;
						}, attrs);

						userData = {
							id: username,
							name: attrs.displayName || attrs.cn || username,
							email:
								attrs.mail ||
								`${username}@${process.env.LDAP_DOMAIN}.cl`,
							attributes: attrs,
							role: "invitado",
							group: (attrs["memberOf"] as string[])?.sort(),
							// group: (attrs["memberOf"] as string[]).reduce(
							// 	(ac, item) => {
							// 		//"OU=Local Group" removemos OU=
							// 		const arr = item.split(",");
							// 		const value = arr[0];
							// 		const key = arr[1].substring(3, 50);
							// 		if (!ac[key]) ac[key] = [];
							// 		ac[key].push(value);
							// 		return ac;
							// 	},
							// 	{} as Record<string, any>
							// ),
						};
						delete userData.attributes["memberOf"];
						if (
							(userData.group as string[]).some(
								(item) =>
									item.indexOf(process.env.GRUPO_ADMIN!) > 0
							)
						)
							userData.role = "admin";
						else if (
							(userData.group as string[]).some(
								(item) =>
									item.indexOf(process.env.GRUPO_USER!) > 0
							)
						)
							userData.role = "user";
						user = { ...userData, ...user };
						resolve(user);
					});

					res.on("error", (err) => {
						console.error("Error en evento search:", err);
						reject(null);
					});
				}
			);

			//return resolve(user);
		});
	});
	try {
		const resp = await result;
		//Regresar el usuario y roles
		return resp;
	} catch (error) {
		console.error(error);
		return null;
	}
};
export const { signIn, signOut, auth, handlers } = NextAuth(authConfig);
