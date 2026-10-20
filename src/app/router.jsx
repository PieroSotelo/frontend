import React, { useState } from 'react';
import { Sidebar } from '../shared/components/Sidebar';
import { HomePage } from './HomePage';
import { ProductsPage } from '../features/products/pages/ProductsPage';
import { CustomersPage } from '../features/customers/pages/CustomersPage';
import { SuppliersPage } from '../features/suppliers/pages/SuppliersPage';

function App() {
  const [currentView, setCurrentView] = useState('home');

  return (
    <div className="flex h-screen w-screen bg-[#e5e7eb] overflow-hidden">
      {/* Sidebar fijo a la izquierda */}
      <Sidebar activeView={currentView} onNavigate={setCurrentView} />

      {/* Área del contenido principal responsiva */}
      <div className="flex-1 flex flex-col min-w-0 h-full overflow-y-auto">
        {currentView === 'home' && <HomePage />}
        {currentView === 'products' && <ProductsPage />}
        {currentView === 'persons' && <CustomersPage />}
        {currentView === 'suppliers' && <SuppliersPage />}
      </div>
    </div>
  );
}

export default App;