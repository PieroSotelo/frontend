import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  BarChart3,
  CalendarClock,
  Boxes,
  Package,
  RefreshCw,
  Tags,
  TrendingUp,
} from 'lucide-react';
import { getApiErrorMessage } from '../../../shared/api/getApiErrorMessage';
import { useRequestGeneration } from '../../../shared/hooks/useRequestGeneration';
import {
  getExpiringProducts,
  getProductAnalytics,
  getProductSalesSummary,
} from '../services/productAnalyticsService';
import { formatCurrency, formatDateUTC, formatQuantity } from '../../../shared/utils/formatters';

/**
 * @typedef {import('../services/productAnalyticsService').ProductAnalytics} ProductAnalytics
 * @typedef {import('../services/productAnalyticsService').ProductSalesSummary} ProductSalesSummary
 * @typedef {import('../services/productAnalyticsService').ExpiringProduct} ExpiringProduct
 * @typedef {import('../services/productAnalyticsService').ProductExpirationSummary} ProductExpirationSummary
 * @typedef {import('../../../shared/types/api').Product} Product
 * @typedef {{date_from: string, date_to: string, status: string}} SalesFilterState
 */

const colors = ['#245b31', '#4d8c46', '#82b977', '#b6d77c', '#668d32', '#9cbd56', '#a8a29e'];

const expirationLabels = {
  vigente: 'Vigentes',
  vencido: 'Vencidos',
  sin_fecha: 'Sin fecha',
};
/** @type {Record<string, string>} */
const expirationLabelMap = expirationLabels;

const stateLabels = {
  A: 'Activos',
  I: 'Inactivos',
};
/** @type {Record<string, string>} */
const stateLabelMap = stateLabels;

/** @param {{label: string, value: string | number, detail: string, Icon: import('lucide-react').LucideIcon}} props */
const Metric = ({ label, value, detail, Icon }) => (
  <article className="flex min-h-24 items-center justify-between rounded-xl border border-gray-100 bg-white p-4 shadow-sm">
    <div>
      <p className="text-[10px] font-semibold uppercase tracking-wide text-gray-500">{label}</p>
      <p className="mt-1 text-2xl font-extrabold leading-none text-gray-900">{value}</p>
      <p className="mt-1 text-[10px] text-gray-600">{detail}</p>
    </div>
    <span className="grid h-10 w-10 place-items-center rounded-full bg-[#edf6e9] text-[#3f7d36]">
      <Icon size={20} aria-hidden="true" />
    </span>
  </article>
);

/** @param {{children: import('react').ReactNode}} props */
const EmptyState = ({ children }) => (
  <div className="flex min-h-24 items-center justify-center rounded-lg border border-dashed border-gray-200 px-4 text-center text-xs text-gray-400">
    {children}
  </div>
);

/**
 * @template T
 * @param {{
 *   title: string,
 *   subtitle: string,
 *   items: T[],
 *   labelFor: (item: T) => string,
 *   valueFor: (item: T) => number,
 *   formatter?: (value: number) => string,
 *   detailFor?: (item: T) => string
 * }} props
 */
