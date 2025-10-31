"use server";

import { Gender, Product } from "@/generated/prisma";
import { Size } from "@/interfaces";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import fs from "fs";
import path from "path";

//import {v2 as cloudinary} from 'cloudinary';
//cloudinary.config(process.env.CLOUDINARY_URL ?? '')

const productSchema = z.object({
	id: z.uuid().optional().nullable(),
	title: z.string().min(3).max(255),
	slug: z.string().min(3).max(255),
	description: z.string(),
	price: z.coerce
		.number()
		.min(0)
		.transform((val) => Number(val.toFixed(2))),
	inStock: z.coerce
		.number()
		.min(0)
		.transform((val) => Number(val.toFixed(0))),
	categoryId: z.uuid(),
	sizes: z.coerce.string().transform((val) => val.split(",")),
	tags: z.string(),
	gender: z.enum(Gender),
});

export const createUpdateProduct = async (formData: FormData) => {
	const data = Object.fromEntries(formData);
	const productParsed = productSchema.safeParse(data);

	if (!productParsed.success) {
		console.log(productParsed.error);
		return { ok: false };
	}

	const product = productParsed.data;
	product.slug = product.slug.toLowerCase().replace(/ /g, "_").trim();

	const { id, ...rest } = product;

	try {
		const prismaTx = await prisma.$transaction(async (x) => {
			let product: Product;
			const tagsArray = rest.tags
				.split(",")
				.map((tag) => tag.trim().toLowerCase());

			const data = {
				...rest,
				sizes: {
					set: rest.sizes as Size[],
				},
				tags: {
					set: tagsArray,
				},
			};

			if (id) {
				product = await prisma.product.update({
					where: { id },
					data,
				});
			} else {
				product = await prisma.product.create({
					data,
				});
			}

			// Proceso de Carga y Guardado de la Imagenes
			// Recorrer las imagenes y guardarlas
			const objImage = formData.getAll("images");
			if (objImage) {
				// return ['http://url1','http://url2', ...]
				const images = await uploadImageDisk(objImage as any);
				if (!images) {
					throw new Error(
						"No se pudo cargar las imagenes, rollingback"
					);
				}

				await prisma.productImage.createMany({
					data: images.map((img) => ({
						url: img,
						productId: product.id,
					})),
				});
			}
			return {
				product,
			};
		});

		//TODO revalidate path
		revalidatePath("/admin/products");
		revalidatePath(`/admin/product/${prismaTx.product.slug}`);
		revalidatePath(`/products/${product.slug}`);

		return {
			ok: productParsed.success,
			product: prismaTx.product,
		};
	} catch (error) {
		console.log(error);
		//throw new Error("Error al obtener producto por slug");
		return {
			ok: false,
			message: "Revisar los logs, no se pudo actualizar",
		};
	}
};

// const uploadImageCloudinary = async (images: File[]) => {
// 	try {
// 		const uploadPromise = images.map(async (image) => {
// 			try {
// 				const buffer = await image.arrayBuffer();
// 				const base64Image = Buffer.from(buffer).toString("base64");

// 				return cloudinary.uploader
// 					.upload(`data:image/png;base64,${base64Image}`)
// 					.then((r) => r.secure_url);
// 			} catch (error) {
// 				console.log(error);
// 				return null;
// 			}
// 		});

// 		const uploadedImages = await Promise.all(uploadPromise);
// 		return uploadedImages;
// 	} catch (error) {
// 		console.log(error);
// 		return null;
// 	}
// };

const uploadImageDisk = async (images: File[]) => {
	try {
		let respuesta = [''];
		for (let i = 0; i < images.length; i++) {
			const file = images[i];

			const basePath = process.cwd();
			const ruta = path.join(basePath, "public", "products", file.name);
			

			// Asegúrate de que la carpeta exista
			fs.mkdirSync(path.dirname(ruta), { recursive: true });

			 // convertir ArrayBuffer a Buffer y escribir el archivo
            const arrayBuffer = await file.arrayBuffer();
            const buffer = Buffer.from(arrayBuffer);
            await fs.promises.writeFile(ruta, buffer);

			respuesta.push(file.name);
		}
		return respuesta;
	} catch (error) {
		console.log(error);
	}
	return null;
};
