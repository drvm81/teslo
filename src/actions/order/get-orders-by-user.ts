"use server";
import { auth } from "@/auth.config";
import { prisma } from "@/lib/prisma";

export const getOrdersByUser = async () => {
	const session = await auth();

	if (!session?.user) {
		return {
			ok: false,
			orders: [],
			messaje: "No hay sesión de usuario",
		};
	}
	try {
		const userId = session.user.id;
		const orders = await prisma.order.findMany({
			where: { userId },
			include: {
				OrderAddress: {
					select: {
						firstName: true,
						lastName: true,
					},
				},
			},
		});
		return {
			ok: true,
			orders,
		};
	} catch (error) {
		console.log(error);
	}
	return {
		ok: false,
		orders: [],
	};
};
