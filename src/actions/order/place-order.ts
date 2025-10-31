"use server";

import { auth } from "@/auth.config";
import { Size, Address } from "@/interfaces";
import { prisma } from "@/lib/prisma";

interface ProductToOrder {
	productId: string;
	quantity: number;
	size: Size;
}

export const placeOrder = async (
	productsId: ProductToOrder[],
	address: Address
) => {
	const session = await auth();
	const userId = session?.user.id;

	if (!userId) {
		return {
			ok: false,
			messaje: "No hay sesión de usuario",
		};
	}

	// Validar productos mismo id x size
	const products = await prisma.product.findMany({
		where: {
			id: {
				in: productsId.map((p) => p.productId),
			},
		},
	});

	//Calcular los montos
	const itemsInOrder = productsId.reduce((count, p) => count + p.quantity, 0);

	const { subTotal, tax, total } = productsId.reduce(
		(totals, item) => {
			const productQuantity = item.quantity;
			const product = products.find((prod) => prod.id === item.productId);
			if (!product) throw new Error(`${item.productId} no existe - 500`);

			const subTotal = product.price * productQuantity;
			totals.subTotal += subTotal;
			totals.tax += subTotal * 0.15;
			totals.total += subTotal * 1.15;

			return totals;
		},
		{ subTotal: 0, tax: 0, total: 0 }
	);

	// Crear la transacción de Base de datos.
	try {
		const prismaTx = await prisma.$transaction(async (tx) => {
			//1. Actualizar Stock Productos
			const updatedProductPromises = products.map((product) => {
				const productQuantity = productsId
					.filter((p) => p.productId === product.id)
					.reduce((acc, item) => acc + item.quantity, 0);
				if (productQuantity === 0) {
					throw new Error(
						`${product.id}, no tiene cantidad definida`
					);
				}

				return tx.product.update({
					where: { id: product.id },
					data: {
						inStock: {
							decrement: productQuantity,
						},
					},
				});
			});
			const updatedProducts = await Promise.all(updatedProductPromises);

			//2. Crear la orden - Encabezado - Detalle
			const order = await tx.order.create({
				data: {
					userId: userId,
					itemsInOrder: itemsInOrder,
					subTotal: subTotal,
					tax: tax,
					total: total,

					OrderItem: {
						createMany: {
							data: productsId.map((p) => ({
								quantity: p.quantity,
								size: p.size,
								productId: p.productId,
								price:
									products.find(
										(product) => product.id === p.productId
									)?.price ?? 0,
							})),
						},
					},
				},
			});

			//Validar, so el price es cero, etonces, lanzar un error.

			const { country: countryId, ...resto } = address;
			console.log("address:", address);
			const orderAddress = await tx.orderAddress.create({
				data: {
					orderId: order.id,
					countryId: countryId,
					firstName: resto.firstName,
					lastName: resto.lastName,
					address: resto.address,
					address2: resto.address2,
					postalCode: resto.postalCode,
					city: resto.city,
					phone: resto.phone,
				},
			});

			//Verificar valores negativos en los productos
			updatedProducts.forEach((product) => {
				if (product.inStock < 0) {
					//Cancelar Tansaccion
					throw new Error(
						`${product.title}, no tiene inventario suficiente.`
					);
				}
			});

			//3. Crear Direccion de Orden

			return {
				updateProducts: updatedProducts,
				order: order,
				orderAddress: orderAddress,
			};
		});

		return {
			ok: true,
			order: prismaTx.order,
			prismaTx,
		};
	} catch (error: any) {
		console.log(error?.message);
		return {
			ok: false,
			message: error?.message,
		};
	}
};
