import React, { useState } from 'react';
import { Sidebar } from '../shared/components/Sidebar';
import { HomePage } from './HomePage';
import { ProductsPage } from '../features/products/pages/ProductsPage';
import { CustomersPage } from '../features/customers/pages/CustomersPage';
import { SuppliersPage } from '../features/suppliers/pages/SuppliersPage';
import { WarehousesPage } from '../features/warehouses/pages/WarehousesPage';
import { SalesPage } from '../features/sales/pages/SalesPage';
import { StockPage } from '../features/stock/pages/StockPage';
import { StockMovementsPage } from '../features/stock-movements/pages/StockMovementsPage';

const availableViews = [
  'home',
  'products',
  'persons',
  'suppliers',
  'warehouses',
  'sales',
  'stock',
  'stock_movement',
];

function App() {
  const [currentView, setCurrentView] = useState('home');

  return (
    <div className="flex h-screen w-screen flex-col-reverse overflow-hidden bg-[#e5e7eb] md:flex-row">
      {/* Sidebar fijo a la izquierda */}
      <Sidebar activeView={currentView} onNavigate={setCurrentView} />

      {/* Área del contenido principal responsiva */}
      <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-y-auto">
        {currentView === 'home' && <HomePage />}
        {currentView === 'products' && <ProductsPage />}
        {currentView === 'persons' && <CustomersPage />}
        {currentView === 'suppliers' && <SuppliersPage />}
        {currentView === 'warehouses' && <WarehousesPage />}
        {currentView === 'sales' && <SalesPage />}
        {currentView === 'stock' && <StockPage />}
        {currentView === 'stock_movement' && <StockMovementsPage />}
        {!availableViews.includes(currentView) && (
          <section className="m-6 rounded-xl border border-gray-200 bg-white p-8 text-center shadow-sm" role="status">
            <h2 className="text-lg font-bold text-gray-800">Vista no encontrada</h2>
            <p className="mt-2 text-sm text-gray-500">
              La sección seleccionada no existe. Elige otra opción del menú.
            </p>
          </section>
        )}
      </div>
    </div>
  );
}

export default App;