import React, { useMemo, useState } from 'react';
import { ArrowDownToLine, ArrowUpFromLine, Eye, Plus, Search, X } from 'lucide-react';
import { useStockMovements } from '../hooks/useStockMovements';
import { StockMovementModal } from '../components/StockMovementModal';
import {
  isStockMovementEntry,
  STOCK_MOVEMENT_TYPE_LABELS,
} from '../../../shared/constants/domain';
import { formatDateTime } from '../../../shared/utils/formatters';
import { useAccessibleDialog } from '../../../shared/hooks/useAccessibleDialog';
import { usePagination, DEFAULT_PAGE_SIZE } from '../../../shared/hooks/usePagination';
import { OperationNotice } from '../../../shared/components/OperationNotice';
import { PaginationControls } from '../../../shared/components/PaginationControls';
import {
  filterInputClass,
  iconActionButtonClass,
  movementStatusClasses,
  primaryActionButtonClass,
} from '../../../shared/styles/controlClasses';
/** @typedef {import('../../../shared/types/api').Person} Person */
/** @typedef {import('../../../shared/types/api').Product} Product */
/** @typedef {import('../../../shared/types/api').StockMovement} StockMovement */
/** @typedef {import('../../../shared/types/api').StockMovementPayload} StockMovementPayload */

/** @param {{id?: string | number, _id?: string} | null | undefined} record */
const getId = (record) => record?.id ?? record?._id ?? '';
/** @param {Person | undefined} person */
const getPersonName = (person) => [person?.name, person?.lastName || person?.last_name].filter(Boolean).join(' ') || `ID: ${getId(person)}`;
/** @param {Product | undefined} product */
const getProductName = (product) => product?.name || `ID: ${getId(product)}`;
/** @param {string | null | undefined} type */
const getMovementTypeLabel = (type) => STOCK_MOVEMENT_TYPE_LABELS[type ?? ''] || type || '—';

