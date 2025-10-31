export const revalidate = 604800; // 7 dias

import notFound from "../not-found";
import { titleFont } from "@/config/fonts";
import { ProductMobileSlideShow, ProductSlideShow, QuantitySelector, SizeSelector, StockLabel } from "@/components";
import { getProductBySlug } from "@/actions";
import { Metadata, ResolvingMetadata } from "next";
import { AddToCart } from "./ui/AddToCart";

interface Props {
  params: Promise<{
    slug: string
  }>
}

export async function generateMetadata(
  { params }: Props,
  parent: ResolvingMetadata
): Promise<Metadata> {
  const slug = (await params).slug

  // fetch post information
  const product = await getProductBySlug(slug);

  return {
    title: product?.title ?? 'Producto no encontrado',
    description: product?.description ?? '...',
    openGraph: {
      title: product?.title ?? 'Producto no encontrado',
      description: product?.description ?? '...',
      images: [`/products/${product?.images[1]}`]
    }
  }
}

export default async function ProductSlugPage({ params }: Props) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product) {
    notFound();
    return;
  }

  return (
    <div className="mt-5 mb-20 grid md:grid-cols-3 gap-3">
      {/* Slideshow */}
      <div className="col-span-1 md:col-span-2">
        {/* Mobile */}
        <ProductMobileSlideShow title={product.title} images={product.images} className="block md:hidden" />

        {/* Desktop */}
        <ProductSlideShow title={product.title} images={product.images} className="hidden md:block" />
      </div>
      {/* Detalle */}
      <div className="col-span-1 px-5">
        <StockLabel slug={slug} />
        <h1 className={` ${titleFont.className} antialiased font-bold text-xl`}>
          {product?.title}
        </h1>
        <p className="text-lg mb-5">${product.price}</p>


        <AddToCart product={product as any} />

        {/* Descripcion */}
        <h3 className="font-bold text-sm">Descripción</h3>
        <p className="font-light">
          {product.description}
        </p>

      </div>
    </div>
  );
}