const ProductColumnChart = ({
  title,
  subtitle,
  items,
  labelFor,
  valueFor,
  formatter = String,
  detailFor,
}) => {
  const max = Math.max(0, ...items.map(valueFor));
  const width = Math.max(480, items.length * 92);
  const height = 220;
  const plot = { left: 40, right: 12, top: 20, bottom: 52 };
  const plotWidth = width - plot.left - plot.right;
  const plotHeight = height - plot.top - plot.bottom;
  const slot = plotWidth / Math.max(1, items.length);
  const axisStep = Math.max(1, Math.ceil(max / 4));
  const axisMax = axisStep * 4;

  return (
    <article className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm">
      <div className="mb-3">
        <h3 className="text-sm font-bold text-gray-900">{title}</h3>
        <p className="mt-1 text-[10px] text-gray-500">{subtitle}</p>
      </div>
      {items.length ? (
        <div className="overflow-x-auto">
          <svg
            viewBox={`0 0 ${width} ${height}`}
            className="h-52 min-w-[480px] w-full"
            role="img"
            aria-label={title}
          >
            {[0, 1, 2, 3, 4].map((step) => {
              const y = plot.top + plotHeight * (1 - step / 4);
              return (
                <g key={step}>
                  <line x1={plot.left} x2={width - plot.right} y1={y} y2={y} stroke="#e5e7eb" />
                  <text x={plot.left - 8} y={y + 3} textAnchor="end" fill="#6b7280" fontSize="9">
                    {formatQuantity(step * axisStep)}
                  </text>
                </g>
              );
            })}
            {items.map((item, index) => {
              const value = valueFor(item);
              const x = plot.left + slot * (index + 0.5);
              const barHeight = (value / axisMax) * plotHeight;
              const y = plot.top + plotHeight - barHeight;
              const label = labelFor(item);
              const shortLabel = label.length > 14 ? `${label.slice(0, 13)}…` : label;
              return (
                <g key={`${label}-${index}`}>
                  <text x={x} y={Math.max(plot.top + 10, y - 6)} textAnchor="middle" fill="#334155" fontSize="10" fontWeight="700">
                    {formatter(value)}
                  </text>
                  <rect
                    x={x - Math.min(46, slot * 0.58) / 2}
                    y={y}
                    width={Math.min(46, slot * 0.58)}
                    height={Math.max(1, barHeight)}
                    rx="2"
                    fill={colors[index % colors.length]}
                  >
                    <title>{`${label}: ${formatter(value)}`}</title>
                  </rect>
                  <text x={x} y={height - 29} textAnchor="middle" fill="#374151" fontSize="9" fontWeight="600">
                    {shortLabel}
                  </text>
                  {detailFor && (
                    <text x={x} y={height - 14} textAnchor="middle" fill="#6b7280" fontSize="8">
                      {detailFor(item)}
                    </text>
                  )}
                </g>
              );
            })}
          </svg>
        </div>
      ) : <EmptyState>Sin datos para mostrar.</EmptyState>}
    </article>
  );
};

/** @param {{items: ProductExpirationSummary[], total: number}} props */
const ProductDonut = ({ items, total }) => {
  const segments = useMemo(
    () => items.reduce(
      (result, item, index) => {
        const start = result.accumulated;
        const end = start + (total ? (item.product_count / total) * 100 : 0);
        return {
          accumulated: end,
          segments: [...result.segments, { ...item, start, end, color: colors[index % colors.length] }],
        };
      },
      /** @type {{accumulated: number, segments: Array<ProductExpirationSummary & {start: number, end: number, color: string}>}} */ ({
        accumulated: 0,
        segments: [],
      }),
    ).segments,
    [items, total],
  );
  const gradient = segments.length
    ? `conic-gradient(${segments.map((item) => `${item.color} ${item.start}% ${item.end}%`).join(', ')})`
    : '#e5e7eb';

  return (
    <article className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm">
      <div className="mb-4">
        <h3 className="text-sm font-bold text-gray-900">Estado de vencimiento</h3>
        <p className="mt-1 text-[10px] text-gray-500">Productos vigentes, vencidos o sin fecha registrada</p>
      </div>
      {segments.length ? (
        <div className="flex flex-col items-center gap-5 sm:flex-row sm:justify-center">
          <div
            className="grid h-36 w-36 shrink-0 place-items-center rounded-full"
            role="img"
            aria-label={`Estado de vencimiento de ${total} productos`}
            style={{ background: gradient }}
          >
            <div className="grid h-20 w-20 place-content-center rounded-full bg-white text-center shadow-inner">
              <span className="text-xl font-extrabold text-gray-900">{total}</span>
              <span className="text-[9px] uppercase text-gray-500">productos</span>
            </div>
          </div>
          <ul className="grid gap-2 text-xs">
            {segments.map((item) => (
              <li key={item.status} className="flex items-center gap-2">
                <span className="h-3 w-3 rounded-sm" style={{ backgroundColor: item.color }} />
                <span className="font-medium text-gray-700">{expirationLabelMap[item.status] || item.status}</span>
                <span className="text-gray-500">
                  {item.product_count} · {total ? Math.round((item.product_count / total) * 100) : 0}%
                </span>
              </li>
            ))}
          </ul>
        </div>
      ) : <EmptyState>Sin datos de vencimiento.</EmptyState>}
    </article>
  );
};

