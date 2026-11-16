type PaginationControlsProps = {
  currentPage: number
  totalPages: number
  totalItems: number
  startIndex: number
  pageSize: number
  onPageChange: (page: number) => void
}

export const PaginationControls = ({
  currentPage,
  totalPages,
  totalItems,
  startIndex,
  pageSize,
  onPageChange,
}: PaginationControlsProps) => {
  const firstItem = totalItems === 0 ? 0 : startIndex + 1
  const lastItem = Math.min(startIndex + pageSize, totalItems)

  return (
    <nav aria-label="Paginación" className="flex flex-col gap-3 text-xs text-gray-600 sm:flex-row sm:items-center sm:justify-between">
      <p role="status">Mostrando {firstItem}–{lastItem} de {totalItems}</p>
      {totalPages > 1 && (
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onPageChange(currentPage - 1)}
            disabled={currentPage === 1}
            className="rounded-lg border border-gray-200 bg-white px-3 py-2 font-semibold outline-none transition hover:bg-gray-50 focus-visible:ring-2 focus-visible:ring-[#609b2e]/30 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Anterior
          </button>
          <span aria-current="page" className="min-w-20 text-center font-semibold">
            Página {currentPage} de {totalPages}
          </span>
          <button
            type="button"
            onClick={() => onPageChange(currentPage + 1)}
            disabled={currentPage === totalPages}
            className="rounded-lg border border-gray-200 bg-white px-3 py-2 font-semibold outline-none transition hover:bg-gray-50 focus-visible:ring-2 focus-visible:ring-[#609b2e]/30 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Siguiente
          </button>
        </div>
      )}
    </nav>
  )
}
