import React, { useEffect, useState } from 'react';
import { Sidebar } from '../shared/components/Sidebar';
import { HomePage } from './HomePage';
import { ProductsPage } from '../features/products/pages/ProductsPage';
import { CustomersPage } from '../features/customers/pages/CustomersPage';
import { SuppliersPage } from '../features/suppliers/pages/SuppliersPage';
import { WarehousesPage } from '../features/warehouses/pages/WarehousesPage';
import { SalesPage } from '../features/sales/pages/SalesPage';
import { StockPage } from '../features/stock/pages/StockPage';
import { StockMovementsPage } from '../features/stock-movements/pages/StockMovementsPage';
import { appRoutes, getViewFromPath } from './routes';
/** @typedef {import('./routes').AppView} AppView */

/** @returns {import('react').ReactElement} */
function App() {
  const [currentView, setCurrentView] = useState(() => getViewFromPath(window.location.pathname));

  useEffect(() => {
    const handlePopState = () => setCurrentView(getViewFromPath(window.location.pathname));
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  /** @param {AppView} view */
  const navigateToView = (view) => {
    const path = appRoutes[view];
    if (!path) return;
    if (window.location.pathname !== path) window.history.pushState({}, '', path);
    setCurrentView(view);
  };

  return (
    <div className="flex h-screen w-screen flex-col-reverse overflow-hidden bg-[#e5e7eb] md:flex-row">
      {/* Sidebar fijo a la izquierda */}
      <Sidebar activeView={currentView} onNavigate={navigateToView} />

      {/* Área del contenido principal responsiva */}
      <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-y-auto">
        {currentView === 'home' && <HomePage />}
        {currentView === 'products' && <ProductsPage />}
        {currentView === 'persons' && <CustomersPage />}
        {currentView === 'suppliers' && <SuppliersPage />}
        {currentView === 'warehouses' && <WarehousesPage />}
        {currentView === 'sales' && <SalesPage />}
        {currentView === 'stock' && <StockPage />}
        {currentView === 'stockMovements' && <StockMovementsPage />}
        {!currentView && (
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