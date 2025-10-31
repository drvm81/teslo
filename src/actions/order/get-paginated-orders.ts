"use server";
import { auth } from "@/auth.config";
import { prisma } from "@/lib/prisma";

export const getPaginatedOrders = async () => {
	const session = await auth();

	if (session?.user.role !== "admin") {
		return {
			ok: false,
			messaje: "Debe de estar autenticado",
		};
	}
	try {
		const userId = session.user.id;
		const orders = await prisma.order.findMany({
			orderBy: { createdAd: "desc" },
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
