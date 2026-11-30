import React from 'react'
import { formatCurrency, formatQuantity } from '../shared/utils/formatters'
import { getDashboardChartData } from './dashboardChartData'
import { getDashboardResourceError, isDashboardResourceLoading } from './hooks/useDashboardData'

/**
 * @typedef {import('./dashboardChartData').DashboardChartPoint} DashboardChartPoint
 * @typedef {{
 *   title: string,
 *   description: string,
 *   items: DashboardChartPoint[],
 *   loading: boolean,
 *   error: string | null,
 *   currency?: boolean,
 *   className?: string
 * }} DashboardChartProps
 */

const chartColors = ['#245b31', '#4d8c46', '#82b977', '#b6d77c', '#668d32', '#9cbd56', '#a8a29e']

/** @param {DashboardChartProps} props */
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

/** @param {DashboardChartProps} props */
const DashboardLineChart = ({ title, description, items, loading, error, currency = false, className = '' }) => {
  const formatValue = currency ? formatCurrency : formatQuantity
  const maxValue = Math.max(0, ...items.map((item) => item.value))
  const totalValue = items.reduce((sum, item) => sum + item.value, 0)
  const averageValue = items.length ? totalValue / items.length : 0
  const maxPoint = items.length
    ? items.reduce((highest, item) => (item.value > highest.value ? item : highest), items[0])
    : null
  const width = Math.max(480, items.length * 68)
  const height = 220
  const plot = { left: currency ? 78 : 44, right: 18, top: 22, bottom: 48 }
  const plotWidth = width - plot.left - plot.right
  const plotHeight = height - plot.top - plot.bottom
  const axisStep = Math.max(1, Math.ceil(maxValue / 4))

  const points = items.map((item, index) => ({
    ...item,
    x: items.length === 1
      ? plot.left + plotWidth / 2
      : plot.left + (index / (items.length - 1)) * plotWidth,
    y: plot.top + plotHeight - (item.value / (axisStep * 4)) * plotHeight,
  }))

  const linePoints = points.map((point) => `${point.x},${point.y}`).join(' ')
  const areaPoints = points.length
    ? `${plot.left},${plot.top + plotHeight} ${linePoints} ${plot.left + plotWidth},${plot.top + plotHeight}`
    : ''

  return (
    <article className={`overflow-hidden rounded-xl border border-gray-100 bg-white p-5 shadow-sm ${className}`}>
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-sm font-bold text-gray-900">{title}</h2>
          <p className="mt-1 text-[11px] text-gray-500">{description}</p>
        </div>
        {items.length > 0 && (
          <span className="rounded-lg bg-[#edf6e9] px-3 py-1.5 text-[10px] font-bold text-[#3f7d36]">
            Tendencia mensual
          </span>
        )}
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
          <div className="mb-4 grid min-w-[480px] grid-cols-3 gap-2">
            <div className="rounded-lg bg-gray-50 px-3 py-2">
              <p className="text-[9px] font-bold uppercase tracking-wide text-gray-400">Total</p>
              <p className="mt-1 text-sm font-extrabold text-gray-900">{formatValue(totalValue)}</p>
            </div>
            <div className="rounded-lg bg-gray-50 px-3 py-2">
              <p className="text-[9px] font-bold uppercase tracking-wide text-gray-400">Promedio</p>
              <p className="mt-1 text-sm font-extrabold text-gray-900">{formatValue(averageValue)}</p>
            </div>
            <div className="rounded-lg bg-gray-50 px-3 py-2">
              <p className="text-[9px] font-bold uppercase tracking-wide text-gray-400">Mayor mes</p>
              <p className="mt-1 truncate text-sm font-extrabold text-gray-900">
                {maxPoint?.label} · {formatValue(maxPoint?.value ?? 0)}
              </p>
            </div>
          </div>
          <svg
            viewBox={`0 0 ${width} ${height}`}
            className="h-52 min-w-[480px] w-full"
            role="img"
            aria-label={`${title}: ${items.map(({ label, value }) => `${label}, ${formatValue(value)}`).join('; ')}`}
          >
            <defs>
              <linearGradient id="dashboard-line-area" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#82b977" stopOpacity="0.42" />
                <stop offset="100%" stopColor="#82b977" stopOpacity="0.04" />
              </linearGradient>
            </defs>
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
            {points.length > 1 && (
              <polygon
                points={areaPoints}
                fill="url(#dashboard-line-area)"
              />
            )}
            {points.length > 1 && (
              <polyline
                points={linePoints}
                fill="none"
                stroke="#245b31"
                strokeWidth="3"
                strokeLinejoin="round"
                strokeLinecap="round"
              />
            )}
            {points.map((point, index) => (
              <g key={`${point.label}-${index}`}>
                <circle cx={point.x} cy={point.y} r="4" fill="#ffffff" stroke="#245b31" strokeWidth="2.5">
                  <title>{`${point.label}: ${formatValue(point.value)}`}</title>
                </circle>
                <text
                  x={point.x}
                  y={height - 24}
                  textAnchor="middle"
                  fill="#374151"
                  fontSize="9"
                  fontWeight="600"
                >
                  {point.label.length > 10 ? `${point.label.slice(0, 9)}…` : point.label}
                </text>
              </g>
            ))}
          </svg>
        </div>
      )}
    </article>
  )
}

