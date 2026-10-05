import React from 'react';
import { Sidebar } from '../components/Sidebar';
import { KpiCard } from '../components/KpiCard';
import { RecentTable } from '../components/RecentTable';
import { Package, Handshake, AlertTriangle } from 'lucide-react';

export const HomePage = () => {
  return (
    <div className="flex bg-[#e5e7eb] min-h-screen font-sans">
      {/* Sidebar Lateral */}
      <Sidebar />

      {/* Contenido Principal */}
      <main className="flex-1 p-8 space-y-6 overflow-y-auto">
        {/* Header Superior */}
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Bienvenido a Los Queens Agro S.A.C.</h1>
          <p className="text-xs text-gray-500 font-medium mt-1">Panel de Control Agrícola</p>
        </div>

        {/* Tarjetas KPI */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <KpiCard title="TOTAL PRODUCTOS" count="8" icon={Package} iconBg="bg-gray-200" />
          <KpiCard title="PROVEEDORES ACTIVOS" count="5" icon={Handshake} iconBg="bg-[#d9f99d]" />
          <KpiCard
            title="ALERTA DE STOCK BAJO"
            count="2"
            icon={AlertTriangle}
            iconBg="bg-[#fde047]"
            borderColor="border-[#fde047]"
            isAlert={true}
          />
        </div>

        {/* Sección Gráficos e Información */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* Distribución de Agroquímicos */}
          <div className="lg:col-span-2 bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <h3 className="text-sm font-bold text-gray-800 mb-4">Distribución de Agroquímicos</h3>
            <div className="flex items-center gap-4 text-xs font-semibold text-gray-600 mb-6">
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 bg-[#2d5a27] rounded-sm"></span>Fertilizante
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 bg-[#a3e635] rounded-sm"></span>Insecticidas
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 bg-gray-400 rounded-sm"></span>Fungicidas
              </span>
            </div>

            <div className="space-y-3">
              <div className="flex items-center text-xs font-bold text-gray-700">
                <span className="w-24">Fertilizante</span>
                <div className="flex-1 bg-gray-200 rounded-full h-3 mx-3 overflow-hidden">
                  <div className="bg-[#2d5a27] h-full rounded-full" style={{ width: '5%' }}></div>
                </div>
                <span className="w-12 text-right">5% (5)</span>
              </div>

              <div className="flex items-center text-xs font-bold text-gray-700">
                <span className="w-24">Insecticidas</span>
                <div className="flex-1 bg-gray-200 rounded-full h-3 mx-3 overflow-hidden">
                  <div className="bg-[#a3e635] h-full rounded-full" style={{ width: '3%' }}></div>
                </div>
                <span className="w-12 text-right">3% (3)</span>
              </div>

              <div className="flex items-center text-xs font-bold text-gray-700">
                <span className="w-24">Fungicidas</span>
                <div className="flex-1 bg-gray-200 rounded-full h-3 mx-3 overflow-hidden">
                  <div className="bg-gray-400 h-full rounded-full" style={{ width: '0%' }}></div>
                </div>
                <span className="w-12 text-right">0% (0)</span>
              </div>
            </div>
          </div>

          {/* Movimientos del Mes */}
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 flex flex-col justify-between">
            <h3 className="text-sm font-bold text-gray-800 mb-2">Movimientos del mes</h3>
            <div className="flex items-center gap-4 my-auto">
              <div className="relative w-28 h-28 flex-shrink-0">
                <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                  <path
                    className="text-gray-100"
                    strokeWidth="4"
                    stroke="currentColor"
                    fill="none"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  />
                  <path
                    className="text-[#a3e635]"
                    strokeDasharray="70, 100"
                    strokeWidth="4"
                    strokeLinecap="round"
                    stroke="currentColor"
                    fill="none"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  />
                  <path
                    className="text-[#2d5a27]"
                    strokeDasharray="30, 100"
                    strokeDashoffset="-70"
                    strokeWidth="4"
                    strokeLinecap="round"
                    stroke="currentColor"
                    fill="none"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  />
                </svg>
              </div>

              <div className="space-y-1.5 text-xs font-bold text-gray-700">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 bg-[#a3e635] rounded-sm"></span> Entradas: 70%
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 bg-[#2d5a27] rounded-sm"></span> Salidas: 30%
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 bg-amber-300 rounded-sm"></span> Transferencia: 0%
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 bg-blue-400 rounded-sm"></span> Devoluciones: 0%
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Tabla de registros */}
        <RecentTable />
      </main>
    </div>
  );
};