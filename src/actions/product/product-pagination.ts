"use server";

import { Gender } from "@/generated/prisma";
import { prisma } from "@/lib/prisma";

interface PaginationOptions {
	page?: number;
	take?: number;
	gender?: Gender;
}

export const getPaginatedProductsWitImages = async ({
	page = 1,
	take = 12,
	gender,
}: PaginationOptions) => {
	if (isNaN(Number(page))) page = 1;
	if (page < 1) page = 1;
	try {
		//1.- Productos
		const products = await prisma.product.findMany({
			include: {
				ProductImage: {
					take: 2,
					select: {
						url: true,
					},
				},
			},
			skip: (page - 1) * take,
			take,
			where: {
				gender,
			},
		});
		//2.- Obtener el total de paginas
		//todo:
		const totalCount = await prisma.product.count({
			where: {
				gender,
			},
		});
		const totalPages = Math.ceil(totalCount / take);

		return {
			currentePage: page,
			totalPages,
			products: products.map((product) => ({
				...product,
				type: "",
				images: product.ProductImage.map((image) => image.url),
			})),
		};
	} catch (error) {
		throw new Error("No se pudo cargar los produtos");
	}
};
