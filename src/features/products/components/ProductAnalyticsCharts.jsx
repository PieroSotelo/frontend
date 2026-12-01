import React, { useMemo } from 'react';
import { formatQuantity } from '../../../shared/utils/formatters';
import {
  ANALYTICS_CHART_COLORS,
  EXPIRATION_LABEL_MAP,
  buildExpirationDonutSegments,
} from '../utils/productAnalyticsMetrics';

/**
 * @typedef {import('../services/productAnalyticsService').ProductExpirationSummary} ProductExpirationSummary
 */

/** @param {{label: string, value: string | number, detail: string, Icon: import('lucide-react').LucideIcon}} props */
export const ProductAnalyticsMetric = ({ label, value, detail, Icon }) => (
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
export const ProductAnalyticsEmptyState = ({ children }) => (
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
export const ProductColumnChart = ({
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
                    fill={ANALYTICS_CHART_COLORS[index % ANALYTICS_CHART_COLORS.length]}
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
      ) : <ProductAnalyticsEmptyState>Sin datos para mostrar.</ProductAnalyticsEmptyState>}
    </article>
  );
};

/** @param {{items: ProductExpirationSummary[], total: number}} props */
export const ProductDonut = ({ items, total }) => {
  const segments = useMemo(() => buildExpirationDonutSegments(items, total), [items, total]);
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
                <span className="font-medium text-gray-700">{EXPIRATION_LABEL_MAP[item.status] || item.status}</span>
                <span className="text-gray-500">
                  {item.product_count} · {total ? Math.round((item.product_count / total) * 100) : 0}%
                </span>
              </li>
            ))}
          </ul>
        </div>
      ) : <ProductAnalyticsEmptyState>Sin datos de vencimiento.</ProductAnalyticsEmptyState>}
    </article>
  );
};
