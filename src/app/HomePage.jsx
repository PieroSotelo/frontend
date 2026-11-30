import React, { useMemo } from 'react';
import {
  Boxes,
  Handshake,
  Package,
  RefreshCw,
  ShoppingCart,
  Users,
  Warehouse,
} from 'lucide-react';
import { formatCurrency, formatDateTime, formatQuantity } from '../shared/utils/formatters';
import {
  getDashboardResourceError,
  isDashboardResourceLoading,
  useDashboardData,
} from './hooks/useDashboardData';
import { summarizeDashboard } from './dashboardMetrics';
import { getDashboardChartData } from './dashboardChartData';
import { DashboardCharts } from './DashboardCharts';

/** @typedef {import('./hooks/useDashboardData').DashboardData} DashboardData */

/** @type {Record<keyof DashboardData, string>} */
const moduleLabels = {
  products: 'Productos',
  productCatalog: 'Catálogo de productos',
  productSales: 'Ventas por producto',
  people: 'Personas',
  suppliers: 'Proveedores',
  warehouses: 'Almacenes',
  sales: 'Ventas',
  salesAnalytics: 'Indicadores de ventas',
  stockAnalytics: 'Indicadores de stock',
  movementAnalytics: 'Indicadores de movimientos',
};

/**
 * @param {{
 *   title: string,
 *   value: string | number,
 *   detail: string,
 *   Icon: import('lucide-react').LucideIcon,
 *   tone?: string,
 *   chartValues?: number[] | null,
 *   chartType?: 'bars' | 'line'
 * }} props
 */
