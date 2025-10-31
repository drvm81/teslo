'use client'

import Link from "next/link";
import { generataPaginationNumbers } from "@/utils";
import { redirect, usePathname, useSearchParams } from "next/navigation";
import { IoChevronBackOutline, IoChevronForwardOutline } from "react-icons/io5";
import clsx from "clsx";

interface Props {
	totalPages: number;
}

export const Pagination = ({ totalPages }: Props) => {

	const pathname = usePathname();
	const searchParams = useSearchParams();
	const pageString = searchParams.get('page') ?? 1;
	const pageNumber = +pageString;
	let currentPage = isNaN(pageNumber) ? 1 : pageNumber;
	if (currentPage < 1 || isNaN(pageNumber)) {
		redirect(pathname);
	}
	const allPages = generataPaginationNumbers(currentPage, totalPages);

	const createPageUrl = (pageNumger: number | string) => {
		const params = new URLSearchParams(searchParams);
		if (pageNumger == '...') {
			return `${pathname}?${params.toString()}`
		}

		if (+pageNumger <= 0) {
			return `${pathname}`;
		}

		if (+pageNumger > totalPages) {
			return `${pathname}?${params.toString()}`
		}
		params.set('page', pageNumger.toString());

		return `${pathname}?${params.toString()}`
	}

	return (
		<>
			<div className="flex justify-center text-center mt-10 mb-32">
				<nav aria-label="Page navigation example">
					<ul className="flex list-style-none">
						<li className="page-item">
							<Link className="page-link relative block py-1.5 px-3 border-0 bg-transparent outline-none transition-all duration-300 rounded text-gray-800 hover:text-gray-800 hover:bg-gray-200 focus:shadow-none"
								href={createPageUrl(currentPage - 1)} aria-disabled="true">
								<IoChevronBackOutline />
							</Link>
						</li>

						{allPages.map((page, index) => (
							<li key={index} className="page-item"><Link
								className={
									clsx(
										"page-link relative block py-1.5 px-3 border-0 outline-none transition-all duration-300 rounded text-gray-800 hover:text-gray-800",
										{
											'bg-blue-500 shadow-sm text-white': page === currentPage
										},
										{
											'bg-transparent hover:bg-gray-200 focus:shadow-none': page !== currentPage
										}
									)
								}
								href={createPageUrl(page)}> {page} </Link></li>
						))}

						<li className="page-item">
							<Link className="page-link relative block py-1.5 px-3 border-0 bg-transparent outline-none transition-all duration-300 rounded text-gray-800 hover:text-gray-800 hover:bg-gray-200 focus:shadow-none"
								href={createPageUrl(currentPage + 1)} >
								<IoChevronForwardOutline />
							</Link>
						</li>
					</ul>
				</nav>
			</div>
		</>
	)
}
