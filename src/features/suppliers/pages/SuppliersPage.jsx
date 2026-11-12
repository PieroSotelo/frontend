import React, { useState } from 'react';
import { SupplierModal } from '../components/SupplierModal';
import { useSuppliers } from '../hooks/useSuppliers';
import { Search, Plus } from 'lucide-react';

export const SuppliersPage = () => {
  const {
    suppliers,
    loading,
    error,
    refetch,
    createSupplier,
    updateSupplier,
    deleteSupplier,
    restoreSupplier,
  } = useSuppliers();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('Todos');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSupplier, setEditingSupplier] = useState(null);

  const filteredSuppliers = (suppliers || []).filter((item) => {
    const term = searchTerm.toLowerCase();
    const matchesSearch =
      item.commercialName?.toLowerCase().includes(term) ||
      item.ruc?.toLowerCase().includes(term) ||
      item.email?.toLowerCase().includes(term);

    const isActive = item.state === 'A';
    const matchesStatus =
      statusFilter === 'Todos' ||
      (statusFilter === 'Activo' && isActive) ||
      (statusFilter === 'Inactivo' && !isActive);

    return matchesSearch && matchesStatus;
  });

  const handleOpenCreate = () => {
    setEditingSupplier(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (supplier) => {
    setEditingSupplier(supplier);
    setIsModalOpen(true);
  };

  const handleSaveSupplier = async (payload) => {
    try {
      if (editingSupplier) {
        await updateSupplier(editingSupplier.id || editingSupplier._id, payload);
      } else {
        await createSupplier(payload);
      }
      setIsModalOpen(false);
      await refetch();
    } catch (err) {
      console.error('Error detallado del backend:', err.response?.data || err.message);
      const serverMessage = err.response?.data?.message || err.response?.data || err.message;
      alert(`Error al guardar en el servidor: ${JSON.stringify(serverMessage)}`);
    }
  };

  const handleDeleteOrToggle = async (supplier) => {
    try {
      if (supplier.state === 'A') {
        await deleteSupplier(supplier.id || supplier._id);
      } else {
        await restoreSupplier(supplier.id || supplier._id);
      }
      await refetch();
    } catch (err) {
      console.error('Error al cambiar el estado del proveedor:', err);
    }
  };

  return (
    <main className="p-6 md:p-8 space-y-6 w-full max-w-full">
      {/* Banner */}
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
        <span className="inline-block px-3 py-1 bg-[#86efac]/40 text-[#1f3814] text-[10px] font-extrabold uppercase rounded-full mb-2">
          MÓDULO ACTIVO
        </span>
        <h1 className="text-xl font-bold text-gray-900">Módulo de Proveedores</h1>
        <p className="text-xs text-gray-500 mt-1 font-medium">
          Gestión y administración de los proveedores de la empresa
        </p>
      </div>

      {/* Tabla CRUD */}
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 space-y-4">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <h2 className="text-base font-bold text-gray-800">Gestión de Proveedores</h2>
          <button
            onClick={handleOpenCreate}
            className="flex items-center gap-2 bg-[#6366f1] text-white px-4 py-2 rounded-lg text-xs font-bold hover:bg-[#4f46e5] transition-colors shadow-sm cursor-pointer"
          >
            <Plus size={16} />
            NUEVO PROVEEDOR
          </button>
        </div>

        {/* Buscador y Filtro */}
        <div className="flex flex-col sm:flex-row gap-4 justify-between bg-gray-50 p-3 rounded-xl border border-gray-100">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-3 top-2.5 text-gray-400" />
            <input
              type="text"
              placeholder="Buscar por nombre, RUC, email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-white pl-9 pr-4 py-2 rounded-lg text-xs border border-gray-200 focus:outline-none focus:border-[#609b2e]"
            />
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-gray-500">Estado:</span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-white text-xs py-2 px-3 rounded-lg border border-gray-200 font-semibold focus:outline-none focus:border-[#609b2e]"
            >
              <option value="Todos">Todos</option>
              <option value="Activo">Activo</option>
              <option value="Inactivo">Inactivo</option>
            </select>
          </div>
        </div>

        {/* Tabla Responsiva */}
        <div className="overflow-x-auto w-full border border-gray-100 rounded-lg">
          <table className="w-full text-left border-collapse min-w-[900px]">
            <thead>
              <tr className="bg-gray-50/50 border-b border-gray-200 text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                <th className="py-3 px-3">IDENTIFICACIÓN</th>
                <th className="py-3 px-3">NOMBRE COMERCIAL</th>
                <th className="py-3 px-3">RUC</th>
                <th className="py-3 px-3">TELÉFONO</th>
                <th className="py-3 px-3">EMAIL</th>
                <th className="py-3 px-3">DIRECCIÓN</th>
                <th className="py-3 px-3">ESTADO</th>
                <th className="py-3 px-3 text-center">ACCIONES</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-xs">
              {loading ? (
                <tr>
                  <td colSpan="8" className="py-8 text-center text-gray-400 font-medium">
                    Cargando proveedores...
                  </td>
                </tr>
              ) : error ? (
                <tr>
                  <td colSpan="8" className="py-8 text-center text-red-600 font-medium">
                    {error}{' '}
                    <button onClick={refetch} className="font-bold underline">
                      Reintentar
                    </button>
                  </td>
                </tr>
              ) : filteredSuppliers.length === 0 ? (
                <tr>
                  <td colSpan="8" className="py-8 text-center text-gray-400 font-medium">
                    No se encontraron proveedores registrados.
                  </td>
                </tr>
              ) : (
                filteredSuppliers.map((item, index) => {
                  const isActive = item.state === 'A';
                  return (
                    <tr key={item.id || item._id} className="hover:bg-gray-50/50 transition-colors">
                      <td className="py-3 px-3 font-semibold text-gray-500">{index + 1}</td>
                      <td className="py-3 px-3 font-bold text-gray-900">{item.commercialName}</td>
                      <td className="py-3 px-3 font-semibold text-gray-700">{item.ruc}</td>
                      <td className="py-3 px-3 text-gray-700">{item.phone}</td>
                      <td className="py-3 px-3 text-gray-500">{item.email}</td>
                      <td className="py-3 px-3 text-gray-500 truncate max-w-xs">{item.address}</td>
                      <td className="py-3 px-3">
                        <span
                          className={`inline-block px-3 py-1 rounded-full text-[10px] font-bold uppercase ${
                            isActive ? 'bg-[#bbf7d0] text-[#166534]' : 'bg-[#fca5a5] text-[#991b1b]'
                          }`}
                        >
                          {isActive ? 'ACTIVO' : 'INACTIVO'}
                        </span>
                      </td>
                      <td className="py-3 px-3">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            onClick={() => handleOpenEdit(item)}
                            className="px-2.5 py-1 bg-[#facc15] hover:bg-[#eab308] text-gray-900 font-bold text-[10px] rounded transition-colors"
                          >
                            Editar
                          </button>
                          <button
                            onClick={() => handleDeleteOrToggle(item)}
                            className={`px-2.5 py-1 font-bold text-[10px] text-white rounded transition-colors ${
                              isActive
                                ? 'bg-[#ef4444] hover:bg-[#dc2626]'
                                : 'bg-[#22c55e] hover:bg-[#16a34a]'
                            }`}
                          >
                            {isActive ? 'Eliminar' : 'Reactivar'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && (
        <SupplierModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onSave={handleSaveSupplier}
          supplierToEdit={editingSupplier}
        />
      )}
    </main>
  );
};
