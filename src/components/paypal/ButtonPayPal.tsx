'use client'

import { PayPalButtons, usePayPalScriptReducer } from "@paypal/react-paypal-js";
import { CreateOrderActions, CreateOrderData, OnApproveActions, OnApproveData } from '@paypal/paypal-js';
import { paypalCheckPayment, setTransacctionId } from "@/actions";

interface Props {
	orderId: string;
	amount: number;
}

export const ButtonPayPal = ({ orderId, amount }: Props) => {

	const roundAmount = (Math.round(amount * 100)) / 100; // 123.23 2decimales

	const [{ isPending }] = usePayPalScriptReducer();
	if (isPending) {
		return (
			<div className="animate-pulse mb-12">
				<div className="h-11 bg-gray-300 rounded" />
				<div className="h-11 bg-gray-300 rounded mt-3" />
			</div>
		)

	}

	const createOrder = async (data: CreateOrderData, actions: CreateOrderActions): Promise<string> => {

		const transactionId = await actions.order.create({
			intent: "CAPTURE",
			purchase_units: [
				{
					invoice_id: orderId,
					amount: {
						value: `${roundAmount}`,
						currency_code: 'USD'
					}
				}
			]
		})

		//console.log({ transactionId })
		//TODO: Guardar ID
		const { ok, message } = await setTransacctionId(orderId, transactionId)
		if (!ok) {
			throw new Error('No se puede actualizar la orden.')
		}

		return transactionId;
	}

	const approve = async (data: OnApproveData, actions: OnApproveActions) => {

		const details = await actions.order?.capture();
		if (!details) return;

		await paypalCheckPayment(details.id!)

	}

	return (
		<div className="relative z-0">
			<PayPalButtons
				createOrder={createOrder}
				onApprove={approve}
			/>
		</div>
	)
}
