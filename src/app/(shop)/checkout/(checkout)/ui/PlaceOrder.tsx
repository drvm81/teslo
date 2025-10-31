'use client'

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import clsx from "clsx"
import { useShallow } from "zustand/shallow"

import { placeOrder } from "@/actions"
import { useAddressStore, useCartStore } from "@/store"
import { currencyFormat } from "@/utils"
import EmptyPage from "@/app/(shop)/empty/page"

export const PlaceOrder = () => {

	const router = useRouter()
	const [loaded, setLoaded] = useState(false)
	const [isPlaceOrder, setIsPlaceOrder] = useState(false)
	const [errorMesage, setErrorMesage] = useState('')

	const { itemsInCart, subTotal, tax, total } = useCartStore(useShallow(state => state.getSumaryInformation()));
	const cart = useCartStore(state => state.cart);
	const clearCart = useCartStore(state => state.clearCart);

	const address = useAddressStore(state => state.address)

	useEffect(() => {
		setLoaded(true);
	}, [])

	const onPlaceOrder = async () => {
		setIsPlaceOrder(true);

		const productInOrder = cart.map(p => ({
			productId: p.id,
			quantity: p.quantity,
			size: p.size
		}));

		//! Server action
		const resp = await placeOrder(productInOrder, address);
		if (!resp.ok) {
			setIsPlaceOrder(false);
			setErrorMesage(resp.message)
			return;
		}

		//* Todo Salio bien
		clearCart();
		router.replace('/orders/' + resp.order!.id)
	}

	if (!loaded) {
		return <p>Cargando...</p>
	}

	if (!itemsInCart) {
		return EmptyPage();
	}

	return (
		<div className="bg-white rounded-xl shadow-xl p-7">
			<h2 className="text-2xl mb-2">Dirección de entrega</h2>
			<div className="mb-10">
				<p>{address.firstName} {address.lastName}</p>
				<p>{address.address}</p>
				<p>{address.address2}</p>
				<p>{address.postalCode}</p>
				<p>{address.city}, {address.country}</p>
				<p>{address.phone}</p>
			</div>

			<div className="w-full h-0.5 rounded bg-gray-200 mb-10" />


			<h2 className="text-2xl mb-2">Resumen de Orden</h2>
			<div className="grid grid-cols-2">
				<span>No. Productos</span>
				<span className="text-right">
					{itemsInCart === 1 ? '1 artítulo' : `${itemsInCart} artículos`}
				</span>

				<span>Subtotal</span>
				<span className="text-right">{currencyFormat(subTotal)}</span>

				<span>Impuestos (15%)</span>
				<span className="text-right">{currencyFormat(tax)}</span>

				<span className="mt-5 text-2xl">Total:</span>
				<span className="mt-5 text-2xl text-right">{currencyFormat(total)}</span>
			</div>

			<div className="mt-5 mb-2 w-full">
				<p className="mb-5">
					<span className="text-xs">
						Al hacer clic en "Ingresar orden", aceptas nuestros <a href="#" className="underline">términos y condiciones</a> y <a href="#" className="underline"> políticas de privacidad</a>
					</span>
				</p>

				<p className="text-red-500">{errorMesage}</p>

				<button disabled={isPlaceOrder}
					//href="/orders/123"
					onClick={onPlaceOrder}
					className={clsx({
						"btn-primary flex justify-center": !isPlaceOrder,
						"btn-disabled flex justify-center": isPlaceOrder
					})}
				>
					Ingresar orden
				</button>
			</div>

		</div>
	)
}
