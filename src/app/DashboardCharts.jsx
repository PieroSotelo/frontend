import React from 'react'
import { formatCurrency, formatQuantity } from '../shared/utils/formatters'
import { getDashboardChartData } from './dashboardChartData'

const chartColors = ['#245b31', '#4d8c46', '#82b977', '#b6d77c', '#668d32', '#9cbd56', '#a8a29e']

const DashboardBarChart = ({ title, description, items, loading, error, currency = false }) => {
  const formatValue = currency ? formatCurrency : formatQuantity
  const maxValue = Math.max(0, ...items.map((item) => item.value))
  const width = Math.max(480, items.length * 92)
  const height = 220
  const plot = { left: currency ? 78 : 40, right: 12, top: 20, bottom: 48 }
  const plotWidth = width - plot.left - plot.right
  const plotHeight = height - plot.top - plot.bottom
  const slot = plotWidth / Math.max(1, items.length)
  const axisStep = Math.max(1, Math.ceil(maxValue / 4))

  return (
    <article className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
      <div className="mb-3">
        <h2 className="text-sm font-bold text-gray-900">{title}</h2>
        <p className="mt-1 text-[11px] text-gray-500">{description}</p>
      </div>
      {error ? (
        <p className="rounded-lg bg-gray-50 p-4 text-xs text-gray-500">
          No se pudo cargar la información para este gráfico.
        </p>
      ) : loading && items.length === 0 ? (
        <p className="rounded-lg bg-gray-50 p-4 text-xs text-gray-500">Cargando gráfico…</p>
      ) : items.length === 0 ? (
        <p className="rounded-lg bg-gray-50 p-4 text-xs text-gray-500">No hay datos para mostrar.</p>
      ) : (
        <div className="overflow-x-auto">
          <svg
            viewBox={`0 0 ${width} ${height}`}
            className="h-52 min-w-[480px] w-full"
            role="img"
            aria-label={`${title}: ${items.map(({ label, value }) => `${label}, ${formatQuantity(value)}`).join('; ')}`}
          >
            {[0, 1, 2, 3, 4].map((step) => {
              const y = plot.top + plotHeight * (1 - step / 4)
              return (
                <g key={step}>
                  <line x1={plot.left} x2={width - plot.right} y1={y} y2={y} stroke="#e5e7eb" />
                  <text x={plot.left - 8} y={y + 3} textAnchor="end" fill="#6b7280" fontSize="9">
                    {formatValue(step * axisStep)}
                  </text>
                </g>
              )
            })}
            {items.map(({ label, value }, index) => {
              const x = plot.left + slot * (index + 0.5)
              const barHeight = (value / (axisStep * 4)) * plotHeight
              const y = plot.top + plotHeight - barHeight
              const shortLabel = label.length > 14 ? `${label.slice(0, 13)}…` : label
              return (
                <g key={`${label}-${index}`}>
                  <text
                    x={x}
                    y={Math.max(plot.top + 10, y - 6)}
                    textAnchor="middle"
                    fill="#334155"
                    fontSize="10"
                    fontWeight="700"
                  >
                    {formatValue(value)}
                  </text>
                  <rect
                    x={x - Math.min(46, slot * 0.58) / 2}
                    y={y}
                    width={Math.min(46, slot * 0.58)}
                    height={Math.max(1, barHeight)}
                    rx="2"
                    fill={chartColors[index % chartColors.length]}
                  >
                    <title>{`${label}: ${formatValue(value)}`}</title>
                  </rect>
                  <text x={x} y={height - 24} textAnchor="middle" fill="#374151" fontSize="9" fontWeight="600">
                    {shortLabel}
                  </text>
                </g>
              )
            })}
          </svg>
        </div>
      )}
    </article>
  )
}

