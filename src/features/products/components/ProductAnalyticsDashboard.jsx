import React, { useMemo } from 'react';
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
import { formatCurrency, formatDateUTC, formatQuantity } from '../../../shared/utils/formatters';
import { useProductAnalytics } from '../hooks/useProductAnalytics';
import {
  ANALYTICS_CHART_COLORS,
  buildProductNameResolver,
  summarizeProductAnalytics,
} from '../utils/productAnalyticsMetrics';
import {
  ProductAnalyticsEmptyState,
  ProductAnalyticsMetric,
  ProductColumnChart,
  ProductDonut,
} from './ProductAnalyticsCharts';

/** @typedef {import('../../../shared/types/api').Product} Product */

/** @param {{products?: Product[], refreshKey?: number}} props */
export const ProductAnalyticsDashboard = ({ products = [], refreshKey = 0 }) => {
  const {
    analytics,
    loading,
    error,
    expiringProducts,
    expiringDays,
    setExpiringDays,
    expiringLoading,
    expiringError,
    sales,
    salesLoading,
    salesError,
    salesFilters,
    salesFilterError,
    loadAnalytics,
    loadExpiringProducts,
    loadSales,
    refreshAll,
    handleSalesFilterChange,
    handleSalesSearch,
  } = useProductAnalytics(refreshKey);

  const resolveProductName = useMemo(() => buildProductNameResolver(products), [products]);
  const summary = useMemo(() => summarizeProductAnalytics(analytics, sales), [analytics, sales]);
  const isAnyLoading = loading || expiringLoading || salesLoading;

  return (
    <section className="space-y-4 rounded-xl border border-gray-100 bg-[#f9faf9] p-5 shadow-sm md:p-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-base font-bold text-gray-900">Indicadores de productos</h2>
          <p className="mt-1 text-[11px] text-gray-500">Catálogo, inventario, precios, vencimientos y ventas</p>
        </div>
        <button
          type="button"
          onClick={refreshAll}
          disabled={isAnyLoading}
          className="flex items-center gap-2 self-start rounded-lg border border-[#d8e6d3] bg-white px-3 py-2 text-xs font-semibold text-[#2e6a25] hover:bg-[#f1f8f1] disabled:cursor-wait disabled:opacity-60 sm:self-auto"
        >
          <RefreshCw size={14} className={isAnyLoading ? 'animate-spin' : ''} />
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
        <ProductAnalyticsMetric label="Productos" value={loading ? '…' : error ? '—' : summary.productCount} detail={`${analytics?.categories.length || 0} categorías`} Icon={Package} />
        <ProductAnalyticsMetric label="Unidades disponibles" value={loading ? '…' : error ? '—' : formatQuantity(summary.totalQuantity)} detail="Suma de cantidades por estado" Icon={Boxes} />
        <ProductAnalyticsMetric label="Próximos a vencer" value={expiringLoading ? '…' : expiringError ? '—' : expiringProducts.length} detail={`En los próximos ${expiringDays} días`} Icon={CalendarClock} />
        <ProductAnalyticsMetric label="Vencidos" value={loading ? '…' : error ? '—' : summary.expiredCount} detail="Según la fecha registrada" Icon={AlertTriangle} />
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
            <ProductDonut items={analytics.expiration} total={summary.expirationTotal} />
          </div>

          <div className="grid gap-4 xl:grid-cols-2">
            <article className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm">
              <div className="mb-4">
                <h3 className="text-sm font-bold text-gray-900">Inventario por estado</h3>
                <p className="mt-1 text-[10px] text-gray-500">Productos y unidades según el estado actual</p>
              </div>
              {summary.inventoryItems.length ? (
                <div className="space-y-4">
                  {summary.inventoryItems.map((item, index) => (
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
                            width: `${(item.total_quantity / summary.maxInventory) * 100}%`,
                            backgroundColor: ANALYTICS_CHART_COLORS[index % ANALYTICS_CHART_COLORS.length],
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
              ) : <ProductAnalyticsEmptyState>Sin datos de inventario.</ProductAnalyticsEmptyState>}
            </article>

            <article className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm">
              <div className="mb-4">
                <h3 className="text-sm font-bold text-gray-900">Distribución por rango de precio</h3>
                <p className="mt-1 text-[10px] text-gray-500">Productos agrupados por precio unitario</p>
              </div>
              {summary.priceRangeItems.length ? (
                <div className="space-y-3">
                  {summary.priceRangeItems.map((item, index) => {
                    const percentage = summary.productCount ? Math.round((item.product_count / summary.productCount) * 100) : 0;
                    return (
                      <div key={item.price_range} className="grid grid-cols-[minmax(90px,0.8fr)_minmax(70px,2fr)_auto] items-center gap-3 text-xs">
                        <span className="font-medium text-gray-700">{item.label}</span>
                        <div className="h-3 overflow-hidden rounded-full bg-gray-100">
                          <div className="h-full rounded-full" style={{ width: `${percentage}%`, backgroundColor: ANALYTICS_CHART_COLORS[index % ANALYTICS_CHART_COLORS.length] }} />
                        </div>
                        <span className="min-w-16 text-right font-semibold text-gray-800">{item.product_count} ({percentage}%)</span>
                      </div>
                    );
                  })}
                </div>
              ) : <ProductAnalyticsEmptyState>Sin datos de precios.</ProductAnalyticsEmptyState>}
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
                <ProductAnalyticsEmptyState>No hay productos que venzan en los próximos {expiringDays} días.</ProductAnalyticsEmptyState>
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
              Resumen de ventas desde SQL Server{!salesLoading && !salesError ? ` · ${formatCurrency(summary.totalSales)} en el período` : ''}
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
        ) : summary.topSales.length ? (
          <div className="space-y-3">
            {summary.topSales.map((item, index) => (
              <div key={item.product_id} className="grid grid-cols-[minmax(110px,0.8fr)_minmax(80px,2fr)_auto] items-center gap-3 text-xs">
                <span className="truncate font-medium text-gray-700" title={resolveProductName(item.product_id)}>
                  {resolveProductName(item.product_id)}
                </span>
                <div className="h-3 overflow-hidden rounded-full bg-gray-100">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${(item.sales_total / summary.maxSales) * 100}%`,
                      backgroundColor: ANALYTICS_CHART_COLORS[index % ANALYTICS_CHART_COLORS.length],
                    }}
                    role="img"
                    aria-label={`${resolveProductName(item.product_id)}: ${formatCurrency(item.sales_total)}`}
                  />
                </div>
                <span className="text-right font-semibold text-gray-800">{formatCurrency(item.sales_total)}</span>
              </div>
            ))}
            <div className="flex flex-wrap gap-x-5 gap-y-1 border-t border-gray-100 pt-3 text-[10px] text-gray-500">
              <span><BarChart3 size={12} className="mr-1 inline" />{sales.length} productos vendidos</span>
              <span>{formatQuantity(summary.totalUnitsSold)} unidades</span>
              <span>{summary.totalOrderCount} órdenes de producto</span>
            </div>
          </div>
        ) : (
          <ProductAnalyticsEmptyState>No hay ventas para los filtros seleccionados.</ProductAnalyticsEmptyState>
        )}
      </article>
    </section>
  );
};
