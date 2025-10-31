"use server";

import { signIn } from "@/auth.config";
import { AuthError } from "next-auth";

export async function authenticate(
	prevState: string | undefined,
	formData: FormData
) {
	try {
		const resp = await signIn("credentials", {
			...Object.fromEntries(formData),
			redirect: false,
		});
		return "Success";
	} catch (error) {
		console.log(error);
		let msg = "Error desconocido.";

		if (error instanceof AuthError) {
			switch (error.type) {
				case "CredentialsSignin":
					msg = "CredentialsSignin.";
				default:
					msg = "UnknowError";
			}
		}
		return msg;
		//throw error;
	}
}

export const login = async (email: string, password: string) => {
	try {
		const tipo = "Otro";
		const resp = await signIn("credentials", {
			email,
			password,
			tipo,
		});
		await signIn("credentials");
		return {
			ok: true,
		};
	} catch (error) {
		console.log(error);
		return {
			ok: false,
			message: "No se pudo iniciar sesión.",
		};
	}
};
