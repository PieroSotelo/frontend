import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { AlertTriangle, Building2, MapPinned, RefreshCw, ShieldCheck, Users } from 'lucide-react';
import { getApiErrorMessage } from '../../../shared/api/getApiErrorMessage';
import { useRequestGeneration } from '../../../shared/hooks/useRequestGeneration';
import { getSupplierAnalytics } from '../services/supplierAnalyticsService';

/**
 * @typedef {import('../services/supplierAnalyticsService').SupplierAnalytics} SupplierAnalytics
 * @typedef {import('../services/supplierAnalyticsService').SupplierRegionSummary | import('../services/supplierAnalyticsService').SupplierProvinceSummary} SupplierGroup
 * @typedef {{contact_status: string, supplier_count: number, start: number, end: number, percentage: number, color: string}} CoverageSegment
 */

const colors = ['#245b31', '#4d8c46', '#82b977', '#b6d77c', '#668d32', '#9cbd56', '#a8a29e'];

const coverageLabels = {
  phoneAndEmail: 'Teléfono y correo',
  phoneOnly: 'Solo teléfono',
  emailOnly: 'Solo correo',
  noContact: 'Sin contacto',
};
/** @type {Record<string, keyof typeof coverageLabels>} */
const backendCoverageStatusMap = {
  telefono_y_correo: 'phoneAndEmail',
  solo_telefono: 'phoneOnly',
  solo_correo: 'emailOnly',
  sin_contacto: 'noContact',
};
/** @type {Record<string, string>} */
const coverageLabelMap = Object.fromEntries(
  Object.entries(backendCoverageStatusMap).map(([backendKey, internalKey]) => [
    backendKey,
    coverageLabels[internalKey],
  ]),
);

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

/**
 * @param {{
 *   title: string,
 *   description: string,
 *   items: SupplierGroup[],
 *   labelField: 'region' | 'province',
 *   total: number,
 *   limit?: number
 * }} props
 */
const SupplierColumnChart = ({ title, description, items, labelField, total, limit = 8 }) => {
  const shownItems = items.slice(0, limit);
  const maxCount = Math.max(1, ...shownItems.map((item) => item.supplier_count));
  const width = Math.max(480, shownItems.length * 92);
  const height = 210;
  const plot = { left: 42, right: 12, top: 18, bottom: 50 };
  const plotWidth = width - plot.left - plot.right;
  const plotHeight = height - plot.top - plot.bottom;
  const slotWidth = plotWidth / Math.max(1, shownItems.length);
  const barWidth = Math.min(48, slotWidth * 0.58);
  const axisStep = Math.max(1, Math.ceil(maxCount / 4));
  const axisMax = axisStep * 4;

  return (
    <article className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm">
      <div className="mb-3 flex items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-bold text-gray-900">{title}</h3>
          <p className="mt-1 text-[10px] text-gray-500">{description}</p>
        </div>
        <span className="whitespace-nowrap text-[10px] text-gray-500">{items.length} grupos · {total} proveedores</span>
      </div>
      {shownItems.length ? (
        <div className="w-full overflow-x-auto">
          <svg
            viewBox={`0 0 ${width} ${height}`}
            className="h-48 min-w-[480px] w-full"
            role="img"
            aria-label={`Gráfico de barras verticales: ${title}; ${total} proveedores en ${items.length} grupos`}
          >
            {[0, 1, 2, 3, 4].map((step) => {
              const y = plot.top + plotHeight * (1 - step / 4);
              return (
                <g key={step}>
                  <line
                    x1={plot.left}
                    x2={width - plot.right}
                    y1={y}
                    y2={y}
                    stroke="#e5e7eb"
                    strokeWidth="1"
                  />
                  <text x={plot.left - 9} y={y + 3} textAnchor="end" fill="#6b7280" fontSize="9">
                    {step * axisStep}
                  </text>
                </g>
              );
            })}
            {shownItems.map((item, index) => {
              const xCenter = plot.left + slotWidth * (index + 0.5);
              const barHeight = (item.supplier_count / axisMax) * plotHeight;
              const barY = plot.top + plotHeight - barHeight;
              const label = labelField === 'region' && 'region' in item
                ? item.region
                : labelField === 'province' && 'province' in item
                  ? item.province
                  : '';
              const shortLabel = label.length > 13 ? `${label.slice(0, 12)}…` : label;
              return (
                <g key={label}>
                  <text
                    x={xCenter}
                    y={Math.max(plot.top + 10, barY - 7)}
                    textAnchor="middle"
                    fill="#334155"
                    fontSize="11"
                    fontWeight="700"
                  >
                    {item.supplier_count}
                  </text>
                  <rect
                    x={xCenter - barWidth / 2}
                    y={barY}
                    width={barWidth}
                    height={barHeight}
                    rx="2"
                    fill={colors[index % colors.length]}
                  >
                    <title>{`${label}: ${item.supplier_count} proveedores`}</title>
                  </rect>
                  <text
                    x={xCenter}
                    y={height - 31}
                    textAnchor="middle"
                    fill="#374151"
                    fontSize="10"
                    fontWeight="600"
                  >
                    {shortLabel}
                  </text>
                  <text
                    x={xCenter}
                    y={height - 15}
                    textAnchor="middle"
                    fill="#6b7280"
                    fontSize="9"
                  >
                    {labelField === 'province' ? 'Provincia' : 'Región'}
                  </text>
                </g>
              );
            })}
          </svg>
          {items.length > limit && (
            <p className="text-center text-[10px] text-gray-500">
              Mostrando los {limit} grupos con más proveedores.
            </p>
          )}
        </div>
      ) : (
        <p className="py-8 text-center text-xs text-gray-400">Sin datos para mostrar.</p>
      )}
    </article>
  );
};

