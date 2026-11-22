import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { AlertTriangle, CalendarDays, MapPinned, RefreshCw, ShieldCheck, TrendingUp, Users } from 'lucide-react';
import { getApiErrorMessage } from '../../../shared/api/getApiErrorMessage';
import { useRequestGeneration } from '../../../shared/hooks/useRequestGeneration';
import { PERSON_ROLE, PERSON_ROLE_LABELS } from '../../../shared/constants/domain';
import {
  getPersonAnalytics,
  getPersonRegistrationTrend,
  getRoleLocationAnalytics,
} from '../services/personAnalyticsService';

/**
 * @typedef {import('../services/personAnalyticsService').PersonAnalytics} PersonAnalytics
 * @typedef {import('../services/personAnalyticsService').PersonRegistrationTrend} PersonRegistrationTrend
 * @typedef {import('../services/personAnalyticsService').PersonRoleLocationSummary} PersonRoleLocationSummary
 * @typedef {import('../services/personAnalyticsService').RoleLocationFilters} RoleLocationFilters
 */

const contactLabels = {
  telefono_y_correo: 'Teléfono y correo',
  solo_telefono: 'Solo teléfono',
  solo_correo: 'Solo correo',
  sin_contacto: 'Sin contacto',
};
/** @type {Record<string, string>} */
const contactLabelMap = contactLabels;

const documentLabels = {
  con_documento: 'Con documento',
  sin_documento: 'Sin documento',
};
/** @type {Record<string, string>} */
const documentLabelMap = documentLabels;

const chartColors = ['#1f4d18', '#4d8c46', '#82b977', '#b6d77c', '#668d32', '#9cbd56'];
const registrationChart = { width: 900, height: 270, left: 48, right: 20, top: 20, bottom: 42 };
const monthFormatter = new Intl.DateTimeFormat('es-PE', { month: 'short', timeZone: 'UTC' });

/** @param {string} role */
const getRoleLabel = (role) => PERSON_ROLE_LABELS[role] || role;

/** @param {{children: import('react').ReactNode}} props */
const EmptyChart = ({ children }) => (
  <div className="flex min-h-36 items-center justify-center rounded-lg border border-dashed border-gray-200 text-center text-xs text-gray-400">
    {children}
  </div>
);

/** @param {{title: string, value: string | number, detail: string, Icon: import('lucide-react').LucideIcon}} props */
const MetricCard = ({ title, value, detail, Icon }) => (
  <article className="flex min-h-24 items-center justify-between rounded-xl border border-gray-100 bg-white p-4 shadow-sm">
    <div>
      <p className="text-[11px] font-semibold uppercase tracking-wide text-gray-500">{title}</p>
      <p className="mt-1 text-2xl font-extrabold leading-none text-gray-900">{value}</p>
      <p className="mt-1 text-[10px] text-gray-600">{detail}</p>
    </div>
    <span className="grid h-11 w-11 place-items-center rounded-full bg-[#edf6e9] text-[#3f7d36]">
      <Icon size={21} aria-hidden="true" />
    </span>
  </article>
);

/** @param {{value: number, total: number, color: string, label: string}} props */
const CoverageRing = ({ value, total, color, label }) => {
  const percentage = total ? Math.round((value / total) * 100) : 0;

  return (
    <div className="flex shrink-0 flex-col items-center gap-1">
      <div
        className="grid h-24 w-24 place-items-center rounded-full"
        role="img"
        aria-label={`${label}: ${percentage} por ciento, ${value} de ${total}`}
        style={{
          background: `conic-gradient(${color} ${percentage}%, #e5e7eb ${percentage}% 100%)`,
        }}
      >
        <div className="grid h-[4.25rem] w-[4.25rem] place-content-center rounded-full bg-white text-center">
          <span className="text-lg font-extrabold leading-none text-gray-900">{percentage}%</span>
          <span className="mt-1 text-[9px] text-gray-500">{value} de {total}</span>
        </div>
      </div>
      <span className="text-center text-[10px] font-medium text-gray-600">{label}</span>
    </div>
  );
};

