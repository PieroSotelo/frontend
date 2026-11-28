import React from 'react';
import { ACTIVE_STATE } from '../constants/domain';
import { formatDate } from '../utils/formatters';

/**
 * @typedef {import('../types/api').Product & {createdDate?: string | null}} RecentProduct
 * @param {{
 *   records?: RecentProduct[],
 *   loading: boolean,
 *   error?: string | null,
 *   onRetry?: () => void
 * }} props
 */
export const RecentTable = ({ records = [], loading, error, onRetry }) => {
  //Función helper para determinar la categoría por nombre
  /** @param {string | null} [name] */
  const getProductType = (name = '') => {
    const lowerName = (name ?? '').toLowerCase();
    if (lowerName.includes('herbicida')) return 'HERBICIDA';
    if (lowerName.includes('fertilizantes') || lowerName.includes('npk')) return 'FERTILIZANTE';
    if (lowerName.includes('fungicida')) return 'FUNGICIDA';
    if (lowerName.includes('semilla')) return 'INSECTICIDA';
    return 'AGROQUÍMICO';

  };

  if (loading) {
    return (
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 text-center text-xs font-semibold text-gray-500">
        Cargando los datos desde el cluster de Kubernetes...
      </div>
    );
  }

  if (error) {
    return (
      <div role="alert" className="bg-red-50 text-red-600 rounded-xl p-4 shadow-sm border border-red-200 text-xs font-semibold">
        {error}
        {onRetry && (
          <button type="button" onClick={onRetry} className="ml-3 font-bold underline">
            Reintentar
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
      <h3 className="text-base font-bold text-gray-800 mb-4">Últimos Registros</h3>
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-gray-200 text-[10px] font-bold text-gray-400 uppercase tracking-wider">
              <th className="pb-3 w-1/4">TIPO</th>
              <th className="pb-3 w-1/3">NOMBRE</th>
              <th className="pb-3 w-1/4">FECHA</th>
              <th className="pb-3 text-right">ESTADO</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 text-xs">
            {records.length === 0 ? (
              <tr>
                <td colSpan={4} className="py-4 text-center text-gray-400 font-medium">
                  No hay productos registrados en el sistema.
                </td>
              </tr>
            ) : (
              records.map((item) => {
                const productType = getProductType(item.name);
                const isActive = item.state === ACTIVE_STATE;

                return (
                  <tr key={item.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="py-2.5">
                      <span
                        className={`inline-block px-3 py-1 rounded-md text-[10px] font-bold uppercase ${productType === 'FERTILIZANTE'
                            ? 'bg-[#2d5a27] text-white'
                            : 'bg-[#bef264] text-[#1a380e]'
                          }`}
                      >
                        {productType}
                      </span>
                    </td>
                    <td className="py-2.5 font-bold text-gray-800">{item.name}</td>
                    <td className="py-2.5 font-bold text-gray-800">{formatDate(item.createdDate ?? undefined)}</td>
                    <td className="py-2.5 text-right">
                      <span
                        className={`inline-block px-4 py-1 rounded-md text-[10px] font-bold uppercase ${isActive ? 'bg-[#bbf7d0] text-[#166534]' : 'bg-[#fca5a5] text-[#991b1b]'
                          }`}
                      >
                        {isActive ? 'ACTIVO' : 'INACTIVO'}
                      </span>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};