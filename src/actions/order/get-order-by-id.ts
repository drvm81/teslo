"use server";

import { prisma } from "@/lib/prisma";
import { auth } from "@/auth.config";

export const getOrderById = async (id: string) => {
	const session = await auth();

	if (!session?.user) {
		return {
			ok: false,
			messaje: "No hay sesión de usuario",
		};
	}
	const userId = session.user.id;

	try {
		const order = await prisma.order.findUnique({
			include: {
				OrderAddress: true,
				OrderItem: {
					select: {
						price: true,
						quantity: true,
						size: true,

						producto: {
							select: {
								title: true,
								slug: true,

								ProductImage: {
									select: { url: true },
									take: 1,
								},
							},
						},
					},
				},
			},
			where: { id, userId },
		});
		if (!order) throw `${id} no existe.`;

		if (session.user.role === "user") {
			if (session.user.id !== order.userId) {
				throw `${id} no es de ese usuario.`;
			}
		}

		return { ok: true, order };
	} catch (error) {
		console.log(error);

		return {
			ok: false,
			message: "Orden no existe.",
		};
	}
};
