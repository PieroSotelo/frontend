import React, { useMemo } from 'react';
import {
  ArrowDownToLine,
  ArrowUpFromLine,
  Boxes,
  Handshake,
  Package,
  RefreshCw,
  ShoppingCart,
  Users,
  Warehouse,
} from 'lucide-react';
import { formatCurrency, formatDateTime, formatQuantity } from '../shared/utils/formatters';
import { useDashboardData } from './hooks/useDashboardData';
import { summarizeDashboard } from './dashboardMetrics';

const moduleLabels = {
  products: 'Productos',
  people: 'Personas',
  suppliers: 'Proveedores',
  warehouses: 'Almacenes',
  sales: 'Ventas',
  movements: 'Movimientos',
};

const DashboardMetric = ({ title, value, detail, Icon, tone = 'green' }) => {
  const toneClasses = tone === 'amber'
    ? 'bg-amber-50 text-amber-800'
    : 'bg-[#edf6e9] text-[#3f7d36]';

  return (
    <article className="flex min-h-28 items-center justify-between gap-3 rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
      <div className="min-w-0">
        <p className="text-[10px] font-bold uppercase tracking-wide text-gray-500">{title}</p>
        <p className="mt-2 text-2xl font-extrabold leading-none text-gray-900">{value}</p>
        <p className="mt-2 text-[10px] text-gray-600">{detail}</p>
      </div>
      <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl ${toneClasses}`}>
        <Icon size={21} aria-hidden="true" />
      </span>
    </article>
  );
};

const ActivityBar = ({ label, count, total, color, Icon }) => {
  const percentage = total ? (count / total) * 100 : 0;

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-3 text-xs">
        <span className="flex items-center gap-2 font-semibold text-gray-700">
          <Icon size={15} className={color} aria-hidden="true" />
          {label}
        </span>
        <span className="font-bold text-gray-800">{count}</span>
      </div>
      <div
        className="h-2.5 overflow-hidden rounded-full bg-gray-100"
        role="img"
        aria-label={`${label}: ${count} de ${total} movimientos`}
      >
        <div
          className="h-full rounded-full bg-[#609b2e] transition-all"
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
};

export const HomePage = () => {
  const { dashboardData, loading, refresh } = useDashboardData();
  const metrics = summarizeDashboard(dashboardData);
  const errors = Object.entries(dashboardData)
    .filter(([, resource]) => resource.error)
    .map(([key, resource]) => ({ label: moduleLabels[key], error: resource.error }));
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

  const metricValue = (resource, value) =>
    dashboardData[resource].loading && dashboardData[resource].data === null && !dashboardData[resource].error
      ? '…'
      : dashboardData[resource].error
        ? '—'
        : value;
  const metricDetail = (resource, detail) =>
    dashboardData[resource].error
      ? 'No disponible'
      : dashboardData[resource].loading && dashboardData[resource].data === null
        ? 'Cargando datos…'
        : detail;

  const stockCount = dashboardData.products.error
    ? '—'
    : formatQuantity(metrics.stockUnits);
  const movementTotal = metrics.entryCount + metrics.exitCount;
  const unclassifiedMovements = Math.max(0, metrics.movementCount - movementTotal);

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
          title="Ventas registradas"
          value={metricValue('sales', metrics.saleCount)}
          detail={metricDetail('sales', `${formatCurrency(metrics.salesTotal)} acumulados`)}
          Icon={ShoppingCart}
        />
        <DashboardMetric
          title="Unidades en inventario"
          value={metricValue('products', stockCount)}
          detail={metricDetail('products', `${metrics.inventoryProducts} productos en inventario`)}
          Icon={Boxes}
        />
      </section>

      <section aria-label="Resumen de operaciones" className="grid gap-4 xl:grid-cols-2">
        <article className="space-y-5 rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
          <div>
            <h2 className="text-sm font-bold text-gray-900">Movimiento de inventario</h2>
            <p className="mt-1 text-[11px] text-gray-500">
              Entradas y salidas registradas en el kardex
            </p>
          </div>
          {dashboardData.movements.error ? (
            <p className="rounded-lg bg-gray-50 p-4 text-xs text-gray-500">
              No se pudo obtener el resumen de movimientos.
            </p>
          ) : dashboardData.movements.loading && metrics.movementCount === 0 ? (
            <p className="rounded-lg bg-gray-50 p-4 text-xs text-gray-500">Cargando movimientos…</p>
          ) : metrics.movementCount === 0 ? (
            <p className="rounded-lg bg-gray-50 p-4 text-xs text-gray-500">
              Aún no hay movimientos de inventario registrados.
            </p>
          ) : (
            <div className="space-y-4">
              <ActivityBar label="Entradas" count={metrics.entryCount} total={movementTotal} color="text-green-700" Icon={ArrowDownToLine} />
              <ActivityBar label="Salidas" count={metrics.exitCount} total={movementTotal} color="text-rose-700" Icon={ArrowUpFromLine} />
              <p className="text-right text-[10px] text-gray-500">
                {metrics.movementCount} movimientos totales
                {unclassifiedMovements > 0 ? ` · ${unclassifiedMovements} con tipo no reconocido` : ''}
              </p>
            </div>
          )}
        </article>

        <article className="space-y-4 rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
          <div>
            <h2 className="text-sm font-bold text-gray-900">Ventas recientes</h2>
            <p className="mt-1 text-[11px] text-gray-500">Últimos pedidos recibidos del sistema</p>
          </div>
          {dashboardData.sales.error ? (
            <p className="rounded-lg bg-gray-50 p-4 text-xs text-gray-500">
              No se pudieron cargar las ventas recientes.
            </p>
          ) : dashboardData.sales.loading && recentSales.length === 0 ? (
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
        {dashboardData.products.error || dashboardData.sales.error || dashboardData.movements.error
          ? ' Algunos totales pueden estar incompletos mientras haya servicios sin respuesta.'
          : ` ${metrics.movementCount} movimientos y ${metrics.saleCount} ventas considerados.`}
      </footer>
    </main>
  );
};
