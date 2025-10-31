'use client'

import Link from "next/link"

import { useCartStore } from "@/store"
import { useEffect, useState } from "react"
import { ProductImage, QuantitySelector } from "@/components"

export const ProductsInCart = () => {

	const updateProductToCart = useCartStore(state => state.updateProductToCart);
	const removeProductToCart = useCartStore(state => state.removeProduct);

	const [loadded, setLoadded] = useState(false)
	const productsInCart = useCartStore(state => state.cart);

	useEffect(() => {
		setLoadded(true);
	}, [])

	if (!loadded) {
		return <p>Loadding...</p>
	}

	return (
		<>
			{
				productsInCart.map(product => (
					<div key={`${product.slug}_${product.size}`} className="flex mb-5">
						<ProductImage src={product.image}
							width={100}
							height={100}
							style={{
								width: "100px",
								height: "100px"
							}}
							alt={product.title}
							className="mt-5 rounded"
						/>
						<div>
							<Link href={`/product/${product.slug}`} className="hover:underline cursor-pointer">
								{product.size} - {product.title}
							</Link>
							<p>${product.price}</p>
							<QuantitySelector quantity={product.quantity}
								onQuantityChanged={(value) => updateProductToCart(product, value)}
							/>
							<button className="cursor-pointer hover:underline mt-3"
								onClick={() => removeProductToCart(product)}>
								remover
							</button>

						</div>

					</div>
				))
			}
		</>
	)
}
