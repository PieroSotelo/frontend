// @ts-check
import React, { useMemo, useState } from 'react';
import { Eye, Plus, Printer, Search, X } from 'lucide-react';
import { useSales } from '../hooks/useSales';
import { SaleOrderForm } from '../components/SaleOrderForm';
import {
  ACTIVE_STATE,
  DELIVERY_TYPE_LABELS,
  PAYMENT_METHOD_LABELS,
  PERSON_ROLE,
} from '../../../shared/constants/domain';
import { formatCurrency, formatDateTime } from '../../../shared/utils/formatters';
import { useAccessibleDialog } from '../../../shared/hooks/useAccessibleDialog';
import { usePagination, DEFAULT_PAGE_SIZE } from '../../../shared/hooks/usePagination';
import { OperationNotice } from '../../../shared/components/OperationNotice';
import { PaginationControls } from '../../../shared/components/PaginationControls';
import {
  filterInputClass,
  primaryActionButtonClass,
  retryButtonClass,
} from '../../../shared/styles/controlClasses';
import {
  createSaleLookupMaps,
  filterSales,
  getEntityId,
  getPersonName,
  getProductName,
} from '../utils/salesView';

/** @typedef {import('../../../shared/types/api').EntityId} EntityId */
/** @typedef {import('../../../shared/types/api').SaleOrder} SaleOrder */

const deliveryLabels = DELIVERY_TYPE_LABELS;
const paymentLabels = PAYMENT_METHOD_LABELS;
const getId = getEntityId;

