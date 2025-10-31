'use client'

import Link from "next/link";

import { titleFont } from "@/config/fonts";
import { useCartStore, useUIStore } from "@/store";
import { useEffect, useState } from "react";
import { IoCartOutline, IoSearchOutline } from "react-icons/io5";

export function TopMenu() {

	const openMenu = useUIStore(state => state.openSideMenu)
	const totalItemInCart = useCartStore(state => state.getTotalItems());

	const [loaded, setLoaded] = useState(false);
	useEffect(() => {
		setLoaded(true);
	}, [])


	return (
		<nav className="flex px-5 justify-between items-center w-full">
			{/* Logo */}
			<div>
				<Link href="/">
					<span className={`${titleFont.className} antialiased font-bold `}>Teslo</span>
					<span> | </span>
				</Link>
			</div>
			{/* Center Menu */}
			<div className="hidden sm:block">
				<Link className="m-2 p-2 rounded-md transition-all hover:bg-gray-100" href='/gender/men'  >Hombre</Link>
				<Link className="m-2 p-2 rounded-md transition-all hover:bg-gray-100" href='/gender/women'>Mujer</Link>
				<Link className="m-2 p-2 rounded-md transition-all hover:bg-gray-100" href='/gender/kid'  >Niño</Link>
			</div>
			{/* Center Menu */}
			<div className="flex items-center">
				<Link href="/search">
					<IoSearchOutline className="w-5 h-5" />
				</Link>
				<Link href={
					(totalItemInCart === 0 && loaded)
						? '/empty'
						: "/cart"
				}>
					<div className="relative">
						{
							(loaded && totalItemInCart > 0) && (
								<span className="absolute text-xs rounded-full px-1 font-bold -top-2 -right-2 bg-blue-700 text-white">
									{totalItemInCart}
								</span>
							)
						}
						<IoCartOutline className="w-5 h-5" />
					</div>
				</Link>

				<button
					onClick={openMenu}
					className="m-2 p-2 rounded-md transition-all hover:bg-gray-100">
					Menu
				</button>
			</div>
		</nav>
	)
}
