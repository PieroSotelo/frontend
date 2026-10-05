import React from 'react';
import { Home, Package, Users, Truck, TrendingUp, ArrowLeftRight, Boxes, LogOut} from 'lucide-react';

export const Sidebar = () => {
    const menuItems = [
        { label: 'Inicio', icon: Home, active: true },
        { label: 'Productos', icon: Package },
        { label: 'Personas', icon: Users },
        { label: 'Proveedores', icon: Truck },
        { label: 'Ventas', icon: TrendingUp },
        { label: 'Movimiento de Stock', icon: ArrowLeftRight },
        { label: 'Stock', icon: Boxes },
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
                        return (
                            <button
                            key={index}
                            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-semibold transition-colors ${
                                item.active ? 'bg-[#609b2e] text-white shadow' : 'text-gray-200 hover:bg-white/10'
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
              <button className="flex items-center gap-2 text-red-400 hover:text-red-300 text-xs font-semibold px-2 py-2 w-full transition-colors">
                <LogOut size={18} />
                <span>Cerrar Sesión</span>
              </button>
            </div>
        </aside> 
    );
};