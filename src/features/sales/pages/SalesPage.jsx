import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Eye, Plus, Printer, Search, X } from 'lucide-react';
import { createSaleOrder, getSaleOrders, getPersons, getProducts, getWarehouses } from '../../../shared/api/clientApi';
import { getApiErrorMessage } from '../../../shared/api/getApiErrorMessage';
import { ACTIVE_STATE } from '../../../shared/constants/domain';
import { formatCurrency, formatDateTime } from '../../../shared/utils/formatters';

const deliveryLabels = { DO: 'Delivery', LO: 'Recojo en tienda' };
const paymentLabels = { EF: 'Efectivo', YA: 'Yape', PL: 'Plin', TR: 'Tarjeta' };
const fieldClass = 'w-full rounded-lg border border-[#dde5dd] bg-[#fafafa] px-3 py-2.5 text-sm text-gray-800 outline-none transition focus:border-[#609b2e] focus:bg-white focus:ring-2 focus:ring-[#609b2e]/10';

const getId = (record) => record?.id ?? record?._id ?? '';
const getPersonName = (person) => [person?.name, person?.lastName || person?.last_name].filter(Boolean).join(' ') || `ID: ${getId(person)}`;
const getProductName = (product) => product?.name || `ID: ${getId(product)}`;

export const SalesPage = () => {
  const [sales, setSales] = useState([]);
  const [people, setPeople] = useState([]);
  const [products, setProducts] = useState([]);
  const [warehouses, setWarehouses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [selectedSale, setSelectedSale] = useState(null);
  const [form, setForm] = useState({
    personId: '',
    warehouseId: '',
    deliveryType: '',
    paymentMethod: '',
    notes: '',
    items: [{ productId: '', quantity: '1' }],
  });
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [notice, setNotice] = useState('');

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [saleData, peopleData, productData, warehouseData] = await Promise.all([
        getSaleOrders(),
        getPersons(),
        getProducts(),
        getWarehouses(),
      ]);
      setSales(saleData);
      setPeople(peopleData);
      setProducts(productData);
      setWarehouses(warehouseData);
      return true;
    } catch (loadError) {
      console.error('Error al cargar las ventas y sus opciones:', loadError);
      setError(getApiErrorMessage(loadError, 'No se pudieron cargar las ventas.'));
      return false;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void loadData(); }, [loadData]);

  const activePeople = useMemo(() => people.filter((person) => person.role === 'CLI' && person.state === ACTIVE_STATE), [people]);
  const activeProducts = useMemo(() => products.filter((product) => product.state === ACTIVE_STATE), [products]);
  const activeWarehouses = useMemo(() => warehouses.filter((warehouse) => warehouse.state === ACTIVE_STATE), [warehouses]);
  const peopleById = useMemo(() => new Map(people.map((person) => [String(getId(person)), person])), [people]);
  const productsById = useMemo(() => new Map(products.map((product) => [String(getId(product)), product])), [products]);
  const warehousesById = useMemo(() => new Map(warehouses.map((warehouse) => [String(getId(warehouse)), warehouse])), [warehouses]);

  const filteredSales = sales.filter((sale) => {
    const term = search.trim().toLowerCase();
    if (!term) return true;
    const itemNames = (sale.items || []).map((item) => getProductName(productsById.get(String(item.productId)))).join(' ');
    const customer = getPersonName(peopleById.get(String(sale.personId)));
    const saleDate = sale.saleOrderDate || '';
    return [sale.id, customer, itemNames, saleDate, sale.paymentMethod, sale.deliveryType]
      .some((value) => String(value ?? '').toLowerCase().includes(term));
  });

  const resetForm = () => {
    setForm({
      personId: '',
      warehouseId: '',
      deliveryType: '',
      paymentMethod: '',
      notes: '',
      items: [{ productId: '', quantity: '1' }],
    });
    setFormError('');
  };

  const updateItem = (index, key, value) => {
    setForm((current) => ({
      ...current,
      items: current.items.map((item, itemIndex) => itemIndex === index ? { ...item, [key]: value } : item),
    }));
  };

  const addItem = () => {
    if (form.items.length >= 5) {
      setFormError('Máximo 5 productos por venta.');
      return;
    }
    setFormError('');
    setForm((current) => ({ ...current, items: [...current.items, { productId: '', quantity: '1' }] }));
  };

  const submitSale = async (event) => {
    event.preventDefault();
    setFormError('');
    setNotice('');
    if (!form.personId || !form.warehouseId || !form.deliveryType || !form.paymentMethod ||
        form.items.some((item) => !item.productId || !Number.isInteger(Number(item.quantity)) || Number(item.quantity) < 1)) {
      setFormError('Completa los datos de la venta y agrega al menos un producto con cantidad válida.');
      return;
    }

    setSaving(true);
    try {
      await createSaleOrder({
        personId: form.personId,
        warehouseId: form.warehouseId,
        deliveryType: form.deliveryType,
        paymentMethod: form.paymentMethod,
        notes: form.notes.trim(),
        items: form.items.map((item) => ({ productId: item.productId, quantity: Number(item.quantity) })),
      });
      setFormOpen(false);
      resetForm();
      const refreshed = await loadData();
      setNotice(refreshed
        ? 'La venta se registró correctamente.'
        : 'La venta se registró, pero no se pudo actualizar la lista. Reintenta la carga.');
    } catch (saveError) {
      console.error('Error al registrar la venta:', saveError);
      setFormError(getApiErrorMessage(saveError, 'No se pudo registrar la venta.'));
    } finally {
      setSaving(false);
    }
  };

  const getSaleProducts = (sale) => (sale.items || []).map((item) => getProductName(productsById.get(String(item.productId)))).join(', ') || '—';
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
          <span className="font-bold">{sales.length}</span> ventas registradas
        </div>
      </section>

      <section className="space-y-4 rounded-xl bg-white p-6 shadow-sm">
        {error && <div role="alert" className="flex items-center justify-between rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">{error}<button onClick={() => void loadData()} className="font-bold underline">Reintentar</button></div>}
        {notice && <div role="status" className="rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-xs font-medium text-green-700">{notice}</div>}
        <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
          <h2 className="text-lg font-bold text-gray-900">Gestión de Ventas</h2>
          {!formOpen && <button onClick={() => { resetForm(); setFormOpen(true); }} className="rounded-md bg-[#609b2e] px-5 py-2.5 text-xs font-bold tracking-wide text-white transition hover:bg-[#4d7c24]"><Plus size={15} className="mr-2 inline" />NUEVA VENTA</button>}
        </div>

        {formOpen && (
          <section className="overflow-hidden rounded-lg border border-gray-200">
            <header className="flex items-center justify-between border-b border-gray-200 bg-[#f9f9f9] px-5 py-3">
              <h3 className="text-sm font-bold text-gray-900">Registrar Venta</h3>
              <button onClick={() => setFormOpen(false)} aria-label="Cerrar formulario" className="text-lg text-gray-500 hover:text-gray-800"><X size={18} /></button>
            </header>
            <form onSubmit={submitSale} className="space-y-4 p-5">
              {formError && <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-xs text-red-700">{formError}</p>}
              <div className="grid gap-3 md:grid-cols-2">
                <label className="space-y-1 text-[11px] font-bold uppercase tracking-wide text-gray-600">Cliente *
                  <select required value={form.personId} onChange={(event) => setForm({ ...form, personId: event.target.value })} className={fieldClass}>
                    <option value="">-- Seleccionar cliente --</option>
                    {activePeople.map((person) => <option key={getId(person)} value={getId(person)}>{getPersonName(person)}</option>)}
                  </select>
                </label>
                <label className="space-y-1 text-[11px] font-bold uppercase tracking-wide text-gray-600">Almacén *
                  <select required value={form.warehouseId} onChange={(event) => setForm({ ...form, warehouseId: event.target.value })} className={fieldClass}>
                    <option value="">-- Seleccionar almacén --</option>
                    {activeWarehouses.map((warehouse) => <option key={getId(warehouse)} value={getId(warehouse)}>{warehouse.name}</option>)}
                  </select>
                </label>
                <label className="space-y-1 text-[11px] font-bold uppercase tracking-wide text-gray-600">Tipo de entrega *
                  <select required value={form.deliveryType} onChange={(event) => setForm({ ...form, deliveryType: event.target.value })} className={fieldClass}>
                    <option value="">-- Seleccionar --</option><option value="DO">Delivery</option><option value="LO">Recojo en tienda</option>
                  </select>
                </label>
                <label className="space-y-1 text-[11px] font-bold uppercase tracking-wide text-gray-600">Método de pago *
                  <select required value={form.paymentMethod} onChange={(event) => setForm({ ...form, paymentMethod: event.target.value })} className={fieldClass}>
                    <option value="">-- Seleccionar --</option><option value="EF">Efectivo</option><option value="YA">Yape</option><option value="PL">Plin</option><option value="TR">Tarjeta</option>
                  </select>
                </label>
              </div>
              <label className="block space-y-1 text-[11px] font-bold uppercase tracking-wide text-gray-600">Notas
                <input value={form.notes} onChange={(event) => setForm({ ...form, notes: event.target.value })} maxLength={500} placeholder="Agregue un mensaje..." className={fieldClass} />
              </label>
              <div className="rounded-lg border border-[#e8f0e9] bg-[#f9fbf9] p-4">
                <div className="mb-3 flex items-center justify-between">
                  <h4 className="text-xs font-bold uppercase tracking-wide text-gray-600">Productos *</h4>
                  <button type="button" onClick={addItem} className="rounded-md border border-[#c8e6c9] bg-[#e8f5e9] px-3 py-1.5 text-xs font-semibold text-[#2e7d32] hover:bg-[#c8e6c9]">+ Agregar producto</button>
                </div>
                <div className="space-y-2">
                  {form.items.map((item, index) => {
                    const selectedIds = form.items.filter((_, otherIndex) => otherIndex !== index).map((current) => current.productId);
                    return (
                      <div key={index} className="flex flex-col items-end gap-2 rounded-lg border border-[#e0ebe0] bg-white p-3 sm:flex-row">
                        <label className="w-full flex-1 space-y-1 text-[10px] font-bold uppercase text-gray-500">Producto
                          <select required value={item.productId} onChange={(event) => updateItem(index, 'productId', event.target.value)} className={fieldClass}>
                            <option value="">-- Seleccionar producto --</option>
                            {activeProducts.filter((product) => !selectedIds.includes(String(getId(product)))).map((product) => (
                              <option key={getId(product)} value={getId(product)}>{product.name} · Stock: {product.quantity ?? 0}</option>
                            ))}
                          </select>
                        </label>
                        <label className="w-full sm:w-36 space-y-1 text-[10px] font-bold uppercase text-gray-500">Cantidad
                          <input required type="number" min="1" step="1" value={item.quantity} onChange={(event) => updateItem(index, 'quantity', event.target.value)} className={fieldClass} />
                        </label>
                        <button type="button" title="Quitar producto" disabled={form.items.length === 1} onClick={() => setForm((current) => ({ ...current, items: current.items.filter((_, itemIndex) => itemIndex !== index) }))} className="rounded-md bg-red-50 px-3 py-2.5 text-sm text-red-700 disabled:opacity-30">×</button>
                      </div>
                    );
                  })}
                </div>
              </div>
              <div className="flex justify-end gap-2 border-t border-[#e8f0e9] pt-4">
                <button type="button" onClick={() => setFormOpen(false)} className="rounded-lg border border-gray-200 bg-gray-50 px-4 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-100">Cancelar</button>
                <button disabled={saving || !activePeople.length || !activeWarehouses.length || !activeProducts.length} className="rounded-lg bg-[#609b2e] px-5 py-2 text-xs font-semibold text-white hover:bg-[#4d7c24] disabled:cursor-not-allowed disabled:opacity-50">{saving ? 'Guardando...' : 'Guardar Venta'}</button>
              </div>
              {(!activePeople.length || !activeWarehouses.length || !activeProducts.length) && <p className="text-right text-[11px] text-amber-700">Se requiere al menos un cliente, almacén y producto activo para registrar la venta.</p>}
            </form>
          </section>
        )}

        <div className="flex items-center gap-2 rounded-lg border border-gray-200 bg-[#fafafa] px-3 py-2">
          <Search size={16} className="text-gray-400" />
          <input aria-label="Buscar ventas" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Buscar por fecha, cliente o productos..." className="w-full bg-transparent text-sm outline-none" />
        </div>

        <div className="overflow-x-auto rounded-lg border border-gray-100">
          <table className="w-full min-w-[1050px] border-collapse text-left text-xs">
            <thead><tr className="border-b-2 border-gray-100 text-[10px] font-semibold uppercase text-gray-400">
              <th className="px-3 py-3">ID</th><th className="px-3 py-3">Cliente</th><th className="px-3 py-3">Almacén</th><th className="px-3 py-3">Productos</th><th className="px-3 py-3">Cantidad</th><th className="px-3 py-3">Tipo de entrega</th><th className="px-3 py-3">Método de pago</th><th className="px-3 py-3">Fecha de pedido</th><th className="px-3 py-3">Total</th><th className="px-3 py-3"></th>
            </tr></thead>
            <tbody className="divide-y divide-gray-100">
              {loading ? <tr><td colSpan="10" className="py-8 text-center text-gray-400">Cargando ventas...</td></tr>
                : error ? <tr><td colSpan="10" className="py-8 text-center text-red-600">{error}</td></tr>
                  : filteredSales.length === 0 ? <tr><td colSpan="10" className="py-8 text-center text-gray-400">No se encontraron ventas.</td></tr>
                    : filteredSales.map((sale) => (
                      <tr key={sale.id} className="hover:bg-gray-50">
                        <td className="px-3 py-3 font-semibold text-gray-500">{sale.id}</td>
                        <td className="px-3 py-3 text-gray-700">{getPersonName(peopleById.get(String(sale.personId)))}</td>
                        <td className="px-3 py-3 text-gray-700">{warehousesById.get(String(sale.warehouseId))?.name || `ID: ${sale.warehouseId || '—'}`}</td>
                        <td className="max-w-48 truncate px-3 py-3 text-gray-700">{getSaleProducts(sale)}</td>
                        <td className="px-3 py-3 text-gray-700">{getSaleQuantities(sale)}</td>
                        <td className="px-3 py-3 text-gray-700">{deliveryLabels[sale.deliveryType] || sale.deliveryType || '—'}</td>
                        <td className="px-3 py-3 text-gray-700">{paymentLabels[sale.paymentMethod] || sale.paymentMethod || '—'}</td>
                        <td className="px-3 py-3 text-gray-700">{formatDateTime(sale.saleOrderDate)}</td>
                        <td className="px-3 py-3 font-semibold text-gray-800">{formatCurrency(sale.total)}</td>
                        <td className="px-3 py-3"><button type="button" title="Ver detalles" onClick={() => setSelectedSale(sale)} className="rounded p-1 text-gray-500 hover:bg-green-50 hover:text-green-700"><Eye size={17} /></button></td>
                      </tr>
                    ))}
            </tbody>
          </table>
        </div>
      </section>

      {selectedSale && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={() => setSelectedSale(null)}>
          <section role="dialog" aria-modal="true" aria-label="Detalle de venta" onClick={(event) => event.stopPropagation()} className="w-full max-w-xl overflow-hidden rounded-xl bg-white shadow-2xl">
            <header className="flex items-center justify-between border-b border-[#d0e8d0] bg-[#f1f8f1] px-5 py-4">
              <div className="flex items-center gap-3 text-[#2e7d32]"><span className="text-2xl">🌿</span><strong className="text-sm">LOS QUEENS AGRO S.A.C.</strong></div>
              <div className="flex items-center gap-2">
                <button onClick={() => window.print()} className="flex items-center gap-1 rounded-md border border-[#c8e6c9] bg-[#e8f5e9] px-3 py-1.5 text-xs font-semibold text-[#2e7d32]"><Printer size={14} /> PDF</button>
                <button onClick={() => setSelectedSale(null)} aria-label="Cerrar detalle" className="p-1 text-gray-500"><X size={19} /></button>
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
                  {(!selectedSale.items || selectedSale.items.length === 0) && <tr><td colSpan="3" className="px-5 py-8 text-center text-gray-400">No hay productos en esta venta.</td></tr>}
                </tbody>
              </table>
            </div>
            <div className="flex justify-end gap-4 border-t-2 border-gray-200 bg-gray-50 px-5 py-4 text-sm font-bold text-gray-900"><span>TOTAL</span><span>{formatCurrency(selectedSale.total)}</span></div>
            <footer className="flex justify-between gap-4 border-t border-gray-100 bg-gray-50 px-5 py-3 text-xs text-gray-500">
              <span>Entrega: {deliveryLabels[selectedSale.deliveryType] || selectedSale.deliveryType || '—'}</span><span>Pago: {paymentLabels[selectedSale.paymentMethod] || selectedSale.paymentMethod || '—'}</span>
            </footer>
          </section>
        </div>
      )}
    </main>
  );
};