/** @param {{refreshKey?: number}} props */
export const PersonAnalyticsDashboard = ({ refreshKey = 0 }) => {
  const {
    nextRequestId: nextAnalyticsRequestId,
    isCurrentRequest: isCurrentAnalyticsRequest,
  } = useRequestGeneration();
  const {
    nextRequestId: nextRegistrationRequestId,
    isCurrentRequest: isCurrentRegistrationRequest,
  } = useRequestGeneration();
  const {
    nextRequestId: nextLocationRequestId,
    isCurrentRequest: isCurrentLocationRequest,
    invalidateRequests: invalidateLocationRequests,
  } = useRequestGeneration();
  const [analytics, setAnalytics] = useState(/** @type {PersonAnalytics | null} */ (null));
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [registrationTrend, setRegistrationTrend] = useState(/** @type {PersonRegistrationTrend | null} */ (null));
  const [registrationLoading, setRegistrationLoading] = useState(true);
  const [registrationError, setRegistrationError] = useState('');
  const [registrationMonths, setRegistrationMonths] = useState(12);
  const [locationFilters, setLocationFilters] = useState(/** @type {RoleLocationFilters} */ ({ role: '', region: '' }));
  const [locationLoading, setLocationLoading] = useState(false);
  const [locationError, setLocationError] = useState('');

  const loadAnalytics = useCallback(async () => {
    const requestId = nextAnalyticsRequestId();
    setLoading(true);
    setError('');
    try {
      const result = await getPersonAnalytics();
      if (!isCurrentAnalyticsRequest(requestId)) return;
      setAnalytics(result);
    } catch (loadError) {
      if (!isCurrentAnalyticsRequest(requestId)) return;
      console.error('Error al cargar los indicadores analíticos de personas:', loadError);
      setError(getApiErrorMessage(loadError, 'No se pudieron cargar los indicadores de personas.'));
    } finally {
      if (isCurrentAnalyticsRequest(requestId)) setLoading(false);
    }
  }, [isCurrentAnalyticsRequest, nextAnalyticsRequestId]);

  const loadRegistrationTrend = useCallback(async () => {
    const requestId = nextRegistrationRequestId();
    setRegistrationLoading(true);
    setRegistrationError('');
    try {
      const result = await getPersonRegistrationTrend(registrationMonths);
      if (!isCurrentRegistrationRequest(requestId)) return;
      setRegistrationTrend(result);
    } catch (loadError) {
      if (!isCurrentRegistrationRequest(requestId)) return;
      console.error('Error al cargar las altas mensuales de personas:', loadError);
      setRegistrationError(getApiErrorMessage(loadError, 'No se pudo cargar la tendencia de altas.'));
    } finally {
      if (isCurrentRegistrationRequest(requestId)) setRegistrationLoading(false);
    }
  }, [isCurrentRegistrationRequest, nextRegistrationRequestId, registrationMonths]);

  useEffect(() => {
    invalidateLocationRequests();
    setLocationLoading(false);
    void loadAnalytics();
    setLocationFilters({ role: '', region: '' });
  }, [invalidateLocationRequests, loadAnalytics, refreshKey]);

  useEffect(() => {
    void loadRegistrationTrend();
  }, [loadRegistrationTrend, refreshKey]);

  const totalPeople = useMemo(
    () => (analytics?.roles || []).reduce((total, item) => total + item.person_count, 0),
    [analytics],
  );
  const adminCount = useMemo(
    () => analytics?.roles.find((item) => item.role === PERSON_ROLE.ADMIN)?.person_count || 0,
    [analytics],
  );
  const topLocations = analytics?.locations || [];
  const roleLocations = analytics?.rolesByLocation || [];
  const topRoleLocations = roleLocations.slice(0, 8);
  const maxLocationCount = Math.max(1, ...topLocations.map((item) => item.person_count));
  const maxRoleLocationCount = Math.max(1, ...topRoleLocations.map((item) => item.person_count));

  const roleSegments = useMemo(() => {
    const count = analytics?.roles.reduce((total, item) => total + item.person_count, 0) || 0;
    const roles = analytics?.roles || [];
    const segments = roles.map((item, index) => {
      const countBefore = roles
        .slice(0, index)
        .reduce((total, role) => total + role.person_count, 0);
      const start = count ? (countBefore / count) * 100 : 0;
      const end = count ? ((countBefore + item.person_count) / count) * 100 : 0;
      return { ...item, color: chartColors[index % chartColors.length], start, end };
    });
    return { count, segments };
  }, [analytics]);

  const contactTotal = useMemo(
    () => (analytics?.contacts || []).reduce((total, item) => total + item.person_count, 0),
    [analytics],
  );
  const documentedCount = useMemo(
    () => analytics?.documents.find((item) => item.document_status === 'con_documento')?.person_count || 0,
    [analytics],
  );
  const documentTotal = useMemo(
    () => (analytics?.documents || []).reduce((total, item) => total + item.person_count, 0),
    [analytics],
  );
  const noContactCount = useMemo(
    () => analytics?.contacts.find((item) => item.contact_status === 'sin_contacto')?.person_count || 0,
    [analytics],
  );
  const contactableCount = Math.max(0, contactTotal - noContactCount);
  const contactWithEmailAndPhone = useMemo(
    () => analytics?.contacts.find((item) => item.contact_status === 'telefono_y_correo')?.person_count || 0,
    [analytics],
  );
  const registrationMonthsData = registrationTrend?.months || [];
  const registrationTotal = registrationMonthsData.reduce((total, item) => total + item.person_count, 0);
  const registrationAverage = registrationMonthsData.length
    ? registrationTotal / registrationMonthsData.length
    : 0;
  const registrationPeak = registrationMonthsData.length
    ? registrationMonthsData.reduce(
      (peak, item) => item.person_count > peak.person_count ? item : peak,
      registrationMonthsData[0],
    )
    : null;
  const registrationMaxCount = Math.max(0, ...registrationMonthsData.map((item) => item.person_count));
  const registrationAxisStep = Math.max(1, Math.ceil(registrationMaxCount / 4));
  const registrationAxisMax = registrationAxisStep * 4;
  const registrationPlotWidth = registrationChart.width - registrationChart.left - registrationChart.right;
  const registrationPlotHeight = registrationChart.height - registrationChart.top - registrationChart.bottom;
  const registrationPoints = registrationMonthsData.map((item, index) => {
    const movingAverage = index >= 2
      ? (registrationMonthsData[index].person_count +
        registrationMonthsData[index - 1].person_count +
        registrationMonthsData[index - 2].person_count) / 3
      : null;
    return {
      ...item,
      x: registrationChart.left + ((index + 0.5) / Math.max(1, registrationMonthsData.length)) * registrationPlotWidth,
      y: registrationChart.top + (1 - item.person_count / registrationAxisMax) * registrationPlotHeight,
      averageY: movingAverage === null
        ? null
        : registrationChart.top + (1 - movingAverage / registrationAxisMax) * registrationPlotHeight,
      movingAverage,
    };
  });
  const movingAveragePoints = registrationPoints
    .filter((item) => item.averageY !== null && item.movingAverage !== null)
    .map((item) => ({
      ...item,
      averageY: item.averageY ?? 0,
      movingAverage: item.movingAverage ?? 0,
    }));
  const registrationBarWidth = Math.min(34, registrationPlotWidth / Math.max(1, registrationPoints.length) * 0.56);
  const registrationLabelInterval = registrationPoints.length > 36
    ? 6
    : registrationPoints.length > 18 ? 3 : 1;

  /** @param {{year: number, month: number}} period */
  const formatRegistrationMonth = ({ year, month }) => {
    const abbreviation = monthFormatter.format(new Date(Date.UTC(year, month - 1, 1)));
    return `${abbreviation.replace('.', '')} ${String(year).slice(-2)}`;
  };

  /** @param {import('react').FormEvent<HTMLFormElement>} event */
  const handleRoleLocationSearch = async (event) => {
    event.preventDefault();
    const requestId = nextLocationRequestId();
    setLocationLoading(true);
    setLocationError('');
    try {
      const filters = Object.fromEntries(
        Object.entries(locationFilters).filter(([, value]) => value.trim()),
      );
      const filteredSummary = await getRoleLocationAnalytics(filters);
      if (!isCurrentLocationRequest(requestId)) return;
      setAnalytics((current) => current ? { ...current, rolesByLocation: filteredSummary } : current);
    } catch (loadError) {
      if (!isCurrentLocationRequest(requestId)) return;
      console.error('Error al filtrar el resumen por rol y región:', loadError);
      setLocationError(getApiErrorMessage(loadError, 'No se pudo filtrar el resumen por rol y región.'));
    } finally {
      if (isCurrentLocationRequest(requestId)) setLocationLoading(false);
    }
  };

  /** @param {import('react').ChangeEvent<HTMLInputElement | HTMLSelectElement>} event */
  const handleLocationFilterChange = (event) => {
    const { name, value } = event.target;
    setLocationFilters((current) => ({ ...current, [name]: value }));
  };

  return (
    <section className="space-y-4 rounded-xl border border-gray-100 bg-white p-5 shadow-sm md:p-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-base font-bold text-gray-900">Indicadores de personas</h2>
          <p className="mt-1 text-[11px] text-gray-500">Resumen analítico por ubicación, rol, contacto y documento</p>
        </div>
        <button
          type="button"
          onClick={() => {
            void loadAnalytics();
            void loadRegistrationTrend();
          }}
          disabled={loading || registrationLoading}
          className="flex items-center gap-2 self-start rounded-lg border border-[#d8e6d3] bg-[#f1f8f1] px-3 py-2 text-xs font-semibold text-[#2e6a25] transition-colors hover:bg-[#e3f0e0] disabled:cursor-wait disabled:opacity-60 sm:self-auto"
        >
          <RefreshCw size={14} className={loading || registrationLoading ? 'animate-spin' : ''} />
          Actualizar indicadores
        </button>
      </div>

      {error && (
        <div role="alert" className="flex flex-col gap-2 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2"><AlertTriangle size={16} />{error}</div>
          <button type="button" onClick={() => void loadAnalytics()} className="font-bold underline">Reintentar</button>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <MetricCard title="PERSONAS REGISTRADAS" value={loading ? '…' : error ? '—' : totalPeople} detail="Total agrupado por rol" Icon={Users} />
        <MetricCard title="DISTRITOS REPRESENTADOS" value={loading ? '…' : error ? '—' : analytics?.locations.length || 0} detail="Incluye personas sin distrito" Icon={MapPinned} />
        <MetricCard title="ADMINISTRADORES" value={loading ? '…' : error ? '—' : adminCount} detail="Personas con rol ADM" Icon={ShieldCheck} />
      </div>

      <article className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm md:p-5">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <span className="grid h-8 w-8 place-items-center rounded-lg bg-[#edf6e9] text-[#3f7d36]">
                <CalendarDays size={17} aria-hidden="true" />
              </span>
              <h3 className="text-sm font-bold text-gray-900">Nuevos registros de personas</h3>
            </div>
            <p className="mt-2 text-[11px] text-gray-500">
              Altas agrupadas por mes calendario (America/Lima). La línea representa el promedio móvil de tres meses.
            </p>
          </div>
          <label className="flex items-center gap-2 text-[11px] font-medium text-gray-600">
            Período
            <select
              value={registrationMonths}
              onChange={(event) => setRegistrationMonths(Number(event.target.value))}
              aria-label="Meses incluidos en la tendencia de registros"
              className="rounded-lg border border-gray-200 bg-white px-2.5 py-2 text-xs focus:border-[#609b2e] focus:outline-none"
            >
              <option value={6}>Últimos 6 meses</option>
              <option value={12}>Últimos 12 meses</option>
              <option value={24}>Últimos 24 meses</option>
              <option value={36}>Últimos 36 meses</option>
              <option value={60}>Últimos 60 meses</option>
            </select>
          </label>
        </div>

        {registrationError ? (
          <div role="alert" className="flex flex-col gap-2 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900 sm:flex-row sm:items-center sm:justify-between">
            <span className="flex items-center gap-2"><AlertTriangle size={15} />{registrationError}</span>
            <button type="button" onClick={() => void loadRegistrationTrend()} className="font-bold underline">Reintentar</button>
          </div>
        ) : registrationLoading ? (
          <div className="flex h-56 items-center justify-center text-xs text-gray-500">Cargando tendencia de registros…</div>
        ) : (
          <>
            <div className="mb-3 grid gap-3 sm:grid-cols-3">
              <div className="rounded-lg bg-[#f7faf6] px-3 py-2.5">
                <p className="text-[10px] font-semibold uppercase tracking-wide text-gray-500">Registros del período</p>
                <p className="mt-1 text-xl font-bold text-gray-900">{registrationTotal}</p>
              </div>
              <div className="rounded-lg bg-[#f7faf6] px-3 py-2.5">
                <p className="text-[10px] font-semibold uppercase tracking-wide text-gray-500">Promedio mensual</p>
                <p className="mt-1 text-xl font-bold text-gray-900">{registrationAverage.toFixed(1)}</p>
              </div>
              <div className="rounded-lg bg-[#f7faf6] px-3 py-2.5">
                <p className="text-[10px] font-semibold uppercase tracking-wide text-gray-500">Mes con más altas</p>
                <p className="mt-1 text-base font-bold text-gray-900">
                  {registrationPeak ? `${formatRegistrationMonth(registrationPeak)} · ${registrationPeak.person_count}` : '—'}
                </p>
              </div>
            </div>

            {registrationMonthsData.length ? (
              <div className="w-full overflow-x-auto">
                <svg
                  viewBox={`0 0 ${registrationChart.width} ${registrationChart.height}`}
                  className="h-56 min-w-[680px] w-full"
                  role="img"
                  aria-label={`Gráfico de altas mensuales: ${registrationTotal} personas en ${registrationMonthsData.length} meses`}
                >
                  {[0, 1, 2, 3, 4].map((step) => {
                    const y = registrationChart.top + registrationPlotHeight * (1 - step / 4);
                    return (
                      <g key={step}>
                        <line x1={registrationChart.left} x2={registrationChart.width - registrationChart.right} y1={y} y2={y} stroke="#e5e7eb" strokeWidth="1" />
                        <text x={registrationChart.left - 10} y={y + 4} textAnchor="end" fill="#6b7280" fontSize="10">
                          {step * registrationAxisStep}
                        </text>
                      </g>
                    );
                  })}
                  {registrationPoints.map((point, index) => (
                    <g key={point.period}>
                      <rect
                        x={point.x - registrationBarWidth / 2}
                        y={point.y}
                        width={registrationBarWidth}
                        height={registrationChart.top + registrationPlotHeight - point.y}
                        rx="3"
                        fill="#7baa68"
                        opacity="0.88"
                      >
                        <title>{`${formatRegistrationMonth(point)}: ${point.person_count} registros`}</title>
                      </rect>
                      {index % registrationLabelInterval === 0 && (
                        <text x={point.x} y={registrationChart.height - 12} textAnchor="middle" fill="#6b7280" fontSize="10">
                          {formatRegistrationMonth(point)}
                        </text>
                      )}
                    </g>
                  ))}
                  {movingAveragePoints.length > 0 && (
                    <>
                      <polyline
                        points={movingAveragePoints.map((point) => `${point.x},${point.averageY}`).join(' ')}
                        fill="none"
                        stroke="#245b31"
                        strokeWidth="3"
                        strokeLinejoin="round"
                        strokeLinecap="round"
                      />
                      {movingAveragePoints.map((point) => (
                        <circle key={`average-${point.period}`} cx={point.x} cy={point.averageY} r="3.5" fill="#245b31">
                          <title>{`${formatRegistrationMonth(point)}: promedio móvil ${point.movingAverage.toFixed(1)}`}</title>
                        </circle>
                      ))}
                    </>
                  )}
                </svg>
                <div className="mt-1 flex flex-wrap justify-center gap-x-5 gap-y-2 text-[10px] text-gray-600">
                  <span className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-sm bg-[#7baa68]" />Registros mensuales</span>
                  <span className="flex items-center gap-2"><span className="h-[3px] w-4 rounded bg-[#245b31]" />Promedio móvil de 3 meses</span>
                </div>
              </div>
            ) : (
              <EmptyChart>No hay meses disponibles en el período seleccionado.</EmptyChart>
            )}

            {(registrationTrend?.excluded_without_created_date ?? 0) > 0 && (
              <div className="mt-4 flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2.5 text-[11px] text-amber-900">
                <AlertTriangle size={15} className="mt-0.5 shrink-0" />
                <p>
                  El histórico puede estar incompleto: {registrationTrend?.excluded_without_created_date ?? 0} registros no tienen una fecha de creación válida y no se pudieron asignar a un mes.
                </p>
              </div>
            )}
            {movingAveragePoints.length === 0 && registrationMonthsData.length > 0 && (
              <p className="mt-3 flex items-center gap-1.5 text-[10px] text-gray-500">
                <TrendingUp size={13} />
                Se necesitan al menos tres meses para mostrar la tendencia móvil.
              </p>
            )}
          </>
        )}
      </article>

      {!loading && !error && analytics && (
        <>
          <div className="grid gap-4 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.35fr)]">
            <article className="rounded-xl border border-gray-100 bg-[#fbfbfb] p-4 shadow-[0_1px_2px_#00000012]">
              <h3 className="mb-1 text-sm font-bold text-gray-900">Personas por distrito</h3>
              <p className="mb-4 text-[10px] text-gray-500">
                Según el Ubigeo registrado; los códigos sin distrito se agrupan como “Sin distrito”.
              </p>
              {topLocations.length ? (
                <div className="max-h-80 space-y-4 overflow-y-auto pr-2">
                  {topLocations.map((item, index) => (
                    <div key={item.location} className="grid grid-cols-[78px_minmax(0,1fr)_26px] items-center gap-2 text-xs">
                      <span className="truncate font-medium text-gray-700" title={item.location}>{item.location}</span>
                      <div className="h-4 overflow-hidden rounded-sm bg-gray-100">
                        <div
                          className="h-full rounded-sm transition-[width]"
                          style={{ width: `${(item.person_count / maxLocationCount) * 100}%`, backgroundColor: chartColors[index % chartColors.length] }}
                          role="img"
                          aria-label={`${item.location}: ${item.person_count} personas`}
                        />
                      </div>
                      <span className="text-right font-semibold text-gray-800">{item.person_count}</span>
                    </div>
                  ))}
                </div>
              ) : <EmptyChart>No hay ubicaciones asociadas a personas.</EmptyChart>}
            </article>

            <article className="rounded-xl border border-gray-100 bg-[#fbfbfb] p-4 shadow-[0_1px_2px_#00000012]">
              <h3 className="mb-3 text-sm font-bold text-gray-900">Personal por Rol</h3>
              {roleSegments.count ? (
                <div className="flex flex-col items-center gap-5 sm:flex-row sm:justify-center">
                  <div
                    className="relative grid h-44 w-44 shrink-0 place-items-center rounded-full"
                    role="img"
                    aria-label={`Distribución de ${roleSegments.count} personas por rol`}
                    style={{
                      background: `conic-gradient(${roleSegments.segments
                        .map((item) => `${item.color} ${item.start}% ${item.end}%`)
                        .join(', ')})`,
                    }}
                  >
                    <div className="grid h-24 w-24 place-content-center rounded-full bg-white text-center shadow-inner">
                      <span className="text-2xl font-extrabold text-gray-800">{roleSegments.count}</span>
                      <span className="text-[9px] uppercase tracking-wide text-gray-500">personas</span>
                    </div>
                  </div>
                  <ul className="grid gap-2 text-xs">
                    {roleSegments.segments.map((item) => (
                      <li key={item.role} className="flex items-center gap-2">
                        <span className="h-3 w-3 rounded-sm" style={{ backgroundColor: item.color }} />
                        <span className="font-semibold text-gray-800">{getRoleLabel(item.role)}</span>
                        <span className="text-gray-500">{item.person_count} · {Math.round((item.person_count / roleSegments.count) * 100)}%</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : <EmptyChart>No hay datos de personas por rol.</EmptyChart>}
            </article>
          </div>

          <div className="grid gap-4 xl:grid-cols-[minmax(0,1.4fr)_minmax(280px,0.9fr)]">
            <article className="rounded-xl border border-gray-100 bg-white p-4">
              <div className="mb-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <h3 className="text-sm font-bold text-gray-900">Personal por Rol y Región</h3>
                <form onSubmit={handleRoleLocationSearch} className="flex flex-wrap gap-2">
                  <select
                    name="role"
                    value={locationFilters.role}
                    onChange={handleLocationFilterChange}
                    aria-label="Filtrar resumen por rol"
                    className="rounded-md border border-gray-200 bg-white px-2 py-1.5 text-[11px] focus:border-[#609b2e] focus:outline-none"
                  >
                    <option value="">Todos los roles</option>
                    <option value={PERSON_ROLE.ADMIN}>{PERSON_ROLE_LABELS[PERSON_ROLE.ADMIN]}</option>
                    <option value={PERSON_ROLE.SELLER}>{PERSON_ROLE_LABELS[PERSON_ROLE.SELLER]}</option>
                    <option value={PERSON_ROLE.WAREHOUSE}>{PERSON_ROLE_LABELS[PERSON_ROLE.WAREHOUSE]}</option>
                    <option value={PERSON_ROLE.CLIENT}>{PERSON_ROLE_LABELS[PERSON_ROLE.CLIENT]}</option>
                  </select>
                  <input
                    name="region"
                    value={locationFilters.region}
                    onChange={handleLocationFilterChange}
                    maxLength={50}
                    placeholder="Región"
                    aria-label="Filtrar resumen por región"
                    className="w-28 rounded-md border border-gray-200 px-2 py-1.5 text-[11px] focus:border-[#609b2e] focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={locationLoading}
                    className="rounded-md bg-[#609b2e] px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-[#4d7c24] disabled:opacity-60"
                  >
                    {locationLoading ? 'Filtrando…' : 'Filtrar'}
                  </button>
                </form>
              </div>
              {locationError && <p role="alert" className="mb-3 text-xs text-red-700">{locationError}</p>}
              {topRoleLocations.length ? (
                <div className="overflow-x-auto">
                  <svg viewBox={`0 0 ${Math.max(420, topRoleLocations.length * 82)} 210`} className="h-52 min-w-[420px] w-full" role="img" aria-label="Gráfico de barras de personas por rol y ubicación">
                    {[0, 1, 2, 3, 4].map((line) => {
                      const y = 160 - line * 34;
                      return <line key={line} x1="30" x2={Math.max(400, topRoleLocations.length * 82)} y1={y} y2={y} stroke="#e5e7eb" strokeWidth="1" />;
                    })}
                    {topRoleLocations.map((item, index) => {
                      const x = 48 + index * 82;
                      const barHeight = (item.person_count / maxRoleLocationCount) * 126;
                      return (
                        <g key={`${item.role}-${item.location}`}>
                          <text x={x + 23} y={153 - barHeight} textAnchor="middle" fill="#334155" fontSize="11" fontWeight="700">{item.person_count}</text>
                          <rect x={x} y={160 - barHeight} width="46" height={barHeight} rx="2" fill="#3f7d27" />
                          <text x={x + 23} y="178" textAnchor="middle" fill="#374151" fontSize="10" fontWeight="700">{item.role}</text>
                          <text x={x + 23} y="194" textAnchor="middle" fill="#6b7280" fontSize="9">{item.location.length > 10 ? `${item.location.slice(0, 9)}…` : item.location}</text>
                        </g>
                      );
                    })}
                  </svg>
                  {topRoleLocations.length < roleLocations.length && (
                    <p className="text-center text-[10px] text-gray-500">Mostrando las 8 combinaciones principales; el resumen incluye todas.</p>
                  )}
                </div>
              ) : <EmptyChart>No hay combinaciones de rol y ubicación.</EmptyChart>}
            </article>

            <article className="overflow-hidden rounded-xl border border-gray-200 bg-white">
              <h3 className="bg-[#1f4d18] px-4 py-2.5 text-center text-sm font-bold text-white">Resumen</h3>
              <div className="max-h-60 overflow-auto">
                <table className="w-full text-left text-[11px]">
                  <thead className="sticky top-0 bg-[#f1f8f1] text-[10px] uppercase text-gray-600">
                    <tr><th className="px-3 py-2">Rol y ubicación</th><th className="px-3 py-2 text-right">Personas</th></tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {roleLocations.map((item) => (
                      <tr key={`${item.role}-${item.location}`}>
                        <td className="px-3 py-2.5 font-medium text-gray-700">{item.role} en {item.location}</td>
                        <td className="px-3 py-2.5 text-right text-gray-600">{item.person_count} encontradas</td>
                      </tr>
                    ))}
                    {!roleLocations.length && <tr><td colSpan={2} className="px-3 py-6 text-center text-gray-400">Sin datos.</td></tr>}
                  </tbody>
                </table>
              </div>
            </article>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <article className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm">
              <div className="mb-3 flex items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-gray-900">Canales de contacto</h3>
                <span className="text-[10px] text-gray-500">{contactTotal} personas</span>
              </div>
              <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
                <CoverageRing value={contactableCount} total={contactTotal} color="#4d8c46" label="Con algún contacto" />
                <div className="min-w-0 flex-1 space-y-3">
                  {analytics.contacts.map((item, index) => (
                    <div key={item.contact_status} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 text-xs">
                      <span className="truncate font-medium text-gray-700">{contactLabelMap[item.contact_status] || item.contact_status}</span>
                      <span className="text-right font-semibold text-gray-800">
                        {item.person_count} <span className="font-normal text-gray-500">({contactTotal ? Math.round((item.person_count / contactTotal) * 100) : 0}%)</span>
                      </span>
                      <div className="col-span-2 h-2 overflow-hidden rounded-full bg-gray-100">
                        <div className="h-full rounded-full transition-[width]" style={{ width: `${contactTotal ? (item.person_count / contactTotal) * 100 : 0}%`, backgroundColor: chartColors[index % chartColors.length] }} />
                      </div>
                    </div>
                  ))}
                  {!analytics.contacts.length && <p className="text-xs text-gray-400">Sin datos de contacto.</p>}
                </div>
              </div>
              <p className="mt-3 text-[10px] text-gray-500">{contactWithEmailAndPhone} personas tienen teléfono y correo.</p>
            </article>

            <article className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm">
              <div className="mb-3 flex items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-gray-900">Documentación</h3>
                <span className="text-[10px] text-gray-500">{documentTotal} personas</span>
              </div>
              <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
                <CoverageRing value={documentedCount} total={documentTotal} color="#668d32" label="Con documento" />
                <div className="min-w-0 flex-1 space-y-3">
                  {analytics.documents.map((item, index) => (
                    <div key={item.document_status} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 text-xs">
                      <span className="font-medium text-gray-700">{documentLabelMap[item.document_status] || item.document_status}</span>
                      <span className="text-right font-semibold text-gray-800">
                        {item.person_count} <span className="font-normal text-gray-500">({documentTotal ? Math.round((item.person_count / documentTotal) * 100) : 0}%)</span>
                      </span>
                      <div className="col-span-2 h-2 overflow-hidden rounded-full bg-gray-100">
                        <div className="h-full rounded-full transition-[width]" style={{ width: `${documentTotal ? (item.person_count / documentTotal) * 100 : 0}%`, backgroundColor: chartColors[index % chartColors.length] }} />
                      </div>
                    </div>
                  ))}
                  {!analytics.documents.length && <p className="text-xs text-gray-400">Sin datos de documentación.</p>}
                </div>
              </div>
              <p className="mt-3 text-[10px] text-gray-500">{documentedCount} personas tienen documento registrado, de {totalPeople} registradas.</p>
            </article>
          </div>

        </>
      )}
    </section>
  );
};
