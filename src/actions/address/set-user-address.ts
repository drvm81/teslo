"use server";

import { Address } from "@/interfaces";
import { prisma } from "@/lib/prisma";

export const setUserAddress = async (address: Address, userId: string) => {
	try {
		const newAddress = createOrReplaceAddress(address, userId);
		return {
			ok: true,
			address: newAddress,
		};
	} catch (error) {
		console.log(error);
		return {
			ok: false,
			message: "No se pudo grabar la dirección",
		};
	}
};

const createOrReplaceAddress = async (address: Address, userId: string) => {
	try {
		const storeAddress = await prisma.userAddress.findUnique({
			where: { userId },
		});
		const addressToSave = {
			firstName: address.firstName,
			lastName: address.lastName,
			address: address.address,
			address2: address.address2,
			postalCode: address.postalCode,
			city: address.city,
			phone: address.phone,
			countryId: address.country,
			userId,
		};
		if (!storeAddress) {
			const newAddress = await prisma.userAddress.create({
				data: addressToSave,
			});

			return newAddress;
		}

		const updateAddress = await prisma.userAddress.update({
			where: { userId },
			data: addressToSave,
		});

		return updateAddress;
	} catch (error) {
		console.log(error);
		//throw new Error("No se pudo grabar la dirección");
	}
};

export const deleteAddress = async (userId: string) => {
	try {
		await prisma.userAddress.delete({
			where: { userId },
		});
		return {
			ok: true,
		};
	} catch (error) {
		console.log(error);
		return {
			ok: false,
			messaje: "No se pudo eliminar.",
		};
	}
};