export const StockMovementsPage = () => {
  const { movements, people, products, warehouses, loading, error, loadData, createStockMovement } = useStockMovements();
  const [search, setSearch] = useState('');
  const [selectedMovement, setSelectedMovement] = useState(/** @type {StockMovement | null} */ (null));
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [operationNotice, setOperationNotice] = useState(
    /** @type {import('../../../shared/components/OperationNotice').OperationNoticeState | null} */ (null),
  );
  const movementDialogRef = useAccessibleDialog(Boolean(selectedMovement), () => setSelectedMovement(null));
  const peopleById = useMemo(() => new Map(people.map((person) => [String(getId(person)), person])), [people]);
  const productsById = useMemo(() => new Map(products.map((product) => [String(getId(product)), product])), [products]);
  const warehousesById = useMemo(() => new Map(warehouses.map((warehouse) => [String(getId(warehouse)), warehouse])), [warehouses]);

  const filteredMovements = movements.filter((movement) => {
    const term = search.trim().toLowerCase();
    if (!term) return true;
    const productName = getProductName(productsById.get(String(movement.productId)));
    const personName = getPersonName(peopleById.get(String(movement.personId)));
    const warehouseName = warehousesById.get(String(movement.warehouseId))?.name || '';
    return [
      movement.id,
      getMovementTypeLabel(movement.movementType),
      movement.movementType,
      movement.reason,
      movement.movementDate,
      productName,
      personName,
      warehouseName,
    ].some((value) => String(value ?? '').toLowerCase().includes(term));
  });
  const {
    pageItems: pageMovements,
    currentPage,
    totalPages,
    totalItems,
    startIndex,
    setPage,
  } = usePagination(filteredMovements, search);

  const handleOpenCreate = () => {
    setOperationNotice(null);
    setIsModalOpen(true);
  };

  const handleCancelModal = () => {
    setIsModalOpen(false);
    setOperationNotice({
      tone: 'info',
      message: 'Registro de movimiento de stock cancelado. No se guardaron cambios.',
    });
  };

  /** @param {StockMovementPayload} payload */
  const handleSaveMovement = async (payload) => {
    setOperationNotice(null);
    try {
      await createStockMovement(payload);
      setIsModalOpen(false);
      const refreshed = await loadData();
      setOperationNotice({
        tone: 'success',
        message: refreshed
          ? 'Movimiento de stock registrado correctamente.'
          : 'Movimiento guardado, pero no se pudo actualizar la lista. Reintenta la carga.',
      });
    } catch (saveError) {
      console.error('Error al registrar movimiento de stock:', saveError);
      throw saveError;
    }
  };

  return (
    <main className="relative space-y-6 p-6 md:p-8">
      <section className="flex flex-col gap-4 rounded-xl bg-white p-6 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span className="mb-2 inline-block rounded-full bg-[#e8f5e9] px-3 py-1 text-[10px] font-bold uppercase tracking-wide text-[#2e7d32]">Módulo transaccional</span>
          <h1 className="text-xl font-bold text-gray-900">Movimientos de Stock (Kárdex)</h1>
          <p className="mt-1 text-xs font-medium text-gray-500">Registro y consulta de entradas y salidas de inventario</p>
        </div>
        <div className="rounded-lg bg-[#f1f8f1] px-4 py-3 text-xs text-[#2e7d32]"><span className="font-bold">{movements.length}</span> movimientos registrados</div>
      </section>

      <section className="space-y-4 rounded-xl bg-white p-6 shadow-sm">
        {error && <div role="alert" className="flex items-center justify-between rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">{error}<button type="button" onClick={() => void loadData()} className="font-bold underline">Reintentar</button></div>}
        <OperationNotice notice={operationNotice} />
        <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
          <h2 className="text-lg font-bold text-gray-900">Movimientos de Stock (Kárdex)</h2>
          <button
            type="button"
            onClick={handleOpenCreate}
            className={primaryActionButtonClass}
          >
            <Plus size={16} />
            NUEVO MOVIMIENTO
          </button>
        </div>

        <div className="flex items-center gap-2 rounded-lg border border-gray-200 bg-[#fafafa] px-3 py-2">
          <Search size={16} className="text-gray-400" />
          <input aria-label="Buscar movimientos" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Buscar por tipo, producto, motivo o persona..." className={`${filterInputClass} border-0 bg-transparent text-sm`} />
        </div>

        <div className="overflow-x-auto rounded-lg border border-gray-100">
          <table className="w-full min-w-[1050px] border-collapse text-left text-xs">
            <thead><tr className="border-b-2 border-gray-100 text-[10px] font-semibold uppercase text-gray-400">
              <th className="px-3 py-3">ID</th><th className="px-3 py-3">Tipo</th><th className="px-3 py-3">Cantidad</th><th className="px-3 py-3">Motivo</th><th className="px-3 py-3">Producto</th><th className="px-3 py-3">Persona</th><th className="px-3 py-3">Almacén</th><th className="px-3 py-3">Fecha</th><th className="px-3 py-3"></th>
            </tr></thead>
            <tbody className="divide-y divide-gray-100">
              {error ? (
                <tr>
                  <td colSpan={9} className="py-8 text-center text-red-600">
                    {movements.length > 0 ? `No se pudo actualizar la lista de movimientos: ${error}` : error}
                  </td>
                </tr>
              ) : loading ? <tr><td colSpan={9} className="py-8 text-center text-gray-400">Cargando movimientos...</td></tr>
                : filteredMovements.length === 0 ? (
                      <tr>
                        <td colSpan={9} className="py-8 text-center text-gray-400">
                          {search.trim() ? (
                            <>
                              No hay movimientos que coincidan con la búsqueda.
                              <button type="button" onClick={() => setSearch('')} className="ml-2 font-bold underline">Limpiar búsqueda</button>
                            </>
                          ) : (
                            'Aún no hay movimientos de stock.'
                          )}
                        </td>
                      </tr>
                    )
                    : pageMovements.map((movement) => {
                      const isEntry = isStockMovementEntry(movement.movementType);
                      return <tr key={movement.id} className="hover:bg-gray-50">
                        <td className="px-3 py-3 font-semibold text-gray-500">{movement.id}</td>
                        <td className="px-3 py-3"><span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-semibold ${isEntry ? movementStatusClasses.entry : movementStatusClasses.exit}`}>{isEntry ? <ArrowDownToLine size={12} /> : <ArrowUpFromLine size={12} />}{getMovementTypeLabel(movement.movementType)}</span></td>
                        <td className="px-3 py-3 text-gray-700">{movement.quantity ?? '—'}</td>
                        <td className="max-w-40 truncate px-3 py-3 text-gray-700">{movement.reason || '—'}</td>
                        <td className="px-3 py-3 text-gray-700">{getProductName(productsById.get(String(movement.productId)))}</td>
                        <td className="px-3 py-3 text-gray-700">{getPersonName(peopleById.get(String(movement.personId)))}</td>
                        <td className="px-3 py-3 text-gray-700">{warehousesById.get(String(movement.warehouseId))?.name || `ID: ${movement.warehouseId || '—'}`}</td>
                        <td className="px-3 py-3 text-gray-600">{formatDateTime(movement.movementDate)}</td>
                        <td className="px-3 py-3"><button type="button" aria-label={`Ver detalles del movimiento ${movement.id ?? ''}`} onClick={() => setSelectedMovement(movement)} className={iconActionButtonClass}><Eye size={17} /></button></td>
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

      {selectedMovement && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={() => setSelectedMovement(null)}>
          <section ref={movementDialogRef} role="dialog" aria-modal="true" aria-labelledby="movement-detail-title" tabIndex={-1} onClick={(event) => event.stopPropagation()} className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-xl bg-white shadow-2xl">
            <header className="flex items-center justify-between border-b border-[#d0e8d0] bg-[#f1f8f1] px-5 py-4">
              <div className="flex items-center gap-3 text-[#2e7d32]"><span className="text-2xl">📦</span><strong id="movement-detail-title" className="text-sm">Detalle de movimiento · LOS QUEENS AGRO S.A.C.</strong></div>
              <button type="button" onClick={() => setSelectedMovement(null)} aria-label="Cerrar detalle" className="text-gray-500"><X size={19} /></button>
            </header>
            <div className="flex justify-between gap-3 border-b border-gray-100 bg-gray-50 px-5 py-4 text-xs text-gray-600"><span><strong>Fecha:</strong> {formatDateTime(selectedMovement.movementDate)}</span><span><strong>Persona:</strong> {getPersonName(peopleById.get(String(selectedMovement.personId)))}</span></div>
            <div className="divide-y divide-gray-100 py-2">
              {[
                ['ID Movimiento', selectedMovement.id],
                ['Tipo', getMovementTypeLabel(selectedMovement.movementType)],
                ['Producto', getProductName(productsById.get(String(selectedMovement.productId)))],
                ['Cantidad', selectedMovement.quantity],
                ['Almacén', warehousesById.get(String(selectedMovement.warehouseId))?.name || selectedMovement.warehouseId],
                ['Motivo', selectedMovement.reason],
                ...(selectedMovement.orderDetailsId ? [['ID Orden', selectedMovement.orderDetailsId]] : []),
              ].map(([label, value]) => <div key={label} className="flex items-center justify-between gap-4 px-5 py-3 text-xs"><span className="font-semibold uppercase tracking-wide text-gray-500">{label}</span><span className="text-right font-medium text-gray-800">{value ?? '—'}</span></div>)}
            </div>
          </section>
        </div>
      )}
      {isModalOpen && (
        <StockMovementModal
          isOpen={isModalOpen}
          onClose={handleCancelModal}
          onSave={handleSaveMovement}
          people={people}
          products={products}
          warehouses={warehouses}
        />
      )}
    </main>
  );
};
