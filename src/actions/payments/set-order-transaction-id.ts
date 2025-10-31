"use server";

import { prisma } from "@/lib/prisma";
import { auth } from "@/auth.config";

export const setTransacctionId = async (
	orderId: string,
	transactionId: string
) => {
	const session = await auth();

	if (!session?.user) {
		return {
			ok: false,
			messaje: "No hay sesión de usuario",
		};
	}
	const userId = session.user.id;

	try {
		const order = await prisma.order.update({
			where: { id: orderId },
			data: {
				transactionId,
			},
		});
		if (!order)
			return {
				ok: false,
				message: `No se encontró una orden con el id ${orderId}`,
			};

		return { ok: true };
	} catch (error) {
		console.log(error);

		return {
			ok: false,
			message: "No se pudo actualizar el id de la transacción.",
		};
	}
};