const DashboardMetric = ({
  title,
  value,
  detail,
  Icon,
  tone = 'green',
  chartValues = null,
  chartType = 'bars',
}) => {
  const toneClasses = tone === 'amber'
    ? 'bg-amber-50 text-amber-800'
    : 'bg-[#edf6e9] text-[#3f7d36]';
  const chartMax = chartValues ? Math.max(1, ...chartValues) : 1;
  const hasChart = chartValues?.some((item) => item > 0) ?? false;
  const sparklinePoints = chartValues?.slice(-12).map((item, index, values) => {
    const x = values.length === 1 ? 50 : 2 + (index / (values.length - 1)) * 96;
    const y = 38 - (item / chartMax) * 34;
    return `${x},${y}`;
  }).join(' ') ?? '';

  return (
    <article className="flex min-h-28 items-center justify-between gap-3 rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
      <div className="min-w-0">
        <p className="text-[10px] font-bold uppercase tracking-wide text-gray-500">{title}</p>
        <p className="mt-2 text-2xl font-extrabold leading-none text-gray-900">{value}</p>
        <p className="mt-2 text-[10px] text-gray-600">{detail}</p>
      </div>
      {hasChart ? (
        chartType === 'line' ? (
          <svg viewBox="0 0 100 42" className="h-12 w-20 shrink-0 overflow-visible" aria-hidden="true">
            <polyline
              points={sparklinePoints}
              fill="none"
              stroke="#4d8c46"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {sparklinePoints.split(' ').map((point, index) => {
              const [cx, cy] = point.split(',')
              return <circle key={index} cx={cx} cy={cy} r="2" fill="#245b31" />
            })}
          </svg>
        ) : (
          <div className="flex h-12 w-20 shrink-0 items-end justify-end gap-1" aria-hidden="true">
            {(chartValues ?? []).slice(-8).map((item, index) => (
              <span
                key={index}
                className="w-1.5 rounded-full bg-[#609b2e]"
                style={{ height: `${Math.max(18, (item / chartMax) * 100)}%`, opacity: 0.45 + index * 0.07 }}
              />
            ))}
          </div>
        )
      ) : (
        <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl ${toneClasses}`}>
          <Icon size={21} aria-hidden="true" />
        </span>
      )}
    </article>
  );
};

/** @returns {import('react').ReactElement} */
export const HomePage = () => {
  const { dashboardData, loading, refresh } = useDashboardData();
  const metrics = summarizeDashboard(dashboardData);
  const chartData = getDashboardChartData(dashboardData);
  /** @type {Array<keyof DashboardData>} */
  const resourceKeys = [
    'products',
    'productCatalog',
    'productSales',
    'people',
    'suppliers',
    'warehouses',
    'sales',
    'salesAnalytics',
    'stockAnalytics',
    'movementAnalytics',
  ]
  const errors = resourceKeys.flatMap((key) => {
    const error = getDashboardResourceError(dashboardData[key]);
    return error ? [{ label: moduleLabels[key], error }] : [];
  });
  const recentSales = useMemo(
    () => [...(dashboardData.sales.data ?? [])]
      .sort((left, right) => {
        const leftDate = left.saleOrderDate ? new Date(left.saleOrderDate).getTime() : 0;
        const rightDate = right.saleOrderDate ? new Date(right.saleOrderDate).getTime() : 0;
        return (Number.isFinite(rightDate) ? rightDate : 0) - (Number.isFinite(leftDate) ? leftDate : 0);
      })
      .slice(0, 5),
    [dashboardData.sales.data],
  );

  /** @param {keyof DashboardData} resource @param {string | number} value */
  const metricValue = (resource, value) => {
    const item = dashboardData[resource];
    if (item.status === 'error') return '—';
    if (item.status === 'loading' && item.data === null) return '…';
    return value;
  };
  /** @param {keyof DashboardData} resource @param {string} detail */
  const metricDetail = (resource, detail) => {
    const item = dashboardData[resource];
    if (item.status === 'error') return 'No disponible';
    if (item.status === 'loading' && item.data === null) return 'Cargando datos…';
    return detail;
  };

  const stockCount = dashboardData.stockAnalytics.status === 'error'
    ? '—'
    : formatQuantity(metrics.stockUnits);

  return (
    <main className="space-y-6 p-6 md:p-8">
      <header className="flex flex-col gap-4 rounded-xl border border-gray-100 bg-white p-6 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span className="mb-2 inline-flex rounded-full bg-[#e8f5e9] px-3 py-1 text-[10px] font-bold uppercase tracking-wide text-[#2e7d32]">
            Vista consolidada
          </span>
          <h1 className="text-xl font-bold text-gray-900">Dashboard General</h1>
          <p className="mt-1 text-xs font-medium text-gray-500">
            Indicadores principales de productos, personas, proveedores, almacenes y operaciones
          </p>
        </div>
        <button
          type="button"
          onClick={() => void refresh()}
          disabled={loading}
          className="flex items-center justify-center gap-2 self-start rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-xs font-semibold text-gray-700 shadow-sm outline-none transition hover:bg-gray-50 focus-visible:ring-2 focus-visible:ring-[#609b2e]/30 disabled:cursor-wait disabled:opacity-60 sm:self-auto"
        >
          <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
          Actualizar indicadores
        </button>
      </header>

      {errors.length > 0 && (
        <div role="alert" className="space-y-2 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900">
          <p className="font-bold">Algunos indicadores no pudieron cargarse.</p>
          <ul className="list-inside list-disc space-y-1">
            {errors.map(({ label, error }) => <li key={label}>{label}: {error}</li>)}
          </ul>
          <button type="button" onClick={() => void refresh()} className="font-bold underline">
            Reintentar carga
          </button>
        </div>
      )}

      <section aria-label="Indicadores por módulo" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <DashboardMetric
          title="Productos"
          value={metricValue('products', metrics.productCount)}
          detail={metricDetail('products', `${metrics.activeProductCount} activos`)}
          Icon={Package}
        />
        <DashboardMetric
          title="Personas"
          value={metricValue('people', metrics.peopleCount)}
          detail={metricDetail('people', `${metrics.adminCount} administradores`)}
          Icon={Users}
        />
        <DashboardMetric
          title="Proveedores"
          value={metricValue('suppliers', metrics.supplierCount)}
          detail={metricDetail('suppliers', `${metrics.completeSupplierCount} perfiles completos`)}
          Icon={Handshake}
        />
        <DashboardMetric
          title="Almacenes"
          value={metricValue('warehouses', metrics.warehouseCount)}
          detail={metricDetail('warehouses', `${metrics.activeWarehouseCount} activos`)}
          Icon={Warehouse}
        />
        <DashboardMetric
          title="Ventas · últimos 12 meses"
          value={metricValue('salesAnalytics', formatQuantity(metrics.saleCount))}
          detail={metricDetail('salesAnalytics', `${formatCurrency(metrics.salesTotal)} acumulados`)}
          Icon={ShoppingCart}
          chartValues={chartData.monthlySales.map((month) => month.value)}
          chartType="line"
        />
        <DashboardMetric
          title="Stock disponible"
          value={metricValue('stockAnalytics', stockCount)}
          detail={metricDetail('stockAnalytics', `${metrics.inventoryProducts} registros producto-almacén`)}
          Icon={Boxes}
          chartValues={chartData.stockByWarehouse.map((warehouse) => warehouse.value)}
        />
        <DashboardMetric
          title="Movimientos de stock"
          value={metricValue('movementAnalytics', formatQuantity(metrics.movementCount))}
          detail={metricDetail('movementAnalytics', `${formatQuantity(metrics.movementQuantity)} unidades movidas`)}
          Icon={Package}
        />
      </section>

      <DashboardCharts dashboardData={dashboardData} />

      <section aria-label="Resumen de operaciones">
        <article className="space-y-4 rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
          <div>
            <h2 className="text-sm font-bold text-gray-900">Ventas recientes</h2>
            <p className="mt-1 text-[11px] text-gray-500">Últimos pedidos recibidos del sistema</p>
          </div>
          {dashboardData.sales.status === 'error' ? (
            <p className="rounded-lg bg-gray-50 p-4 text-xs text-gray-500">
              No se pudieron cargar las ventas recientes.
            </p>
          ) : isDashboardResourceLoading(dashboardData.sales) && recentSales.length === 0 ? (
            <p className="rounded-lg bg-gray-50 p-4 text-xs text-gray-500">Cargando ventas…</p>
          ) : recentSales.length === 0 ? (
            <p className="rounded-lg bg-gray-50 p-4 text-xs text-gray-500">
              Aún no hay ventas registradas.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[380px] text-left text-xs">
                <thead>
                  <tr className="border-b border-gray-100 text-[10px] font-semibold uppercase tracking-wide text-gray-400">
                    <th className="py-2 pr-3">Pedido</th>
                    <th className="py-2 pr-3">Fecha</th>
                    <th className="py-2 text-right">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {recentSales.map((sale, index) => (
                    <tr key={sale.id ?? `${sale.saleOrderDate}-${index}`}>
                      <td className="py-3 pr-3 font-semibold text-gray-700">#{sale.id ?? '—'}</td>
                      <td className="py-3 pr-3 text-gray-500">{formatDateTime(sale.saleOrderDate)}</td>
                      <td className="py-3 text-right font-semibold text-gray-800">{formatCurrency(sale.total)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </article>
      </section>

      <footer className="text-right text-[10px] text-gray-500">
        Los indicadores muestran los registros disponibles en los servicios conectados.
        {dashboardData.products.status === 'error'
          || dashboardData.salesAnalytics.status === 'error'
          || dashboardData.stockAnalytics.status === 'error'
          || dashboardData.movementAnalytics.status === 'error'
          ? ' Algunos indicadores pueden estar incompletos mientras haya servicios sin respuesta.'
          : ` ${metrics.movementCount} movimientos y ${metrics.saleCount} ventas de los últimos 12 meses considerados.`}
      </footer>
    </main>
  );
};
