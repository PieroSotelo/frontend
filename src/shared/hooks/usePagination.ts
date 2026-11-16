import { useEffect, useState } from 'react'

export const DEFAULT_PAGE_SIZE = 10

export const usePagination = <T,>(
  items: readonly T[],
  resetKey: string,
  pageSize = DEFAULT_PAGE_SIZE,
) => {
  const [page, setPage] = useState(1)
  const totalPages = Math.max(1, Math.ceil(items.length / pageSize))
  const currentPage = Math.min(page, totalPages)
  const startIndex = items.length === 0 ? 0 : (currentPage - 1) * pageSize

  useEffect(() => {
    setPage(1)
  }, [resetKey])

  return {
    pageItems: items.slice(startIndex, startIndex + pageSize),
    currentPage,
    totalPages,
    totalItems: items.length,
    startIndex,
    setPage: (nextPage: number) => {
      setPage(Math.max(1, Math.min(nextPage, totalPages)))
    },
  }
}
