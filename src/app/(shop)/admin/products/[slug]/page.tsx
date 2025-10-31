export const revalidate = 604800; // 7 dias

import { getCategories, getProductBySlug } from "@/actions";
import { Title } from "@/components";
import { redirect } from "next/navigation";
import { ProductForm } from "./ProductForm";

interface Props {
  params: Promise<{
    slug: string
  }>
}

export default async function ProductSlugPage({ params }: Props) {
  const { slug } = await params;

  const [product, categories] = await Promise.all([
    getProductBySlug(slug),
    getCategories()
  ])

  // //Todo: New
  // if (!product) {
  //   redirect('/admin/products')
  // }

  const title = (slug === 'new') ? 'Nuevo Producto' : 'Editar Producto';

  return (
    <>
      <Title title={title} />
      <ProductForm product={product ?? {}} categories={categories} />
    </>
  );
}
