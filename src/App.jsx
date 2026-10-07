import React, { useState } from 'react';
import { Sidebar } from './components/Sidebar';
import { HomePage } from './pages/HomePage';
import { ProductsPage } from './pages/ProductsPage';

function App() {
  const [currentView, setCurrentView] = useState('products');

  return (
    <div className="flex h-screen w-screen bg-[#e5e7eb] overflow-hidden">
      {/* Sidebar fijo a la izquierda */}
      <Sidebar activeView={currentView} onNavigate={setCurrentView} />

      {/* Área del contenido principal responsiva */}
      <div className="flex-1 flex flex-col min-w-0 h-full overflow-y-auto">
        {currentView === 'home' && <HomePage />}
        {currentView === 'products' && <ProductsPage />}
      </div>
    </div>
  );
}

export default App;