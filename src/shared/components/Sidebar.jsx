import React from 'react';
import { 
  Home, 
  Package, 
  Users, 
  Truck, 
  Warehouse,
  TrendingUp, 
  ArrowLeftRight, 
  Boxes
} from 'lucide-react';
import { appRoutes } from '../../app/routes';
/** @typedef {import('../../app/routes').AppView} AppView */

/**
 * @param {{activeView: AppView | null, onNavigate: (view: AppView) => void}} props
 */
export const Sidebar = ({ activeView, onNavigate }) => {
  /** @type {Array<{label: string, icon: import('lucide-react').LucideIcon, view: AppView}>} */
  const menuItems = [
    { label: 'Inicio', icon: Home, view: 'home' },
    { label: 'Productos', icon: Package, view: 'products' },
    { label: 'Personas', icon: Users, view: 'persons' },
    { label: 'Proveedores', icon: Truck, view: 'suppliers' },
    { label: 'Almacenes', icon: Warehouse, view: 'warehouses' },
    { label: 'Ventas', icon: TrendingUp, view: 'sales' },
    { label: 'Movimiento de Stock', icon: ArrowLeftRight, view: 'stock_movement' },
    { label: 'Stock', icon: Boxes, view: 'stock' },
  ];

  return (
    <aside className="w-full shrink-0 bg-[#213a17] p-2 text-white md:w-16 md:p-3 lg:w-64 lg:p-4">
      <div>
        {/* Encabezado Logo / Título */}
        <div className="mb-2 hidden items-center justify-center gap-3 border-b border-white/20 pb-4 lg:mb-6 lg:flex lg:justify-start">
          <div className="w-9 h-9 bg-[#86efac] rounded flex items-center justify-center font-bold text-[#213a17] text-xs">
            LQA
          </div>
          <div className="hidden lg:block">
            <p className="text-[10px] text-gray-300 uppercase tracking-widest font-semibold">PANEL PRINCIPAL</p>
            <h1 className="text-sm font-bold leading-tight">Los Queens Agro</h1>
          </div>
        </div>

        {/* Menú de Navegación */}
        <nav aria-label="Navegación principal" className="flex gap-1 overflow-x-auto md:flex-col md:space-y-1 md:overflow-visible">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.view;
            return (
              <a
                key={item.view}
                href={appRoutes[item.view]}
                onClick={(event) => {
                  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
                  event.preventDefault();
                  onNavigate(item.view);
                }}
                title={item.label}
                aria-current={isActive ? 'page' : undefined}
                aria-label={item.label}
                className={`flex min-w-[4.5rem] flex-col items-center justify-center gap-1 rounded-lg px-2 py-2 text-[10px] font-semibold outline-none transition-colors focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#86efac] md:min-w-0 md:flex-row md:gap-3 md:py-2.5 md:text-xs lg:justify-start lg:px-3 ${
                  isActive
                    ? 'bg-[#609b2e] text-white shadow'
                    : 'text-gray-200 hover:bg-white/10'
                }`}
              >
                <Icon size={18} />
                <span className="whitespace-nowrap md:hidden lg:inline">{item.label}</span>
              </a>
            );
          })}
        </nav>
      </div>

    </aside>
  );
};