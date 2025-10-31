import { getPaginatedProductsWitImages } from "@/actions";
import { Pagination, ProductGrid, Title } from "@/components";
import { Gender } from "@/generated/prisma";
import { Product } from "@/interfaces";
import { notFound, redirect } from "next/navigation";

interface Props {
  params: Promise<any>,
  searchParams: Promise<any>
}

export default async function GenderPage({ params, searchParams }: Props) {
  const { gender } = await params;
  let { page } = await searchParams;
  page = page ? parseInt(page) : 1;
  console.log('Genero:', gender);

  const { products, currentePage, totalPages } = await getPaginatedProductsWitImages({ page, gender: gender as Gender })

  if (products.length === 0) {
    redirect(`/gender/${gender}`);
  }

  const labels: Record<string, string> = {
    'men': 'para hombres',
    'women': 'para mujeres',
    'kid': 'para niños',
    'unisex': 'para todos'
  }

  if (products.length === 0) notFound();

  return (
    <>
      <Title title={`Articulos de ${labels[gender]}`} subtitle="Todos los productos" className="mb-2" />
      <ProductGrid products={products as Product[]} />
      <Pagination totalPages={totalPages} />
    </>
  );
}
