import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowDownToLine, ArrowUpFromLine, Eye, Search, X } from 'lucide-react';
import { getPersons, getProducts, getStockMovements, getWarehouses } from '../../../shared/api/clientApi';
import { getApiErrorMessage } from '../../../shared/api/getApiErrorMessage';
import { formatDateTime } from '../../../shared/utils/formatters';

const getId = (record) => record?.id ?? record?._id ?? '';
const getPersonName = (person) => [person?.name, person?.lastName || person?.last_name].filter(Boolean).join(' ') || `ID: ${getId(person)}`;
const getProductName = (product) => product?.name || `ID: ${getId(product)}`;
const getMovementTypeLabel = (type) => ({ E: 'Entrada', IN: 'Entrada', S: 'Salida', OUT: 'Salida' })[type] || type || '—';

export const StockMovementsPage = () => {
  const [movements, setMovements] = useState([]);
  const [people, setPeople] = useState([]);
  const [products, setProducts] = useState([]);
  const [warehouses, setWarehouses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [selectedMovement, setSelectedMovement] = useState(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [movementData, peopleData, productData, warehouseData] = await Promise.all([
        getStockMovements(),
        getPersons(),
        getProducts(),
        getWarehouses(),
      ]);
      setMovements(movementData);
      setPeople(peopleData);
      setProducts(productData);
      setWarehouses(warehouseData);
    } catch (loadError) {
      console.error('Error al cargar los movimientos de stock:', loadError);
      setError(getApiErrorMessage(loadError, 'No se pudieron cargar los movimientos de stock.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void loadData(); }, [loadData]);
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
        {error && <div role="alert" className="flex items-center justify-between rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">{error}<button onClick={() => void loadData()} className="font-bold underline">Reintentar</button></div>}
        <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
          <h2 className="text-lg font-bold text-gray-900">Movimientos de Stock (Kárdex)</h2>
        </div>

        <div className="flex items-center gap-2 rounded-lg border border-gray-200 bg-[#fafafa] px-3 py-2">
          <Search size={16} className="text-gray-400" />
          <input aria-label="Buscar movimientos" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Buscar por tipo, producto, motivo o persona..." className="w-full bg-transparent text-sm outline-none" />
        </div>

        <div className="overflow-x-auto rounded-lg border border-gray-100">
          <table className="w-full min-w-[1050px] border-collapse text-left text-xs">
            <thead><tr className="border-b-2 border-gray-100 text-[10px] font-semibold uppercase text-gray-400">
              <th className="px-3 py-3">ID</th><th className="px-3 py-3">Tipo</th><th className="px-3 py-3">Cantidad</th><th className="px-3 py-3">Motivo</th><th className="px-3 py-3">Producto</th><th className="px-3 py-3">Persona</th><th className="px-3 py-3">Almacén</th><th className="px-3 py-3">Fecha</th><th className="px-3 py-3"></th>
            </tr></thead>
            <tbody className="divide-y divide-gray-100">
              {loading ? <tr><td colSpan="9" className="py-8 text-center text-gray-400">Cargando movimientos...</td></tr>
                : error ? <tr><td colSpan="9" className="py-8 text-center text-red-600">{error}</td></tr>
                  : filteredMovements.length === 0 ? <tr><td colSpan="9" className="py-8 text-center text-gray-400">No se encontraron movimientos de stock.</td></tr>
                    : filteredMovements.map((movement) => {
                      const isEntry = ['E', 'IN'].includes(movement.movementType);
                      return <tr key={movement.id} className="hover:bg-gray-50">
                        <td className="px-3 py-3 font-semibold text-gray-500">{movement.id}</td>
                        <td className="px-3 py-3"><span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-semibold ${isEntry ? 'bg-green-100 text-green-800' : 'bg-rose-100 text-rose-800'}`}>{isEntry ? <ArrowDownToLine size={12} /> : <ArrowUpFromLine size={12} />}{getMovementTypeLabel(movement.movementType)}</span></td>
                        <td className="px-3 py-3 text-gray-700">{movement.quantity ?? '—'}</td>
                        <td className="max-w-40 truncate px-3 py-3 text-gray-700">{movement.reason || '—'}</td>
                        <td className="px-3 py-3 text-gray-700">{getProductName(productsById.get(String(movement.productId)))}</td>
                        <td className="px-3 py-3 text-gray-700">{getPersonName(peopleById.get(String(movement.personId)))}</td>
                        <td className="px-3 py-3 text-gray-700">{warehousesById.get(String(movement.warehouseId))?.name || `ID: ${movement.warehouseId || '—'}`}</td>
                        <td className="px-3 py-3 text-gray-600">{formatDateTime(movement.movementDate)}</td>
                        <td className="px-3 py-3"><button type="button" title="Ver detalles" onClick={() => setSelectedMovement(movement)} className="rounded p-1 text-gray-500 hover:bg-[#e8f5e9] hover:text-[#2e7d32]"><Eye size={17} /></button></td>
                      </tr>;
                    })}
            </tbody>
          </table>
        </div>
      </section>

      {selectedMovement && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={() => setSelectedMovement(null)}>
          <section role="dialog" aria-modal="true" aria-label="Detalle de movimiento" onClick={(event) => event.stopPropagation()} className="w-full max-w-lg overflow-hidden rounded-xl bg-white shadow-2xl">
            <header className="flex items-center justify-between border-b border-[#d0e8d0] bg-[#f1f8f1] px-5 py-4">
              <div className="flex items-center gap-3 text-[#2e7d32]"><span className="text-2xl">📦</span><strong className="text-sm">LOS QUEENS AGRO S.A.C.</strong></div>
              <button onClick={() => setSelectedMovement(null)} aria-label="Cerrar detalle" className="text-gray-500"><X size={19} /></button>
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
    </main>
  );
};