/** @param {Product} product */
const getProductId = (product) => String(product?.id ?? product?._id ?? '');

/** @param {{products?: Product[], refreshKey?: number}} props */
export const ProductAnalyticsDashboard = ({ products = [], refreshKey = 0 }) => {
  const {
    nextRequestId: nextAnalyticsRequestId,
    isCurrentRequest: isCurrentAnalyticsRequest,
  } = useRequestGeneration();
  const {
    nextRequestId: nextExpiringRequestId,
    isCurrentRequest: isCurrentExpiringRequest,
  } = useRequestGeneration();
  const {
    nextRequestId: nextSalesRequestId,
    isCurrentRequest: isCurrentSalesRequest,
  } = useRequestGeneration();
  const [analytics, setAnalytics] = useState(/** @type {ProductAnalytics | null} */ (null));
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [expiringProducts, setExpiringProducts] = useState(/** @type {ExpiringProduct[]} */ ([]));
  const [expiringDays, setExpiringDays] = useState(30);
  const [expiringLoading, setExpiringLoading] = useState(true);
  const [expiringError, setExpiringError] = useState('');
  const [sales, setSales] = useState(/** @type {ProductSalesSummary[]} */ ([]));
  const [salesLoading, setSalesLoading] = useState(true);
  const [salesError, setSalesError] = useState('');
  const [salesFilters, setSalesFilters] = useState(/** @type {SalesFilterState} */ ({ date_from: '', date_to: '', status: '' }));
  const [salesRequestFilters, setSalesRequestFilters] = useState(/** @type {import('../services/productAnalyticsService').ProductSalesFilters} */ ({}));
  const [salesFilterError, setSalesFilterError] = useState('');

  const loadAnalytics = useCallback(async () => {
    const requestId = nextAnalyticsRequestId();
    setLoading(true);
    setError('');
    try {
      const result = await getProductAnalytics();
      if (!isCurrentAnalyticsRequest(requestId)) return;
      setAnalytics(result);
    } catch (loadError) {
      if (!isCurrentAnalyticsRequest(requestId)) return;
      console.error('Error al cargar los indicadores analíticos de productos:', loadError);
      setError(getApiErrorMessage(loadError, 'No se pudieron cargar los indicadores de productos.'));
    } finally {
      if (isCurrentAnalyticsRequest(requestId)) setLoading(false);
    }
  }, [isCurrentAnalyticsRequest, nextAnalyticsRequestId]);

  const loadExpiringProducts = useCallback(async () => {
    const requestId = nextExpiringRequestId();
    setExpiringLoading(true);
    setExpiringError('');
    try {
      const result = await getExpiringProducts(expiringDays);
      if (!isCurrentExpiringRequest(requestId)) return;
      setExpiringProducts(result);
    } catch (loadError) {
      if (!isCurrentExpiringRequest(requestId)) return;
      console.error('Error al cargar los productos próximos a vencer:', loadError);
      setExpiringError(getApiErrorMessage(loadError, 'No se pudieron cargar los productos próximos a vencer.'));
    } finally {
      if (isCurrentExpiringRequest(requestId)) setExpiringLoading(false);
    }
  }, [expiringDays, isCurrentExpiringRequest, nextExpiringRequestId]);

  const loadSales = useCallback(async () => {
    const requestId = nextSalesRequestId();
    setSalesLoading(true);
    setSalesError('');
    try {
      const result = await getProductSalesSummary(salesRequestFilters);
      if (!isCurrentSalesRequest(requestId)) return;
      setSales(result);
    } catch (loadError) {
      if (!isCurrentSalesRequest(requestId)) return;
      console.error('Error al cargar el resumen de ventas por producto:', loadError);
      setSalesError(getApiErrorMessage(loadError, 'No se pudo cargar el resumen de ventas.'));
    } finally {
      if (isCurrentSalesRequest(requestId)) setSalesLoading(false);
    }
  }, [isCurrentSalesRequest, nextSalesRequestId, salesRequestFilters]);

  useEffect(() => {
    void loadAnalytics();
  }, [loadAnalytics, refreshKey]);

  useEffect(() => {
    void loadExpiringProducts();
  }, [loadExpiringProducts, refreshKey]);

  useEffect(() => {
    void loadSales();
  }, [loadSales, refreshKey]);

  const productCount = useMemo(
    () => (analytics?.inventory || []).reduce((total, item) => total + item.product_count, 0),
    [analytics],
  );
  const totalQuantity = useMemo(
    () => (analytics?.inventory || []).reduce((total, item) => total + item.total_quantity, 0),
    [analytics],
  );
  const expiredCount = useMemo(
    () => analytics?.expiration.find((item) => item.status === 'vencido')?.product_count || 0,
    [analytics],
  );
  const expiringSales = [...sales].sort((a, b) => b.sales_total - a.sales_total).slice(0, 8);
  const productById = useMemo(
    () => new Map(products.map((product) => [getProductId(product), product])),
    [products],
  );
  /** @param {string} id */
  const productName = (id) => {
    const product = productById.get(id);
    return product?.name || `Producto ${id.slice(0, 8)}`;
  };
  const totalSales = sales.reduce((total, item) => total + item.sales_total, 0);

  /** @param {import('react').ChangeEvent<HTMLInputElement>} event */
  const handleSalesFilterChange = (event) => {
    const { name, value } = event.target;
    setSalesFilters((current) => ({ ...current, [name]: value }));
  };

  /** @param {import('react').FormEvent<HTMLFormElement>} event */
  const handleSalesSearch = (event) => {
    event.preventDefault();
    setSalesFilterError('');
    if (salesFilters.date_from && salesFilters.date_to && salesFilters.date_from > salesFilters.date_to) {
      setSalesFilterError('La fecha inicial debe ser anterior o igual a la fecha final.');
      return;
    }
    const filters = {};
    if (salesFilters.date_from) filters.date_from = `${salesFilters.date_from}T00:00:00`;
    if (salesFilters.date_to) {
      const exclusiveDate = new Date(`${salesFilters.date_to}T00:00:00Z`);
      exclusiveDate.setUTCDate(exclusiveDate.getUTCDate() + 1);
      filters.date_to = exclusiveDate.toISOString();
    }
    if (salesFilters.status.trim()) filters.status = salesFilters.status.trim().toUpperCase();
    setSalesRequestFilters(filters);
  };

  const inventoryItems = (analytics?.inventory || []).map((item) => ({
    ...item,
    label: stateLabelMap[item.state] || `Estado ${item.state}`,
  }));
  const priceRangeItems = (analytics?.priceRanges || []).map((item) => ({
    ...item,
    label: item.price_range === '500 a mas' ? 'S/ 500 a más' : `S/ ${item.price_range}`,
  }));
  const maxInventory = Math.max(1, ...inventoryItems.map((item) => item.total_quantity));
  const maxSales = Math.max(1, ...expiringSales.map((item) => item.sales_total));

  return (
    <section className="space-y-4 rounded-xl border border-gray-100 bg-[#f9faf9] p-5 shadow-sm md:p-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-base font-bold text-gray-900">Indicadores de productos</h2>
          <p className="mt-1 text-[11px] text-gray-500">Catálogo, inventario, precios, vencimientos y ventas</p>
        </div>
        <button
          type="button"
          onClick={() => {
            void loadAnalytics();
            void loadExpiringProducts();
            void loadSales();
          }}
          disabled={loading || expiringLoading || salesLoading}
          className="flex items-center gap-2 self-start rounded-lg border border-[#d8e6d3] bg-white px-3 py-2 text-xs font-semibold text-[#2e6a25] hover:bg-[#f1f8f1] disabled:cursor-wait disabled:opacity-60 sm:self-auto"
        >
          <RefreshCw size={14} className={loading || expiringLoading || salesLoading ? 'animate-spin' : ''} />
          Actualizar indicadores
        </button>
      </div>

      {error && (
        <div role="alert" className="flex flex-col gap-2 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900 sm:flex-row sm:items-center sm:justify-between">
          <span className="flex items-center gap-2"><AlertTriangle size={15} />{error}</span>
          <button type="button" onClick={() => void loadAnalytics()} className="font-bold underline">Reintentar</button>
        </div>
      )}

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Metric label="Productos" value={loading ? '…' : error ? '—' : productCount} detail={`${analytics?.categories.length || 0} categorías`} Icon={Package} />
        <Metric label="Unidades disponibles" value={loading ? '…' : error ? '—' : formatQuantity(totalQuantity)} detail="Suma de cantidades por estado" Icon={Boxes} />
        <Metric label="Próximos a vencer" value={expiringLoading ? '…' : expiringError ? '—' : expiringProducts.length} detail={`En los próximos ${expiringDays} días`} Icon={CalendarClock} />
        <Metric label="Vencidos" value={loading ? '…' : error ? '—' : expiredCount} detail="Según la fecha registrada" Icon={AlertTriangle} />
      </div>

      {!loading && !error && analytics && (
        <>
          <div className="grid gap-4 lg:grid-cols-2">
            <ProductColumnChart
              title="Productos por categoría"
              subtitle="Cantidad de productos y precio promedio por categoría"
              items={analytics.categories}
              labelFor={(item) => item.category_name}
              valueFor={(item) => item.product_count}
              detailFor={(item) => formatCurrency(item.average_unit_price)}
            />
            <ProductDonut
              items={analytics.expiration}
              total={analytics.expiration.reduce((total, item) => total + item.product_count, 0)}
            />
          </div>

          <div className="grid gap-4 xl:grid-cols-2">
            <article className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm">
              <div className="mb-4">
                <h3 className="text-sm font-bold text-gray-900">Inventario por estado</h3>
                <p className="mt-1 text-[10px] text-gray-500">Productos y unidades según el estado actual</p>
              </div>
              {inventoryItems.length ? (
                <div className="space-y-4">
                  {inventoryItems.map((item, index) => (
                    <div key={item.state} className="space-y-1.5">
                      <div className="flex items-center justify-between gap-3 text-xs">
                        <span className="font-semibold text-gray-700">{item.label}</span>
                        <span className="text-right text-gray-600">
                          {item.product_count} productos · {formatQuantity(item.total_quantity)} unidades
                        </span>
                      </div>
                      <div className="h-3 overflow-hidden rounded-full bg-gray-100">
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${(item.total_quantity / maxInventory) * 100}%`,
                            backgroundColor: colors[index % colors.length],
                          }}
                          role="img"
                          aria-label={`${item.label}: ${item.total_quantity} unidades`}
                        />
                      </div>
                      <p className="text-right text-[10px] text-gray-500">
                        Promedio: {formatQuantity(item.average_quantity)} por producto
                      </p>
                    </div>
                  ))}
                </div>
              ) : <EmptyState>Sin datos de inventario.</EmptyState>}
            </article>

            <article className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm">
              <div className="mb-4">
                <h3 className="text-sm font-bold text-gray-900">Distribución por rango de precio</h3>
                <p className="mt-1 text-[10px] text-gray-500">Productos agrupados por precio unitario</p>
              </div>
              {priceRangeItems.length ? (
                <div className="space-y-3">
                  {priceRangeItems.map((item, index) => {
                    const percentage = productCount ? Math.round((item.product_count / productCount) * 100) : 0;
                    return (
                      <div key={item.price_range} className="grid grid-cols-[minmax(90px,0.8fr)_minmax(70px,2fr)_auto] items-center gap-3 text-xs">
                        <span className="font-medium text-gray-700">{item.label}</span>
                        <div className="h-3 overflow-hidden rounded-full bg-gray-100">
                          <div className="h-full rounded-full" style={{ width: `${percentage}%`, backgroundColor: colors[index % colors.length] }} />
                        </div>
                        <span className="min-w-16 text-right font-semibold text-gray-800">{item.product_count} ({percentage}%)</span>
                      </div>
                    );
                  })}
                </div>
              ) : <EmptyState>Sin datos de precios.</EmptyState>}
            </article>
          </div>

          <div className="grid gap-4 xl:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
            <article className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm">
              <div className="mb-3 flex items-center gap-2">
                <Tags size={16} className="text-[#4d8c46]" />
                <div>
                  <h3 className="text-sm font-bold text-gray-900">Productos por proveedor</h3>
                  <p className="mt-1 text-[10px] text-gray-500">Principales proveedores por cantidad de productos y precio promedio</p>
                </div>
              </div>
              <div className="max-h-72 overflow-auto rounded-lg border border-gray-100">
                <table className="w-full min-w-[540px] text-left text-xs">
                  <thead className="sticky top-0 bg-[#f1f8f1] text-[10px] uppercase text-gray-600">
                    <tr>
                      <th className="px-3 py-2.5">Proveedor</th>
                      <th className="px-3 py-2.5 text-right">Productos</th>
                      <th className="px-3 py-2.5 text-right">Precio promedio</th>
                      <th className="px-3 py-2.5">Catálogo</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {analytics.suppliers.map((item) => (
                      <tr key={`${item.supplier_ruc}-${item.supplier_commercial_name}`}>
                        <td className="px-3 py-2.5">
                          <p className="font-semibold text-gray-800">{item.supplier_commercial_name}</p>
                          <p className="text-[10px] text-gray-500">{item.supplier_ruc}</p>
                        </td>
                        <td className="px-3 py-2.5 text-right font-semibold">{item.product_count}</td>
                        <td className="px-3 py-2.5 text-right">{formatCurrency(item.average_unit_price)}</td>
                        <td className="max-w-56 truncate px-3 py-2.5 text-gray-500" title={item.products.join(', ')}>
                          {item.products.join(', ') || '—'}
                        </td>
                      </tr>
                    ))}
                    {!analytics.suppliers.length && (
                      <tr><td colSpan={4} className="px-3 py-7 text-center text-gray-400">Sin datos de proveedores.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </article>

            <article className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm">
              <div className="mb-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h3 className="text-sm font-bold text-gray-900">Próximos a vencer</h3>
                  <p className="mt-1 text-[10px] text-gray-500">Productos dentro del período seleccionado</p>
                </div>
                <label className="flex items-center gap-2 text-[10px] text-gray-600">
                  Días
                  <select
                    value={expiringDays}
                    onChange={(event) => setExpiringDays(Number(event.target.value))}
                    className="rounded-md border border-gray-200 bg-white px-2 py-1.5 text-xs"
                    aria-label="Días para consultar próximos vencimientos"
                  >
                    <option value={30}>30 días</option>
                    <option value={60}>60 días</option>
                    <option value={90}>90 días</option>
                    <option value={180}>180 días</option>
                  </select>
                </label>
              </div>
              {expiringError ? (
                <div role="alert" className="flex items-center justify-between gap-2 rounded-lg bg-amber-50 p-3 text-xs text-amber-900">
                  <span>{expiringError}</span>
                  <button type="button" onClick={() => void loadExpiringProducts()} className="font-bold underline">Reintentar</button>
                </div>
              ) : expiringLoading ? (
                <p className="py-8 text-center text-xs text-gray-500">Cargando vencimientos…</p>
              ) : expiringProducts.length ? (
                <div className="max-h-72 overflow-auto rounded-lg border border-gray-100">
                  <table className="w-full min-w-[440px] text-left text-xs">
                    <thead className="sticky top-0 bg-[#f1f8f1] text-[10px] uppercase text-gray-600">
                      <tr><th className="px-3 py-2.5">Producto</th><th className="px-3 py-2.5">Vence</th><th className="px-3 py-2.5 text-right">Cantidad</th></tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {expiringProducts.slice(0, 8).map((item) => (
                        <tr key={item.id}>
                          <td className="px-3 py-2.5">
                            <p className="font-semibold text-gray-800">{item.name}</p>
                            <p className="text-[10px] text-gray-500">{item.category_name}</p>
                          </td>
                          <td className="px-3 py-2.5 whitespace-nowrap text-gray-600">
                            {formatDateUTC(item.expiration_date)}
                          </td>
                          <td className="px-3 py-2.5 text-right font-semibold">{formatQuantity(item.quantity)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {expiringProducts.length > 8 && (
                    <p className="px-3 py-2 text-center text-[10px] text-gray-500">
                      Mostrando 8 de {expiringProducts.length} productos próximos a vencer.
                    </p>
                  )}
                </div>
              ) : (
                <EmptyState>No hay productos que venzan en los próximos {expiringDays} días.</EmptyState>
              )}
            </article>
          </div>
        </>
      )}

      <article className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm">
        <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <TrendingUp size={17} className="text-[#4d8c46]" />
              <h3 className="text-sm font-bold text-gray-900">Ventas por producto</h3>
            </div>
            <p className="mt-1 text-[10px] text-gray-500">
              Resumen de ventas desde SQL Server{!salesLoading && !salesError ? ` · ${formatCurrency(totalSales)} en el período` : ''}
            </p>
          </div>
          <form onSubmit={handleSalesSearch} className="grid gap-2 sm:grid-cols-2 lg:flex lg:items-end">
            <label className="grid gap-1 text-[10px] text-gray-600">
              Desde
              <input
                type="date"
                name="date_from"
                value={salesFilters.date_from}
                onChange={handleSalesFilterChange}
                className="rounded-md border border-gray-200 px-2 py-1.5 text-xs"
              />
            </label>
            <label className="grid gap-1 text-[10px] text-gray-600">
              Hasta
              <input
                type="date"
                name="date_to"
                value={salesFilters.date_to}
                onChange={handleSalesFilterChange}
                className="rounded-md border border-gray-200 px-2 py-1.5 text-xs"
              />
            </label>
            <label className="grid gap-1 text-[10px] text-gray-600">
              Estado
              <input
                type="text"
                name="status"
                value={salesFilters.status}
                onChange={handleSalesFilterChange}
                maxLength={1}
                placeholder="Todos"
                aria-label="Filtrar las ventas por estado"
                className="w-20 rounded-md border border-gray-200 px-2 py-1.5 text-xs uppercase"
              />
            </label>
            <button type="submit" disabled={salesLoading} className="rounded-md bg-[#609b2e] px-3 py-2 text-xs font-semibold text-white hover:bg-[#4d7c24] disabled:opacity-60">
              {salesLoading ? 'Cargando…' : 'Filtrar ventas'}
            </button>
          </form>
        </div>
        {salesFilterError && <p role="alert" className="mb-3 text-xs text-red-700">{salesFilterError}</p>}
        {salesError ? (
          <div role="alert" className="flex flex-col gap-2 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900 sm:flex-row sm:items-center sm:justify-between">
            <span className="flex items-center gap-2"><AlertTriangle size={15} />{salesError}</span>
            <button type="button" onClick={() => void loadSales()} className="font-bold underline">Reintentar</button>
          </div>
        ) : salesLoading ? (
          <p className="py-10 text-center text-xs text-gray-500">Cargando resumen de ventas…</p>
        ) : expiringSales.length ? (
          <div className="space-y-3">
            {expiringSales.map((item, index) => (
              <div key={item.product_id} className="grid grid-cols-[minmax(110px,0.8fr)_minmax(80px,2fr)_auto] items-center gap-3 text-xs">
                <span className="truncate font-medium text-gray-700" title={productName(item.product_id)}>
                  {productName(item.product_id)}
                </span>
                <div className="h-3 overflow-hidden rounded-full bg-gray-100">
                  <div
                    className="h-full rounded-full"
                    style={{ width: `${(item.sales_total / maxSales) * 100}%`, backgroundColor: colors[index % colors.length] }}
                    role="img"
                    aria-label={`${productName(item.product_id)}: ${formatCurrency(item.sales_total)}`}
                  />
                </div>
                <span className="text-right font-semibold text-gray-800">{formatCurrency(item.sales_total)}</span>
              </div>
            ))}
            <div className="flex flex-wrap gap-x-5 gap-y-1 border-t border-gray-100 pt-3 text-[10px] text-gray-500">
              <span><BarChart3 size={12} className="mr-1 inline" />{sales.length} productos vendidos</span>
              <span>{formatQuantity(sales.reduce((sum, item) => sum + item.units_sold, 0))} unidades</span>
              <span>{sales.reduce((sum, item) => sum + item.order_count, 0)} órdenes de producto</span>
            </div>
          </div>
        ) : (
          <EmptyState>No hay ventas para los filtros seleccionados.</EmptyState>
        )}
      </article>
    </section>
  );
};
