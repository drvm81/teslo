//! para cache de objectos
export const revalidate = 60;

import { getPaginatedProductsWitImages } from "@/actions";
import { Pagination, ProductGrid, Title } from "@/components";
import { Product } from "@/interfaces";

import { redirect } from "next/navigation";

interface Props {
  params: Promise<any>
  searchParams: Promise<any>
}

export default async function Home({ params, searchParams }: Props) {

  const { gender } = await params;
  let { page } = await searchParams;
  page = page ? parseInt(page) : 1;

  const { products, currentePage, totalPages } = await getPaginatedProductsWitImages({ page, gender })

  if (products.length === 0) {
    redirect('/');
  }

  return (
    <>
      <Title title="Tienda" subtitle="Todos los productos" className="mb-2" />
      <ProductGrid products={products as Product[]} />
      <Pagination totalPages={totalPages} />
    </>
  );
}
