import clsx from "clsx";
import Image from "next/image";
import { redirect } from "next/navigation";
import { IoCardOutline } from "react-icons/io5";

import { ButtonPayPal, OrderStatus, Title } from "@/components";
import { getOrderById } from "@/actions";
import { currencyFormat } from "@/utils";

interface Props {
  params: Promise<{
    id: string
  }>
}

export default async function OrderIdPage({ params }: Props) {
  const { id } = await params;

  const { order, ok } = await getOrderById(id);
  const address = order!.OrderAddress!;

  if (!ok) {
    redirect('/');
  }
  //  console.log({ productoInCart, address, order })

  //TODO: Verificar acceso a id

  return (
    <div className="felx justify-center items-center mb-72 px-10 sm:px-0">
      <div className="flex flex-col w-[1000px]">
        <Title title={`Orden #${id.split('-').at(-1)}`} />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-10">

          {/* Carrito */}
          <div className="flex flex-col mt-5">

            <OrderStatus isPaid={order?.isPaid ?? false} />

            {/* Items */}
            {
              order?.OrderItem.map(item => (
                <div key={item.producto.slug + '-' + item.size} className="flex mb-5">
                  <Image src={`/products/${item.producto.ProductImage[0].url}`}
                    width={100}
                    height={100}
                    alt={item.producto.title}
                    className="mt-5 rounded"
                  />
                  <div>
                    <p>{item.producto.title}</p>
                    <p>${currencyFormat(item.price)} x {item.quantity}</p>
                    <p className="font-bold">Subtotal: {currencyFormat(item.price * item.quantity)}</p>
                  </div>

                </div>
              ))
            }
          </div>

          {/* Checout - Detalle compra */}
          <div className="bg-white rounded-xl shadow-xl p-7">
            <h2 className="text-2xl mb-2">Dirección de entrega</h2>
            <div className="mb-10">
              <p>{address.firstName} {address.lastName}</p>
              <p>{address.address}</p>
              <p>{address.address2}</p>
              <p>{address.postalCode}</p>
              <p>{address.city}, {address.countryId}</p>
              <p>{address.phone}</p>
            </div>

            <div className="w-full h-0.5 rounded bg-gray-200 mb-10" />


            <h2 className="text-2xl mb-2">Resumen de Orden</h2>
            <div className="grid grid-cols-2">

              <span>No. Productos</span>
              <span className="text-right">
                {order!.itemsInOrder === 1 ? '1 artítulo' : `${order!.itemsInOrder} artículos`}
              </span>

              <span>Subtotal</span>
              <span className="text-right">{currencyFormat(order!.subTotal)}</span>

              <span>Impuestos (15%)</span>
              <span className="text-right">{currencyFormat(order!.tax)}</span>

              <span className="mt-5 text-2xl">Total:</span>
              <span className="mt-5 text-2xl text-right">{currencyFormat(order!.total)}</span>

            </div>

            <div className="mt-5 mb-2 w-full">

              {order!.isPaid
                ? <OrderStatus isPaid={true} />
                : <ButtonPayPal amount={order!.total} orderId={order!.id} />
              }
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}
