import React from 'react';
import { KpiCard } from '../shared/components/KpiCard';
import { RecentTable } from '../shared/components/RecentTable';
import { useProducts } from '../features/products/hooks/useProducts';
import { useSuppliers } from '../features/suppliers/hooks/useSuppliers';
import { Package, Handshake, AlertTriangle, RefreshCw } from 'lucide-react';

export const HomePage = () => {
  const { products, loading: loadingProducts, error: errorProducts, refetch: refetchProducts } = useProducts();
  const { suppliers, loading: loadingSuppliers, refetch: refetchSuppliers } = useSuppliers();

  // 1. Total de Productos
  const totalProductos = products ? products.length : 0;

  // 2. Proveedores activos (proveedores con estado 'A')
  const proveedoresActivos = (suppliers || []).filter(s => s.state === 'A').length;

  // 3. Alerta de Stock Bajo (Productos con cantidad menor a 10)
  const stockBajoCount = (products || []).filter(p => p.quantity < 10).length;

  const handleRefresh = () => {
    refetchProducts();
    refetchSuppliers();
  };

  const isLoading = loadingProducts || loadingSuppliers;

  return (
    <div className="flex bg-[#e5e7eb] min-h-screen font-sans">
      <main className="flex-1 p-8 space-y-6 overflow-y-auto">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Bienvenido a Los Queens Agro S.A.C.</h1>
            <p className="text-xs text-gray-500 font-medium mt-1">Panel de Control Agrícola</p>
          </div>
          <button 
            onClick={handleRefresh}
            className="flex items-center gap-2 bg-white px-3 py-1.5 rounded-lg border text-xs font-semibold hover:bg-gray-50 text-gray-700 shadow-sm cursor-pointer"
          >
            <RefreshCw size={14} className={isLoading ? "animate-spin" : ""} />
            Actualizar
          </button>
        </div>

        {/* Tarjetas KPI */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <KpiCard title="TOTAL PRODUCTOS" count={isLoading ? '...' : totalProductos} icon={Package} iconBg="bg-gray-200" />
          <KpiCard title="PROVEEDORES ACTIVOS" count={isLoading ? '...' : proveedoresActivos} icon={Handshake} iconBg="bg-[#d9f99d]" />
          <KpiCard
            title="ALERTA DE STOCK BAJO"
            count={isLoading ? '...' : stockBajoCount}
            icon={AlertTriangle}
            iconBg="bg-[#fde047]"
            borderColor="border-[#fde047]"
            isAlert={true}
          />
        </div>

        {/* Distribución y Movimientos */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div className="lg:col-span-2 bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <h3 className="text-sm font-bold text-gray-800 mb-4">Distribución de Agroquímicos</h3>
            <div className="space-y-3">
              <div className="flex items-center text-xs font-bold text-gray-700">
                <span className="w-24">Fertilizante</span>
                <div className="flex-1 bg-gray-200 rounded-full h-3 mx-3 overflow-hidden">
                  <div className="bg-[#2d5a27] h-full rounded-full" style={{ width: '45%' }}></div>
                </div>
                <span className="w-12 text-right">45%</span>
              </div>
              <div className="flex items-center text-xs font-bold text-gray-700">
                <span className="w-24">Insecticidas</span>
                <div className="flex-1 bg-gray-200 rounded-full h-3 mx-3 overflow-hidden">
                  <div className="bg-[#a3e635] h-full rounded-full" style={{ width: '35%' }}></div>
                </div>
                <span className="w-12 text-right">35%</span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 flex flex-col justify-between">
            <h3 className="text-sm font-bold text-gray-800 mb-2">Movimientos del mes</h3>
            <div className="space-y-1.5 text-xs font-bold text-gray-700">
              <div>Entradas: 70%</div>
              <div>Salidas: 30%</div>
            </div>
          </div>
        </div>

        {/* Tabla */}
        <RecentTable records={products} loading={loadingProducts} error={errorProducts} />
      </main>
    </div>
  );
};