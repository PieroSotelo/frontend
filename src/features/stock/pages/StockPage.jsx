import React, { useMemo, useState } from 'react';
import { Eye, Plus, Search, X } from 'lucide-react';
import { useStock } from '../hooks/useStock';
import { StockModal } from '../components/StockModal';
import { STOCK_STATUSES } from '../utils/stockForm';
import { formatDateTime } from '../../../shared/utils/formatters';
import { useAccessibleDialog } from '../../../shared/hooks/useAccessibleDialog';
import { usePagination, DEFAULT_PAGE_SIZE } from '../../../shared/hooks/usePagination';
import { OperationNotice } from '../../../shared/components/OperationNotice';
import { PaginationControls } from '../../../shared/components/PaginationControls';
import {
  filterInputClass,
  filterSelectClass,
  iconActionButtonClass,
  primaryActionButtonClass,
} from '../../../shared/styles/controlClasses';
/** @typedef {import('../../../shared/types/api').Stock} Stock */
/** @typedef {import('../../../shared/types/api').StockPayload} StockPayload */

const stockStatuses = STOCK_STATUSES;
/** @param {{id?: string | number, _id?: string} | null | undefined} record */
const getId = (record) => record?.id ?? record?._id ?? '';
/** @param {string | null | undefined} status */
const getStatus = (status) => stockStatuses.find((item) => item.value === status) || {
  label: status || 'Sin estado',
  badge: 'bg-gray-100 text-gray-700',
};

