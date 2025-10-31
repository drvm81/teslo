import { initialData } from "./seed";
import { PrismaClient } from "../generated/prisma";
import { countries } from "./seed-countries";

async function main() {
	const prisma = new PrismaClient();

	await prisma.orderAddress.deleteMany();
	await prisma.orderItem.deleteMany();
	await prisma.order.deleteMany();

	await prisma.productImage.deleteMany();
	await prisma.product.deleteMany();
	await prisma.category.deleteMany();
	await prisma.userAddress.deleteMany();
	await prisma.user.deleteMany();
	await prisma.country.deleteMany();

	const { users, categories, products } = initialData;

	const categoriesData = categories.map((name) => ({ name }));

	await Promise.all([
		//countries
		prisma.country.createMany({
			data: countries,
		}),
		//user
		prisma.user.createMany({
			data: users,
		}),
		//Categorias
		prisma.category.createMany({
			data: categoriesData,
		}),
	]);

	const categoriesBD = await prisma.category.findMany();
	const categoriesMap = categoriesBD.reduce((map, category) => {
		map[category.name.toLocaleLowerCase()] = category.id;
		return map;
	}, {} as Record<string, string>);

	//Productos
	products.forEach(async (product) => {
		const { type, images, ...resto } = product;
		const dbProduct = await prisma.product.create({
			data: {
				...resto,
				categoryId: categoriesMap[type],
			},
		});
		//Images
		const imageData = images.map((url) => ({
			url,
			productId: dbProduct.id,
		}));

		await prisma.productImage.createMany({
			data: imageData,
		});
	});
	console.log("Datos Cargados");
}

(() => {
	if (process.env.NODE_ENV === "production") return;

	main();
})();