const DashboardDonutChart = ({ title, description, items, loading, error }) => {
  const total = items.reduce((sum, item) => sum + item.value, 0)
  const circumference = 2 * Math.PI * 34
  const segments = items.map((item, index) => ({
    ...item,
    length: total ? (item.value / total) * circumference : 0,
    offset: items
      .slice(0, index)
      .reduce((sum, segment) => sum + (total ? (segment.value / total) * circumference : 0), 0),
  }))

  return (
    <article className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
      <div className="mb-3">
        <h2 className="text-sm font-bold text-gray-900">{title}</h2>
        <p className="mt-1 text-[11px] text-gray-500">{description}</p>
      </div>
      {error ? (
        <p className="rounded-lg bg-gray-50 p-4 text-xs text-gray-500">
          No se pudo cargar la información para este gráfico.
        </p>
      ) : loading && items.length === 0 ? (
        <p className="rounded-lg bg-gray-50 p-4 text-xs text-gray-500">Cargando gráfico…</p>
      ) : total === 0 ? (
        <p className="rounded-lg bg-gray-50 p-4 text-xs text-gray-500">No hay datos para mostrar.</p>
      ) : (
        <div className="flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
          <svg
            viewBox="0 0 100 100"
            className="h-36 w-36 shrink-0"
            role="img"
            aria-label={`${title}: ${items.map(({ label, value }) => `${label}, ${formatQuantity(value)}`).join('; ')}`}
          >
            <circle cx="50" cy="50" r="34" fill="none" stroke="#f3f4f6" strokeWidth="16" />
            {segments.map((item, index) => {
              return (
                <circle
                  key={`${item.label}-${index}`}
                  cx="50"
                  cy="50"
                  r="34"
                  fill="none"
                  stroke={chartColors[index % chartColors.length]}
                  strokeWidth="16"
                  strokeDasharray={`${item.length} ${circumference - item.length}`}
                  strokeDashoffset={-item.offset}
                  transform="rotate(-90 50 50)"
                >
                  <title>{`${item.label}: ${formatQuantity(item.value)}`}</title>
                </circle>
              )
            })}
            <text x="50" y="48" textAnchor="middle" fill="#111827" fontSize="14" fontWeight="700">
              {formatQuantity(total)}
            </text>
            <text x="50" y="61" textAnchor="middle" fill="#6b7280" fontSize="7">
              total
            </text>
          </svg>
          <ul className="w-full space-y-2 sm:max-w-64">
            {items.map(({ label, value }, index) => (
              <li key={`${label}-${index}`} className="flex items-center justify-between gap-3 text-xs">
                <span className="flex min-w-0 items-center gap-2 text-gray-600">
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{ backgroundColor: chartColors[index % chartColors.length] }}
                    aria-hidden="true"
                  />
                  <span className="truncate">{label}</span>
                </span>
                <span className="shrink-0 font-semibold text-gray-800">
                  {formatQuantity(value)} · {((value / total) * 100).toFixed(1)}%
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </article>
  )
}

export const DashboardCharts = ({ dashboardData }) => {
  const charts = getDashboardChartData(dashboardData)
  const productAnalytics = dashboardData.products
  const peopleAnalytics = dashboardData.people
  const supplierAnalytics = dashboardData.suppliers
  const warehouseStatus = dashboardData.warehouses
  const salesAnalytics = dashboardData.salesAnalytics
  const stockAnalytics = dashboardData.stockAnalytics
  const movementAnalytics = dashboardData.movementAnalytics

  return (
    <section aria-label="Gráficos del dashboard" className="grid gap-4 xl:grid-cols-2">
      <DashboardBarChart
        title="Productos por categoría"
        description="Cantidad de productos en cada categoría registrada."
        items={charts.productCategories}
        loading={productAnalytics.loading}
        error={productAnalytics.error}
      />
      <DashboardDonutChart
        title="Productos en inventario por estado"
        description="Distribución de productos activos e inactivos."
        items={charts.inventoryStatus}
        loading={productAnalytics.loading}
        error={productAnalytics.error}
      />
      <DashboardDonutChart
        title="Personas por rol"
        description="Distribución de personas registradas según su rol."
        items={charts.peopleByRole}
        loading={peopleAnalytics.loading}
        error={peopleAnalytics.error}
      />
      <DashboardBarChart
        title="Proveedores por región"
        description="Regiones con mayor cantidad de proveedores."
        items={charts.suppliersByRegion}
        loading={supplierAnalytics.loading}
        error={supplierAnalytics.error}
      />
      <DashboardDonutChart
        title="Estado de los almacenes"
        description="Distribución de almacenes activos e inactivos."
        items={charts.warehouseStatus}
        loading={warehouseStatus.loading}
        error={warehouseStatus.error}
      />
      <DashboardBarChart
        title="Ventas por mes"
        description="Importe vendido durante los últimos 12 meses."
        items={charts.monthlySales}
        loading={salesAnalytics.loading}
        error={salesAnalytics.error}
        currency
      />
      <DashboardDonutChart
        title="Ventas por método de pago"
        description="Pedidos registrados durante los últimos 12 meses."
        items={charts.paymentMethods}
        loading={salesAnalytics.loading}
        error={salesAnalytics.error}
      />
      <DashboardBarChart
        title="Unidades en stock por almacén"
        description="Existencias activas agrupadas por almacén."
        items={charts.stockByWarehouse}
        loading={stockAnalytics.loading || warehouseStatus.loading}
        error={stockAnalytics.error || warehouseStatus.error}
      />
      <DashboardBarChart
        title="Unidades por movimiento"
        description="Unidades registradas en entradas y salidas de inventario."
        items={charts.movementsByType}
        loading={movementAnalytics.loading}
        error={movementAnalytics.error}
      />
    </section>
  )
}