/** @param {DashboardChartProps} props */
const DashboardHorizontalBarChart = ({ title, description, items, loading, error, currency = false }) => {
  const formatValue = currency ? formatCurrency : formatQuantity
  const maxValue = Math.max(0, ...items.map((item) => item.value))

  return (
    <article className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
      <div className="mb-5">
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
        <div className="space-y-3.5" role="img" aria-label={`${title}: ${items.map(({ label, value }) => `${label}, ${formatValue(value)}`).join('; ')}`}>
          {items.map(({ label, value }, index) => {
            const width = maxValue ? (value / maxValue) * 100 : 0
            return (
              <div key={`${label}-${index}`} className="grid grid-cols-[minmax(90px,1fr)_minmax(140px,2fr)_auto] items-center gap-3 text-xs">
                <span className="truncate font-semibold text-gray-700" title={label}>{label}</span>
                <div className="h-7 overflow-hidden rounded-r-md bg-gray-50">
                  <div
                    className="h-full rounded-r-md"
                    style={{
                      width: `${width}%`,
                      background: `linear-gradient(90deg, ${chartColors[index % chartColors.length]}, ${chartColors[(index + 1) % chartColors.length]})`,
                    }}
                    title={`${label}: ${formatValue(value)}`}
                  />
                </div>
                <span className="min-w-16 text-right font-extrabold text-gray-900">{formatValue(value)}</span>
              </div>
            )
          })}
        </div>
      )}
    </article>
  )
}

/** @param {DashboardChartProps} props */
const DashboardDonutChart = ({ title, description, items, loading, error }) => {
  const total = items.reduce((sum, item) => sum + item.value, 0)
  const circumference = 2 * Math.PI * 34
  const segments = items.map((item, index) => {
    const length = total ? (item.value / total) * circumference : 0
    const offset = items.slice(0, index).reduce((sum, segment) => (
      sum + (total ? (segment.value / total) * circumference : 0)
    ), 0)
    return { ...item, length, offset }
  })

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
            {segments.map((segment, index) => (
              <circle
                key={`${segment.label}-${index}`}
                cx="50"
                cy="50"
                r="34"
                fill="none"
                stroke={chartColors[index % chartColors.length]}
                strokeWidth="16"
                strokeDasharray={`${segment.length} ${circumference - segment.length}`}
                strokeDashoffset={-segment.offset}
                transform="rotate(-90 50 50)"
              >
                <title>{`${segment.label}: ${formatQuantity(segment.value)}`}</title>
              </circle>
            ))}
            <text x="50" y="48" textAnchor="middle" fill="#111827" fontSize="14" fontWeight="700">
              {formatQuantity(total)}
            </text>
            <text x="50" y="61" textAnchor="middle" fill="#6b7280" fontSize="7">total</text>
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

/** @param {DashboardChartProps} props */
const DashboardLinearChart = ({ title, description, items, loading, error }) => {
  const total = items.reduce((sum, item) => sum + item.value, 0)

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
        <div
          className="space-y-4"
          role="img"
          aria-label={`${title}: ${items.map(({ label, value }) => `${label}, ${formatQuantity(value)}`).join('; ')}`}
        >
          <div className="flex items-baseline justify-between border-b border-gray-100 pb-3">
            <span className="text-xs font-semibold text-gray-500">Total registrado</span>
            <strong className="text-2xl text-gray-900">{formatQuantity(total)}</strong>
          </div>
          <ul className="space-y-3">
            {items.map(({ label, value }, index) => {
              const percentage = (value / total) * 100
              return (
                <li key={`${label}-${index}`}>
                  <div className="mb-1.5 flex items-center justify-between gap-3 text-xs">
                    <span className="min-w-0 truncate font-medium text-gray-700">{label}</span>
                    <span className="shrink-0 font-semibold text-gray-900">
                      {formatQuantity(value)} · {percentage.toFixed(1)}%
                    </span>
                  </div>
                  <div className="h-2.5 overflow-hidden rounded-full bg-gray-100">
                    <div
                      className="h-full rounded-full transition-[width]"
                      style={{
                        width: `${percentage}%`,
                        backgroundColor: chartColors[index % chartColors.length],
                      }}
                      title={`${label}: ${formatQuantity(value)} (${percentage.toFixed(1)}%)`}
                    />
                  </div>
                </li>
              )
            })}
          </ul>
        </div>
      )}
    </article>
  )
}

