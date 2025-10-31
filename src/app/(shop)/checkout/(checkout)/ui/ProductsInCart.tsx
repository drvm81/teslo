'use client'

import { useEffect, useState } from "react"
import Image from "next/image"

import { useCartStore } from "@/store"
import { currencyFormat } from "@/utils"
import Link from "next/link"
import { useShallow } from "zustand/shallow"

export const ProductsInCart = () => {

	const { itemsInCart } = useCartStore(useShallow(state => state.getSumaryInformation()));
	const [loadded, setLoadded] = useState(false)
	const productsInCart = useCartStore(state => state.cart);

	useEffect(() => {
		setLoadded(true);
	}, [])

	if (!loadded) {
		return <p>Loadding...</p>
	}
	if (!itemsInCart) {
		return '';
	}

	return (
		<div className="flex flex-col mt-5">

			<span className="text-xl">Ajustar compras</span>
			<Link href="/cart" className="underline mb-5">
				Editar carrito
			</Link>
			{
				productsInCart.map(product => (
					<div key={`${product.slug}_${product.size}`} className="flex mb-5">
						<Image src={`/products/${product.image}`}
							width={100}
							height={100}
							alt={product.title}
							className="mt-5 rounded"
						/>
						<div>
							<span>
								{product.size} - {product.title} ({product.quantity})
							</span>

							<p>{currencyFormat(product.price * product.quantity)}</p>

						</div>

					</div>
				))
			}
		</div>
	)
}
