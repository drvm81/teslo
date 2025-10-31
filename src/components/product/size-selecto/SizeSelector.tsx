
import type { Size } from '@/interfaces'
import clsx from 'clsx';

interface Props {
	selectedSize?: Size;
	avaiableSizes: Size[];

	onSizeChanged: (size: Size) => void;
}

export const SizeSelector = ({ selectedSize, avaiableSizes, onSizeChanged }: Props) => {
	return (
		<div className='my-5'>
			<h3 className=''>Talla disponible</h3>
			<div className='flex'>
				{
					avaiableSizes.map(size => (
						<button key={size}
							onClick={() => onSizeChanged(size)}
							className={
								clsx(
									"mx-2 hover:underline text-lg",
									{
										'underline': size === selectedSize
									}
								)
							}>{size}</button>
					))
				}
			</div>

		</div>
	)
}
