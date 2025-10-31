// [1,2,3,4,5, ...,7]
// [1,2,3,4,5, ...,49,50]
export const generataPaginationNumbers = (
	currentPage: number,
	totalPages: number
) => {
	if (totalPages <= 7) {
		return Array.from({ length: totalPages }, (_, i) => i + 1); // [1,2,3,4,5,6,7]
	}
	//Si la pag actual esta entre las primeras 3 pag
	if (currentPage <= 3) {
		return [1, 2, 3, "...", totalPages - 1, totalPages];
	}
	//Si la pag actual esta entre las ultimas 3 pag.
	if (currentPage >= totalPages - 2) {
		return [1, 2, "...", totalPages - 2, totalPages - 1, totalPages];
	}
	//Si las pag actual estan entre las intermedias.
	return [
		1,
		"...",
		currentPage - 1,
		currentPage,
		currentPage + 1,
		"...",
		totalPages,
	];
};
