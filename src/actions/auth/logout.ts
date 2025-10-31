"use server";

import { signOut } from "@/auth.config";
import { cookies } from "next/headers";

export const logout = async () => {
	await signOut();
	// remove
	// 'authjs.csrf-token'
	(await cookies()).set("authjs.csrf-token", "", { expires: new Date(0) });
};