export const SalesPage = () => {
  const { sales, people, products, warehouses, loading, error, loadData, registerSale } = useSales();
  const [search, setSearch] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [selectedSaleId, setSelectedSaleId] = useState(/** @type {EntityId | null} */ (null));
  const [notice, setNotice] = useState(
    /** @type {import('../../../shared/components/OperationNotice').OperationNoticeState | null} */ (null),
  );
  const saleDialogRef = useAccessibleDialog(Boolean(selectedSaleId), () => setSelectedSaleId(null));

  const activePeople = useMemo(
    () => people.filter((person) => person.role === PERSON_ROLE.CLIENT && person.state === ACTIVE_STATE),
    [people],
  );
  const activeProducts = useMemo(
    () => products.filter((product) => product.state === ACTIVE_STATE),
    [products],
  );
  const activeWarehouses = useMemo(
    () => warehouses.filter((warehouse) => warehouse.state === ACTIVE_STATE),
    [warehouses],
  );
  const { peopleById, productsById, warehousesById } = useMemo(
    () => createSaleLookupMaps(people, products, warehouses),
    [people, products, warehouses],
  );
  const selectedSale = useMemo(
    () => sales.find((sale) => String(getId(sale)) === String(selectedSaleId)) || null,
    [sales, selectedSaleId],
  );

  const filteredSales = useMemo(
    () => filterSales(sales, search, peopleById, productsById),
    [sales, search, peopleById, productsById],
  );
  const {
    pageItems: pageSales,
    currentPage,
    totalPages,
    totalItems,
    startIndex,
    setPage,
  } = usePagination(filteredSales, search);

  /** @param {boolean} refreshed */
  const handleSaleCreated = (refreshed) => {
    setFormOpen(false);
    setNotice({
      tone: 'success',
      message: refreshed
        ? 'La venta se registró correctamente.'
        : 'La venta se registró, pero no se pudo actualizar la lista. Reintenta la carga.',
    });
  };

  const handleCancelSaleForm = () => {
    setFormOpen(false);
    setNotice({
      tone: 'info',
      message: 'Registro de venta cancelado. No se guardaron cambios.',
    });
  };

  /** @param {SaleOrder} sale */
  const getSaleProducts = (sale) => (sale.items || []).map((item) => getProductName(productsById.get(String(item.productId)))).join(', ') || '—';
  /** @param {SaleOrder} sale */
  const getSaleQuantities = (sale) => (sale.items || []).map((item) => item.quantity ?? '—').join(', ') || '—';

  return (
    <main className="space-y-6 p-6 md:p-8">
      <section className="flex flex-col gap-4 rounded-xl bg-white p-6 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span className="mb-2 inline-block rounded-full bg-[#e8f5e9] px-3 py-1 text-[10px] font-bold uppercase tracking-wide text-[#2e7d32]">Módulo transaccional</span>
          <h1 className="text-xl font-bold text-gray-900">Ventas</h1>
          <p className="mt-1 text-xs font-medium text-gray-500">Registro y consulta de pedidos de venta</p>
        </div>
        <div className="rounded-lg bg-[#f1f8f1] px-4 py-3 text-xs text-[#2e7d32]">
          {loading ? 'Cargando ventas...' : error ? 'Error al cargar ventas' : (
            <><span className="font-bold">{sales.length}</span> ventas registradas</>
          )}
        </div>
      </section>

      <section className="space-y-4 rounded-xl bg-white p-6 shadow-sm">
        {error && (
          <div role="alert" className="flex items-center justify-between rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">
            <span>{error}</span>
            <button type="button" onClick={() => void loadData()} className={retryButtonClass}>Reintentar</button>
          </div>
        )}
        <OperationNotice notice={notice} />
        <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
          <h2 className="text-lg font-bold text-gray-900">Gestión de Ventas</h2>
          {!formOpen && (
            <button
              type="button"
              onClick={() => {
                setNotice(null);
                setFormOpen(true);
              }}
              className={primaryActionButtonClass}
            >
              <Plus size={15} />
              NUEVA VENTA
            </button>
          )}
        </div>

        {formOpen && (
          <SaleOrderForm
            activePeople={activePeople}
            activeProducts={activeProducts}
            activeWarehouses={activeWarehouses}
            productsById={productsById}
            onSubmitSale={registerSale}
            onClose={handleCancelSaleForm}
            onSuccess={handleSaleCreated}
          />
        )}

        <div className="flex items-center gap-2 rounded-lg border border-gray-200 bg-[#fafafa] px-3 py-2">
          <Search size={16} className="text-gray-400" />
          <input aria-label="Buscar ventas" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Buscar por fecha, cliente o productos..." className={`${filterInputClass} border-0 bg-transparent text-sm`} />
        </div>

        <div className="overflow-x-auto rounded-lg border border-gray-100">
          <table className="w-full min-w-[1050px] border-collapse text-left text-xs">
            <thead><tr className="border-b-2 border-gray-100 text-[10px] font-semibold uppercase text-gray-400">
              <th className="px-3 py-3">ID</th><th className="px-3 py-3">Cliente</th><th className="px-3 py-3">Almacén</th><th className="px-3 py-3">Productos</th><th className="px-3 py-3">Cantidad</th><th className="px-3 py-3">Tipo de entrega</th><th className="px-3 py-3">Método de pago</th><th className="px-3 py-3">Fecha de pedido</th><th className="px-3 py-3">Total</th><th className="px-3 py-3"></th>
            </tr></thead>
            <tbody className="divide-y divide-gray-100">
              {error ? (
                <tr>
                  <td colSpan={10} className="py-8 text-center text-red-600">
                    {sales.length > 0 ? `No se pudo actualizar la lista de ventas: ${error}` : error}
                  </td>
                </tr>
              ) : loading ? (
                <tr><td colSpan={10} className="py-8 text-center text-gray-400">Cargando ventas...</td></tr>
              ) : filteredSales.length === 0 ? (
                <tr>
                  <td colSpan={10} className="py-8 text-center text-gray-400">
                    {search.trim() ? (
                      <>
                        No hay ventas que coincidan con la búsqueda.
                        <button type="button" onClick={() => setSearch('')} className="ml-2 font-bold underline">
                          Limpiar búsqueda
                        </button>
                      </>
                    ) : (
                      'Aún no hay ventas registradas.'
                    )}
                  </td>
                </tr>
              ) : pageSales.map((sale) => (
                <tr key={getId(sale)} className="hover:bg-gray-50">
                  <td className="px-3 py-3 font-semibold text-gray-500">{sale.id}</td>
                  <td className="px-3 py-3 text-gray-700">{getPersonName(peopleById.get(String(sale.personId)))}</td>
                  <td className="px-3 py-3 text-gray-700">{warehousesById.get(String(sale.warehouseId))?.name || `ID: ${sale.warehouseId || '—'}`}</td>
                  <td className="max-w-48 truncate px-3 py-3 text-gray-700">{getSaleProducts(sale)}</td>
                  <td className="px-3 py-3 text-gray-700">{getSaleQuantities(sale)}</td>
                  <td className="px-3 py-3 text-gray-700">{deliveryLabels[sale.deliveryType ?? ''] || sale.deliveryType || '—'}</td>
                  <td className="px-3 py-3 text-gray-700">{paymentLabels[sale.paymentMethod ?? ''] || sale.paymentMethod || '—'}</td>
                  <td className="px-3 py-3 text-gray-700">{formatDateTime(sale.saleOrderDate)}</td>
                  <td className="px-3 py-3 font-semibold text-gray-800">{formatCurrency(sale.total)}</td>
                  <td className="px-3 py-3"><button type="button" aria-label={`Ver detalles de venta ${getId(sale)}`} onClick={() => setSelectedSaleId(getId(sale))} className="rounded p-1 text-gray-500 hover:bg-green-50 hover:text-green-700"><Eye size={17} /></button></td>
                </tr>
              ))}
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

      {selectedSale && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={() => setSelectedSaleId(null)}>
          <section ref={saleDialogRef} role="dialog" aria-modal="true" aria-labelledby="sale-detail-title" tabIndex={-1} onClick={(event) => event.stopPropagation()} className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-xl bg-white shadow-2xl">
            <header className="flex items-center justify-between border-b border-[#d0e8d0] bg-[#f1f8f1] px-5 py-4">
              <div className="flex items-center gap-3 text-[#2e7d32]"><span className="text-2xl">🌿</span><strong id="sale-detail-title" className="text-sm">Detalle de venta · LOS QUEENS AGRO S.A.C.</strong></div>
              <div className="flex items-center gap-2">
                <button type="button" onClick={() => window.print()} className="flex items-center gap-1 rounded-md border border-[#c8e6c9] bg-[#e8f5e9] px-3 py-1.5 text-xs font-semibold text-[#2e7d32]"><Printer size={14} /> PDF</button>
                <button type="button" onClick={() => setSelectedSaleId(null)} aria-label="Cerrar detalle" className="p-1 text-gray-500"><X size={19} /></button>
              </div>
            </header>
            <div className="flex justify-between gap-4 border-b border-gray-100 bg-gray-50 px-5 py-4 text-xs text-gray-600">
              <span><strong>Fecha:</strong> {formatDateTime(selectedSale.saleOrderDate)}</span>
              <span><strong>Cliente:</strong> {getPersonName(peopleById.get(String(selectedSale.personId)))}</span>
            </div>
            <div className="max-h-72 overflow-y-auto">
              <table className="w-full text-left text-xs">
                <thead><tr className="bg-gray-100 text-[10px] font-semibold uppercase text-gray-600"><th className="px-5 py-3">Cantidad</th><th className="px-5 py-3">Producto</th><th className="px-5 py-3">Subtotal</th></tr></thead>
                <tbody className="divide-y divide-gray-100">
                  {(selectedSale.items || []).map((item, index) => <tr key={item.id || `${item.productId}-${index}`}><td className="px-5 py-3">{item.quantity}</td><td className="px-5 py-3">{getProductName(productsById.get(String(item.productId)))}</td><td className="px-5 py-3">{formatCurrency(item.subTotal)}</td></tr>)}
                  {(!selectedSale.items || selectedSale.items.length === 0) && <tr><td colSpan={3} className="px-5 py-8 text-center text-gray-400">No hay productos en esta venta.</td></tr>}
                </tbody>
              </table>
            </div>
            <div className="flex justify-end gap-4 border-t-2 border-gray-200 bg-gray-50 px-5 py-4 text-sm font-bold text-gray-900"><span>TOTAL</span><span>{formatCurrency(selectedSale.total)}</span></div>
            <footer className="flex justify-between gap-4 border-t border-gray-100 bg-gray-50 px-5 py-3 text-xs text-gray-500">
              <span>Entrega: {deliveryLabels[selectedSale.deliveryType ?? ''] || selectedSale.deliveryType || '—'}</span><span>Pago: {paymentLabels[selectedSale.paymentMethod ?? ''] || selectedSale.paymentMethod || '—'}</span>
            </footer>
          </section>
        </div>
      )}
    </main>
  );
};