/** @param {{refreshKey?: number}} props */
export const SupplierAnalyticsDashboard = ({ refreshKey = 0 }) => {
  const {
    nextRequestId,
    isCurrentRequest,
  } = useRequestGeneration();
  const [analytics, setAnalytics] = useState(/** @type {SupplierAnalytics | null} */ (null));
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadAnalytics = useCallback(async () => {
    const requestId = nextRequestId();
    setLoading(true);
    setError('');
    try {
      const result = await getSupplierAnalytics();
      if (!isCurrentRequest(requestId)) return;
      setAnalytics(result);
    } catch (loadError) {
      if (!isCurrentRequest(requestId)) return;
      console.error('Error al cargar los indicadores analíticos de proveedores:', loadError);
      setError(getApiErrorMessage(loadError, 'No se pudieron cargar los indicadores de proveedores.'));
    } finally {
      if (isCurrentRequest(requestId)) setLoading(false);
    }
  }, [isCurrentRequest, nextRequestId]);

  useEffect(() => {
    void loadAnalytics();
  }, [loadAnalytics, refreshKey]);

  const totalSuppliers = useMemo(
    () => (analytics?.completeness || []).reduce((total, item) => total + item.supplier_count, 0),
    [analytics],
  );
  const completeProfiles = useMemo(
    () => analytics?.completeness.find((item) => item.profile_status === 'completo')?.supplier_count || 0,
    [analytics],
  );
  const withContact = useMemo(
    () => (analytics?.contactCoverage || [])
      .filter((item) => item.contact_status !== 'sin_contacto')
      .reduce((total, item) => total + item.supplier_count, 0),
    [analytics],
  );
  const contactCoverageTotal = useMemo(
    () => (analytics?.contactCoverage || []).reduce((total, item) => total + item.supplier_count, 0),
    [analytics],
  );
  const regionTotal = useMemo(
    () => (analytics?.regions || []).reduce((total, item) => total + item.supplier_count, 0),
    [analytics],
  );
  const provinceTotal = useMemo(
    () => (analytics?.provinces || []).reduce((total, item) => total + item.supplier_count, 0),
    [analytics],
  );
  const maxContactDistribution = Math.max(1, ...(analytics?.contacts || []).map((item) => item.supplier_count));
  const contactCoverageSegments = useMemo(() => {
    const result = (analytics?.contactCoverage || []).reduce(
      (state, item, index) => {
        const percentage = contactCoverageTotal ? (item.supplier_count / contactCoverageTotal) * 100 : 0;
        return {
          accumulated: state.accumulated + percentage,
          segments: [
            ...state.segments,
            {
              ...item,
              start: state.accumulated,
              end: state.accumulated + percentage,
              percentage: Math.round(percentage),
              color: colors[index % colors.length],
            },
          ],
        };
      },
      /** @type {{accumulated: number, segments: CoverageSegment[]}} */ (
        { accumulated: 0, segments: [] }
      ),
    );
    return result.segments;
  }, [analytics, contactCoverageTotal]);
  const contactCoverageGradient = contactCoverageSegments.length
    ? `conic-gradient(${contactCoverageSegments.map((item) => `${item.color} ${item.start}% ${item.end}%`).join(', ')})`
    : '#e5e7eb';

  return (
    <section className="space-y-4 rounded-xl border border-gray-100 bg-[#f9faf9] p-5 shadow-sm md:p-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-base font-bold text-gray-900">Indicadores de proveedores</h2>
          <p className="mt-1 text-[11px] text-gray-500">
            Distribución geográfica, calidad de perfil y disponibilidad de contacto
          </p>
        </div>
        <button
          type="button"
          onClick={() => void loadAnalytics()}
          disabled={loading}
          className="flex items-center gap-2 self-start rounded-lg border border-[#d8e6d3] bg-white px-3 py-2 text-xs font-semibold text-[#2e6a25] transition-colors hover:bg-[#f1f8f1] disabled:cursor-wait disabled:opacity-60 sm:self-auto"
        >
          <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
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
        <Metric label="Proveedores" value={loading ? '…' : error ? '—' : totalSuppliers} detail="Total en el resumen de perfiles" Icon={Building2} />
        <Metric label="Perfiles completos" value={loading ? '…' : error ? '—' : completeProfiles} detail={`${totalSuppliers ? Math.round((completeProfiles / totalSuppliers) * 100) : 0}% del total`} Icon={ShieldCheck} />
        <Metric label="Con algún contacto" value={loading ? '…' : error ? '—' : withContact} detail={`${contactCoverageTotal ? Math.round((withContact / contactCoverageTotal) * 100) : 0}% con teléfono o correo`} Icon={Users} />
        <Metric label="Provincias" value={loading ? '…' : error ? '—' : analytics?.provinces.length || 0} detail="Provincias con proveedores" Icon={MapPinned} />
      </div>

      {!loading && !error && analytics && (
        <>
          <div className="grid gap-4 lg:grid-cols-2">
            <SupplierColumnChart
              title="Proveedores por región"
              description="Comparación de proveedores registrados en cada región"
              items={analytics.regions}
              labelField="region"
              total={regionTotal}
            />
            <SupplierColumnChart
              title="Proveedores por provincia"
              description="Comparación de proveedores registrados en cada provincia"
              items={analytics.provinces}
              labelField="province"
              total={provinceTotal}
            />
          </div>

          <div className="grid gap-4 xl:grid-cols-2">
            <article className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm">
              <div className="mb-4 flex items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-bold text-gray-900">Cantidad de contactos registrados</h3>
                  <p className="mt-1 text-[10px] text-gray-500">Proveedores agrupados por número de contactos</p>
                </div>
                <span className="text-[10px] text-gray-500">{totalSuppliers} proveedores</span>
              </div>
              {analytics.contacts.length ? (
                <div className="w-full overflow-x-auto">
                  <svg
                    viewBox={`0 0 ${Math.max(480, analytics.contacts.length * 92)} 210`}
                    className="h-48 min-w-[480px] w-full"
                    role="img"
                    aria-label={`Gráfico de barras verticales de cantidad de contactos para ${totalSuppliers} proveedores`}
                  >
                    {[0, 1, 2, 3, 4].map((step) => {
                      const y = 18 + 142 * (1 - step / 4);
                      const axisStep = Math.max(1, Math.ceil(maxContactDistribution / 4));
                      return (
                        <g key={step}>
                          <line x1="42" x2={Math.max(468, analytics.contacts.length * 92) - 12} y1={y} y2={y} stroke="#e5e7eb" strokeWidth="1" />
                          <text x="32" y={y + 3} textAnchor="end" fill="#6b7280" fontSize="9">
                            {step * axisStep}
                          </text>
                        </g>
                      );
                    })}
                    {analytics.contacts.map((item, index) => {
                      const width = Math.max(480, analytics.contacts.length * 92);
                      const plotWidth = width - 54;
                      const slotWidth = plotWidth / analytics.contacts.length;
                      const xCenter = 42 + slotWidth * (index + 0.5);
                      const axisStep = Math.max(1, Math.ceil(maxContactDistribution / 4));
                      const axisMax = axisStep * 4;
                      const barHeight = (item.supplier_count / axisMax) * 142;
                      const barY = 18 + 142 - barHeight;
                      const percentage = totalSuppliers
                        ? Math.round((item.supplier_count / totalSuppliers) * 100)
                        : 0;
                      return (
                        <g key={item.contacts_count}>
                          <text x={xCenter} y={Math.max(27, barY - 7)} textAnchor="middle" fill="#334155" fontSize="11" fontWeight="700">
                            {item.supplier_count}
                          </text>
                          <rect
                            x={xCenter - Math.min(48, slotWidth * 0.58) / 2}
                            y={barY}
                            width={Math.min(48, slotWidth * 0.58)}
                            height={barHeight}
                            rx="2"
                            fill={colors[index % colors.length]}
                          >
                            <title>{`${item.contacts_count} contactos: ${item.supplier_count} proveedores (${percentage}%)`}</title>
                          </rect>
                          <text x={xCenter} y="176" textAnchor="middle" fill="#374151" fontSize="10" fontWeight="600">
                            {item.contacts_count} {item.contacts_count === 1 ? 'contacto' : 'contactos'}
                          </text>
                        </g>
                      );
                    })}
                  </svg>
                </div>
              ) : (
                <p className="py-4 text-center text-xs text-gray-400">Sin datos de cantidad de contactos.</p>
              )}
            </article>

            <article className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm">
              <div className="mb-4">
                <h3 className="text-sm font-bold text-gray-900">Cobertura de contacto</h3>
                <p className="mt-1 text-[10px] text-gray-500">Disponibilidad de teléfono y correo electrónico</p>
              </div>
              {analytics.contactCoverage.length ? (
                <div className="flex flex-col items-center gap-5 sm:flex-row sm:justify-center">
                  <div
                    className="relative grid h-36 w-36 shrink-0 place-items-center rounded-full"
                    role="img"
                    aria-label={`Distribución circular de cobertura de contacto entre ${contactCoverageTotal} proveedores`}
                    style={{ background: contactCoverageGradient }}
                  >
                    <div className="grid h-20 w-20 place-content-center rounded-full bg-white text-center shadow-inner">
                      <span className="text-xl font-extrabold leading-none text-gray-900">{contactCoverageTotal}</span>
                      <span className="mt-1 text-[9px] uppercase tracking-wide text-gray-500">proveedores</span>
                    </div>
                  </div>
                  <ul className="grid w-full gap-2 text-xs sm:max-w-xs">
                    {contactCoverageSegments.map((item) => (
                      <li key={item.contact_status} className="flex items-center gap-2">
                        <span className="h-3 w-3 shrink-0 rounded-sm" style={{ backgroundColor: item.color }} />
                        <span className="min-w-0 flex-1 font-medium text-gray-700">
                          {coverageLabelMap[item.contact_status] || item.contact_status}
                        </span>
                        <span className="whitespace-nowrap text-gray-600">
                          {item.supplier_count} · {item.percentage}%
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : (
                <p className="py-4 text-center text-xs text-gray-400">Sin datos de cobertura.</p>
              )}
            </article>
          </div>

          <article className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm">
            <div>
                <h3 className="text-sm font-bold text-gray-900">Completitud de perfiles</h3>
                <p className="mt-1 text-[10px] text-gray-500">Un perfil completo incluye RUC, dirección y teléfono o correo</p>
              <div className="mt-4 overflow-x-auto rounded-lg border border-gray-100">
                <table className="w-full min-w-[420px] text-left text-xs">
                  <thead className="bg-[#f1f8f1] text-[10px] uppercase tracking-wide text-gray-600">
                    <tr>
                      <th className="px-4 py-3">Estado del perfil</th>
                      <th className="px-4 py-3 text-right">Proveedores</th>
                      <th className="px-4 py-3 text-right">Porcentaje</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {analytics.completeness.map((item) => (
                      <tr key={item.profile_status} className="hover:bg-gray-50">
                        <td className="px-4 py-3 font-medium capitalize text-gray-700">{item.profile_status}</td>
                        <td className="px-4 py-3 text-right font-semibold text-gray-900">{item.supplier_count}</td>
                        <td className="px-4 py-3 text-right text-gray-600">
                          {totalSuppliers ? Math.round((item.supplier_count / totalSuppliers) * 100) : 0}%
                        </td>
                      </tr>
                    ))}
                    {!analytics.completeness.length && (
                      <tr><td colSpan={3} className="px-4 py-6 text-center text-gray-400">Sin datos de completitud.</td></tr>
                    )}
                    {analytics.completeness.length > 0 && (
                      <tr className="bg-gray-50 font-semibold text-gray-800">
                        <td className="px-4 py-3">Total</td>
                        <td className="px-4 py-3 text-right">{totalSuppliers}</td>
                        <td className="px-4 py-3 text-right">{totalSuppliers ? 100 : 0}%</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </article>
        </>
      )}
    </section>
  );
};
