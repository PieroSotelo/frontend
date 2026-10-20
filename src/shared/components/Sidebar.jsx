import React from 'react';
import { 
  Home, 
  Package, 
  Users, 
  Truck, 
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
    { label: 'Ventas', icon: TrendingUp, view: 'sales' },
    { label: 'Movimiento de Stock', icon: ArrowLeftRight, view: 'stock_movement' },
    { label: 'Stock', icon: Boxes, view: 'stock' },
  ];

  return (
    <aside className="w-64 bg-[#213a17] text-white flex flex-col justify-between p-4 min-h-screen flex-shrink-0">
      <div>
        {/* Encabezado Logo / Título */}
        <div className="flex items-center gap-3 pb-4 mb-6 border-b border-white/20">
          <div className="w-9 h-9 bg-[#86efac] rounded flex items-center justify-center font-bold text-[#213a17] text-xs">
            LQA
          </div>
          <div>
            <p className="text-[10px] text-gray-300 uppercase tracking-widest font-semibold">PANEL PRINCIPAL</p>
            <h1 className="text-sm font-bold leading-tight">Los Queens Agro</h1>
          </div>
        </div>

        {/* Menú de Navegación */}
        <nav className="space-y-1">
          {menuItems.map((item, index) => {
            const Icon = item.icon;
            const isActive = activeView === item.view;
            return (
              <button
                key={index}
                onClick={() => onNavigate(item.view)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[#609b2e] text-white shadow'
                    : 'text-gray-200 hover:bg-white/10'
                }`}
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Botón Cerrar Sesión */}
      <div className="pt-4 border-t border-white/20">
        <button className="flex items-center gap-2 text-red-400 hover:text-red-300 text-xs font-semibold px-2 py-2 w-full transition-colors cursor-pointer">
          <LogOut size={18} />
          <span>Cerrar Sesión</span>
        </button>
      </div>
    </aside>
  );
};