/** @param {{dashboardData: import('./hooks/useDashboardData').DashboardData}} props */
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
        loading={isDashboardResourceLoading(productAnalytics)}
        error={getDashboardResourceError(productAnalytics)}
      />
      <DashboardLinearChart
        title="Productos en inventario por estado"
        description="Distribución de productos activos e inactivos."
        items={charts.inventoryStatus}
        loading={isDashboardResourceLoading(productAnalytics)}
        error={getDashboardResourceError(productAnalytics)}
      />
      <DashboardDonutChart
        title="Personas por rol"
        description="Distribución de personas registradas según su rol."
        items={charts.peopleByRole}
        loading={isDashboardResourceLoading(peopleAnalytics)}
        error={getDashboardResourceError(peopleAnalytics)}
      />
      <DashboardHorizontalBarChart
        title="Proveedores por región"
        description="Regiones con mayor cantidad de proveedores."
        items={charts.suppliersByRegion}
        loading={isDashboardResourceLoading(supplierAnalytics)}
        error={getDashboardResourceError(supplierAnalytics)}
      />
      <DashboardLinearChart
        title="Estado de los almacenes"
        description="Distribución de almacenes activos e inactivos."
        items={charts.warehouseStatus}
        loading={isDashboardResourceLoading(warehouseStatus)}
        error={getDashboardResourceError(warehouseStatus)}
      />
      <DashboardLineChart
        title="Ventas por mes"
        description="Importe vendido durante los últimos 12 meses."
        items={charts.monthlySales}
        loading={isDashboardResourceLoading(salesAnalytics)}
        error={getDashboardResourceError(salesAnalytics)}
        currency
        className="xl:col-span-2"
      />
      <DashboardDonutChart
        title="Ventas por método de pago"
        description="Pedidos registrados durante los últimos 12 meses."
        items={charts.paymentMethods}
        loading={isDashboardResourceLoading(salesAnalytics)}
        error={getDashboardResourceError(salesAnalytics)}
      />
      <DashboardHorizontalBarChart
        title="Ventas por producto"
        description="Productos con mayor importe vendido."
        items={charts.productSalesByProduct}
        loading={isDashboardResourceLoading(dashboardData.productSales)}
        error={getDashboardResourceError(dashboardData.productSales)}
        currency
      />
      <DashboardHorizontalBarChart
        title="Unidades en stock por almacén"
        description="Existencias activas agrupadas por almacén."
        items={charts.stockByWarehouse}
        loading={isDashboardResourceLoading(stockAnalytics) || isDashboardResourceLoading(warehouseStatus)}
        error={getDashboardResourceError(stockAnalytics) || getDashboardResourceError(warehouseStatus)}
      />
      <DashboardHorizontalBarChart
        title="Unidades por movimiento"
        description="Unidades registradas en entradas y salidas de inventario."
        items={charts.movementsByType}
        loading={isDashboardResourceLoading(movementAnalytics)}
        error={getDashboardResourceError(movementAnalytics)}
      />
    </section>
  )
}
