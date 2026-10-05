import React from 'react';

export const RecentTable = () => {
  const records = [
    { type: 'INSECTICIDA', name: 'Karate Zeon', date: '18 Jun 2026', status: 'INACTIVO' },
    { type: 'INSECTICIDA', name: 'Lorsban 48 EC', date: '18 Jun 2026', status: 'ACTIVO' },
    { type: 'FERTILIZANTE', name: 'Urea 46% N', date: '18 Jun 2026', status: 'INACTIVO' },
    { type: 'INSECTICIDA', name: 'Engeo', date: '18 Jun 2026', status: 'ACTIVO' },
    { type: 'FERTILIZANTE', name: 'Nitrato de Amonio', date: '18 Jun 2026', status: 'INACTIVO' },
    { type: 'FERTILIZANTE', name: 'Sulfato de Amonio', date: '18 Jun 2026', status: 'ACTIVO' },
    { type: 'FERTILIZANTE', name: 'Cloruro de Potasio', date: '18 Jun 2026', status: 'INACTIVO' },
    { type: 'FERTILIZANTE', name: 'Fosfato Diamónico', date: '18 Jun 2026', status: 'ACTIVO' },
  ];

  return (
    <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
      <h3 className="text-base font-bold text-gray-800 mb-4">Últimos Registros</h3>
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-gray-200 text-[10px] font-bold text-gray-400 uppercase tracking-wider">
              <th className="pb-3 w-1/4">TIPO</th>
              <th className="pb-3 w-1/3">NOMBRE</th>
              <th className="pb-3 w-1/4">FECHA</th>
              <th className="pb-3 text-right">ESTADO</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 text-xs">
            {records.map((item, idx) => (
              <tr key={idx} className="hover:bg-gray-50/50 transition-colors">
                <td className="py-2.5">
                  <span
                    className={`inline-block px-3 py-1 rounded-md text-[10px] font-bold uppercase ${
                      item.type === 'INSECTICIDA'
                        ? 'bg-[#bef264] text-[#1a380e]'
                        : 'bg-[#2d5a27] text-white'
                    }`}
                  >
                    {item.type}
                  </span>
                </td>
                <td className="py-2.5 font-bold text-gray-800">{item.name}</td>
                <td className="py-2.5 font-bold text-gray-800">{item.date}</td>
                <td className="py-2.5 text-right">
                  <span
                    className={`inline-block px-4 py-1 rounded-md text-[10px] font-bold uppercase ${
                      item.status === 'ACTIVO'
                        ? 'bg-[#bbf7d0] text-[#166534]'
                        : 'bg-[#fca5a5] text-[#991b1b]'
                    }`}
                  >
                    {item.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};