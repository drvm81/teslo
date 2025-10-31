'use client'
import { useState } from "react"

import { Swiper as SwiperObject } from "swiper"
import { Swiper, SwiperSlide } from "swiper/react"
import { Autoplay, FreeMode, Navigation, Thumbs } from "swiper/modules"

import 'swiper/css'
import 'swiper/css/free-mode'
import 'swiper/css/navigation'
import 'swiper/css/thumbs'

import './styles.css'
import Image from "next/image"
import { ProductImage } from "../product-image/ProductImage"

interface Props {
	images: string[];
	title: string;
	className: string;
}

export const ProductSlideShow = ({ images, title, className }: Props) => {

	const [thumbsSwiper, setThumbsSwiper] = useState<SwiperObject>()

	return (
		<div className={className}>
			<Swiper
				spaceBetween={10}
				navigation={true}
				autoplay={{
					delay: 2500
				}}
				thumbs={{ swiper: thumbsSwiper && !thumbsSwiper.destroy ? thumbsSwiper : null }}
				modules={[FreeMode, Navigation, Thumbs, Autoplay]}
				className="mySwiper2"
			>
				{
					images.map(img => (
						<SwiperSlide key={img}>
							<ProductImage
								src={img}
								width={1024}
								height={800}
								alt={title}
								className="rounded-lg object-fill"
							/>
						</SwiperSlide>
					))
				}
			</Swiper>

			<Swiper
				onSwiper={setThumbsSwiper}
				spaceBetween={10}
				slidesPerView={4}
				freeMode={true}
				watchSlidesProgress
				modules={[FreeMode, Navigation, Thumbs]}
				className="mySwiper"
			>
				{
					images.map(img => (
						<SwiperSlide key={img}>
							<Image
								width={300}
								height={300}
								src={`/products/${img}`}
								alt={title}
								className="rounded-lg object-fill"
							/>
						</SwiperSlide>
					))
				}
			</Swiper>
		</div>
	)
}
