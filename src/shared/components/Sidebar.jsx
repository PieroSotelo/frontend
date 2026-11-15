import React from 'react';
import { 
  Home, 
  Package, 
  Users, 
  Truck, 
  Warehouse,
  TrendingUp, 
  ArrowLeftRight, 
  Boxes, 
  LogOut 
} from 'lucide-react';

export const Sidebar = ({ activeView, onNavigate }) => {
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
    <aside className="w-16 shrink-0 bg-[#213a17] p-2 text-white sm:w-20 sm:p-3 lg:w-64 lg:p-4">
      <div>
        {/* Encabezado Logo / Título */}
        <div className="mb-6 flex items-center justify-center gap-3 border-b border-white/20 pb-4 lg:justify-start">
          <div className="w-9 h-9 bg-[#86efac] rounded flex items-center justify-center font-bold text-[#213a17] text-xs">
            LQA
          </div>
          <div className="hidden lg:block">
            <p className="text-[10px] text-gray-300 uppercase tracking-widest font-semibold">PANEL PRINCIPAL</p>
            <h1 className="text-sm font-bold leading-tight">Los Queens Agro</h1>
          </div>
        </div>

        {/* Menú de Navegación */}
        <nav className="space-y-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.view;
            return (
              <button
                key={item.view}
                onClick={() => onNavigate(item.view)}
                aria-label={item.label}
                title={item.label}
                className={`flex w-full cursor-pointer items-center justify-center gap-3 rounded-lg px-2 py-2.5 text-xs font-semibold transition-colors lg:justify-start lg:px-3 ${
                  isActive
                    ? 'bg-[#609b2e] text-white shadow'
                    : 'text-gray-200 hover:bg-white/10'
                }`}
              >
                <Icon size={18} />
                <span className="hidden lg:inline">{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Botón Cerrar Sesión */}
      <div className="pt-4 border-t border-white/20">
        <button aria-label="Cerrar sesión" title="Cerrar sesión" className="flex w-full cursor-pointer items-center justify-center gap-2 px-2 py-2 text-xs font-semibold text-red-400 transition-colors hover:text-red-300 lg:justify-start">
          <LogOut size={18} />
          <span className="hidden lg:inline">Cerrar Sesión</span>
        </button>
      </div>
    </aside>
  );
};