export const StockPage = () => {
  const { stocks, products, warehouses, loading, error, loadData, createStock } = useStock();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedStock, setSelectedStock] = useState(/** @type {Stock | null} */ (null));
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [operationNotice, setOperationNotice] = useState(
    /** @type {import('../../../shared/components/OperationNotice').OperationNoticeState | null} */ (null),
  );
  const stockDialogRef = useAccessibleDialog(Boolean(selectedStock), () => setSelectedStock(null));

  const productsById = useMemo(() => new Map(products.map((product) => [String(getId(product)), product])), [products]);
  const warehousesById = useMemo(() => new Map(warehouses.map((warehouse) => [String(getId(warehouse)), warehouse])), [warehouses]);

  const filteredStocks = stocks.filter((stock) => {
    const term = search.trim().toLowerCase();
    const productName = productsById.get(String(stock.productId))?.name || '';
    const warehouseName = warehousesById.get(String(stock.warehouseId))?.name || '';
    const matchesStatus = statusFilter === 'all' || stock.status === statusFilter;
    const matchesSearch = !term || [
      stock.productId,
      stock.warehouseId,
      stock.quantity,
      productName,
      warehouseName,
    ].some((value) => String(value ?? '').toLowerCase().includes(term));
    return matchesStatus && matchesSearch;
  });
  const {
    pageItems: pageStocks,
    currentPage,
    totalPages,
    totalItems,
    startIndex,
    setPage,
  } = usePagination(filteredStocks, `${search}\u0000${statusFilter}`);

  const handleOpenCreate = () => {
    setOperationNotice(null);
    setIsModalOpen(true);
  };

  const handleCancelModal = () => {
    setIsModalOpen(false);
    setOperationNotice({
      tone: 'info',
      message: 'Registro de stock cancelado. No se guardaron cambios.',
    });
  };

  /** @param {StockPayload} payload */
  const handleSaveStock = async (payload) => {
    setOperationNotice(null);
    try {
      await createStock(payload);
      setIsModalOpen(false);
      const refreshed = await loadData();
      setOperationNotice({
        tone: 'success',
        message: refreshed
          ? 'Stock registrado correctamente.'
          : 'Stock guardado, pero no se pudo actualizar la lista. Reintenta la carga.',
      });
    } catch (saveError) {
      console.error('Error al registrar stock:', saveError);
      throw saveError;
    }
  };

  return (
    <main className="space-y-6 p-6 md:p-8">
      <section className="flex flex-col gap-4 rounded-xl bg-white p-6 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span className="mb-2 inline-block rounded-full bg-[#e8f5e9] px-3 py-1 text-[10px] font-bold uppercase tracking-wide text-[#2e7d32]">Módulo transaccional</span>
          <h1 className="text-xl font-bold text-gray-900">Stock</h1>
          <p className="mt-1 text-xs font-medium text-gray-500">Existencias de productos por almacén</p>
        </div>
        <div className="rounded-lg bg-[#f1f8f1] px-4 py-3 text-xs text-[#2e7d32]"><span className="font-bold">{stocks.length}</span> registros de stock</div>
      </section>

      <section className="space-y-4 rounded-xl bg-white p-6 shadow-sm">
        {error && <div role="alert" className="flex items-center justify-between rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">{error}<button type="button" onClick={() => void loadData()} className="font-bold underline">Reintentar</button></div>}
        <OperationNotice notice={operationNotice} />
        <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
          <h2 className="text-lg font-bold text-gray-900">Gestión de Stock</h2>
          <button
            type="button"
            onClick={handleOpenCreate}
            className={primaryActionButtonClass}
          >
            <Plus size={16} />
            NUEVO STOCK
          </button>
        </div>

        <div className="flex flex-col gap-3 rounded-xl border border-gray-200 bg-[#fafafa] p-3 sm:flex-row sm:items-center">
          <div className="flex flex-1 items-center gap-2">
            <Search size={16} className="text-gray-400" />
            <input aria-label="Buscar stock" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Buscar por producto, almacén o cantidad" className={`${filterInputClass} border-0 bg-transparent text-sm`} />
          </div>
          <label className="flex items-center gap-2 text-xs text-gray-600">Estado:
            <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} className={filterSelectClass}>
              <option value="all">Todos</option>{stockStatuses.map((status) => <option key={status.value} value={status.value}>{status.label}</option>)}
            </select>
          </label>
        </div>

        <div className="overflow-x-auto rounded-lg border border-gray-100">
          <table className="w-full min-w-[850px] border-collapse text-left text-xs">
            <thead><tr className="border-b-2 border-gray-100 text-[10px] font-semibold uppercase text-gray-400">
              <th className="px-3 py-3">ID</th><th className="px-3 py-3">Producto</th><th className="px-3 py-3">Almacén</th><th className="px-3 py-3">Cantidad</th><th className="px-3 py-3">Estado</th><th className="px-3 py-3">Última actualización</th><th className="px-3 py-3 text-center">Acciones</th>
            </tr></thead>
            <tbody className="divide-y divide-gray-100">
              {error ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-red-600">
                    {stocks.length > 0 ? `No se pudo actualizar la lista de stock: ${error}` : error}
                  </td>
                </tr>
              ) : loading ? <tr><td colSpan={7} className="py-8 text-center text-gray-400">Cargando stock...</td></tr>
                : filteredStocks.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="py-8 text-center text-gray-400">
                          {search.trim() || statusFilter !== 'all' ? (
                            <>
                              No hay stock que coincida con los filtros.
                              <button type="button" onClick={() => { setSearch(''); setStatusFilter('all'); }} className="ml-2 font-bold underline">Limpiar filtros</button>
                            </>
                          ) : (
                            'Aún no hay registros de stock.'
                          )}
                        </td>
                      </tr>
                    )
                    : pageStocks.map((stock) => {
                      const status = getStatus(stock.status);
                      return <tr key={stock.id} className="hover:bg-gray-50">
                        <td className="px-3 py-3 font-semibold text-gray-500">{stock.id}</td>
                        <td className="px-3 py-3 text-gray-800">{productsById.get(String(stock.productId))?.name || `Producto ${stock.productId}`}</td>
                        <td className="px-3 py-3 text-gray-700">{warehousesById.get(String(stock.warehouseId))?.name || `Almacén ${stock.warehouseId}`}</td>
                        <td className="px-3 py-3 font-semibold text-gray-800">{stock.quantity ?? '—'}</td>
                        <td className="px-3 py-3"><span className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${status.badge}`}>{status.label}</span></td>
                        <td className="px-3 py-3 text-gray-600">{formatDateTime(stock.lastUpdate)}</td>
                        <td className="px-3 py-3 text-center"><button type="button" aria-label={`Ver información de stock ${stock.id ?? ''}`} onClick={() => setSelectedStock(stock)} className={iconActionButtonClass}><Eye size={17} /></button></td>
                      </tr>;
                    })}
            </tbody>
          </table>
        </div>
        <PaginationControls
          currentPage={currentPage}
          totalPages={totalPages}
          totalItems={totalItems}
          startIndex={startIndex}
          pageSize={DEFAULT_PAGE_SIZE}
          onPageChange={setPage}
        />
      </section>

      {selectedStock && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={() => setSelectedStock(null)}>
          <section ref={stockDialogRef} role="dialog" aria-modal="true" aria-labelledby="stock-detail-title" tabIndex={-1} onClick={(event) => event.stopPropagation()} className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-xl bg-white shadow-2xl">
            <header className="flex items-center justify-between border-b border-[#d0e8d0] bg-[#f1f8f1] px-5 py-4">
              <div className="flex items-center gap-3 text-[#2e7d32]"><span className="text-2xl">📦</span><strong id="stock-detail-title" className="text-sm">Detalle de stock · LOS QUEENS AGRO S.A.C.</strong></div>
              <button type="button" onClick={() => setSelectedStock(null)} aria-label="Cerrar detalle" className="text-gray-500"><X size={19} /></button>
            </header>
            <div className="flex justify-between gap-3 border-b border-gray-100 bg-gray-50 px-5 py-4 text-xs text-gray-600"><span><strong>Fecha:</strong> {formatDateTime(selectedStock.lastUpdate)}</span><span><strong>Estado:</strong> {getStatus(selectedStock.status).label}</span></div>
            <div className="divide-y divide-gray-100 py-2">
              {[
                ['ID Stock', selectedStock.id],
                ['Producto', productsById.get(String(selectedStock.productId))?.name || `Producto ${selectedStock.productId}`],
                ['Almacén', warehousesById.get(String(selectedStock.warehouseId))?.name || `Almacén ${selectedStock.warehouseId}`],
                ['Cantidad', selectedStock.quantity],
                ['Última actualización', formatDateTime(selectedStock.lastUpdate)],
              ].map(([label, value]) => <div key={label} className="flex items-center justify-between gap-4 px-5 py-3 text-xs"><span className="font-semibold uppercase tracking-wide text-gray-500">{label}</span><span className="text-right font-medium text-gray-800">{value ?? '—'}</span></div>)}
            </div>
          </section>
        </div>
      )}
      {isModalOpen && (
        <StockModal
          isOpen={isModalOpen}
          onClose={handleCancelModal}
          onSave={handleSaveStock}
          products={products}
          warehouses={warehouses}
        />
      )}
    </main>
  );
};
