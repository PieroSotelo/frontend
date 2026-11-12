import React, { useState } from 'react';
import { ProductModal } from '../components/ProductModal';
import { useProducts } from '../hooks/useProducts';
import { Search, Plus } from 'lucide-react';

export const ProductsPage = () => {
  const {
    products,
    loading,
    error,
    refetch,
    createProduct,
    updateProduct,
    deleteProduct,
    restoreProduct,
  } = useProducts();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('Todos');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);

  const filteredProducts = (products || []).filter((item) => {
    const matchesSearch =
      item.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.mediaUnit?.toLowerCase().includes(searchTerm.toLowerCase());

    const isActive = item.state === 'A';
    const matchesStatus =
      statusFilter === 'Todos' ||
      (statusFilter === 'Activo' && isActive) ||
      (statusFilter === 'Inactivo' && !isActive);

    return matchesSearch && matchesStatus;
  });

  const handleOpenCreate = () => {
    setEditingProduct(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (product) => {
    setEditingProduct(product);
    setIsModalOpen(true);
  };

  const handleSaveProduct = async (payload) => {
    try {
      if (editingProduct) {
        await updateProduct(editingProduct.id || editingProduct._id, payload);
      } else {
        await createProduct(payload);
      }
      setIsModalOpen(false);
      refetch();
    } catch (err) {
      console.error('Error detallado del backend:', err.response?.data || err.message);
      const serverMessage = err.response?.data?.message || err.response?.data || err.message;
      alert(`Error al guardar en el servidor: ${JSON.stringify(serverMessage)}`);
    }
  };

  const handleDeleteOrToggle = async (product) => {
    try {
      if (product.state === 'A') {
        await deleteProduct(product.id);
      } else {
        await restoreProduct(product.id);
      }
      await refetch();
    } catch (err) {
      console.error('Error al cambiar el estado del producto:', err);
    }
  };

  return (
    <main className="p-6 md:p-8 space-y-6 w-full max-w-full">
      {/* Banner */}
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
        <span className="inline-block px-3 py-1 bg-[#86efac]/40 text-[#1f3814] text-[10px] font-extrabold uppercase rounded-full mb-2">
          MÓDULO ACTIVO
        </span>
        <h1 className="text-xl font-bold text-gray-900">Módulo de Productos</h1>
        <p className="text-xs text-gray-500 mt-1 font-medium">
          Gestión y administración del catálogo y registros de la empresa
        </p>
      </div>

      {/* Tabla CRUD */}
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 space-y-4">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <h2 className="text-base font-bold text-gray-800">Gestión de Productos</h2>
          <button
            onClick={handleOpenCreate}
            className="flex items-center gap-2 bg-[#6366f1] text-white px-4 py-2 rounded-lg text-xs font-bold hover:bg-[#4f46e5] transition-colors shadow-sm cursor-pointer"
          >
            <Plus size={16} />
            NUEVO PRODUCTO
          </button>
        </div>

        {/* Buscador y Filtro */}
        <div className="flex flex-col sm:flex-row gap-4 justify-between bg-gray-50 p-3 rounded-xl border border-gray-100">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-3 top-2.5 text-gray-400" />
            <input
              type="text"
              placeholder="Buscar por nombre, descripción, unidad..."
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
                <th className="py-3 px-3">CATEGORÍA</th>
                <th className="py-3 px-3">PROVEEDOR</th>
                <th className="py-3 px-3">NOMBRE</th>
                <th className="py-3 px-3">DESCRIPCIÓN</th>
                <th className="py-3 px-3">UNIDAD</th>
                <th className="py-3 px-3">PRECIO</th>
                <th className="py-3 px-3">EXISTENCIAS</th>
                <th className="py-3 px-3">VENCIMIENTO</th>
                <th className="py-3 px-3">ESTADO</th>
                <th className="py-3 px-3 text-center">ACCIONES</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-xs">
              {loading ? (
                <tr>
                  <td colSpan="11" className="py-8 text-center text-gray-400 font-medium">
                    Cargando productos desde Kubernetes...
                  </td>
                </tr>
              ) : error ? (
                <tr>
                  <td colSpan="11" className="py-8 text-center text-red-600 font-medium">
                    {error}{' '}
                    <button onClick={refetch} className="font-bold underline">
                      Reintentar
                    </button>
                  </td>
                </tr>
              ) : filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan="11" className="py-8 text-center text-gray-400 font-medium">
                    No se encontraron productos registrados.
                  </td>
                </tr>
              ) : (
                filteredProducts.map((item, index) => {
                  const isActive = item.state === 'A';
                  return (
                    <tr key={item.id} className="hover:bg-gray-50/50 transition-colors">
                      <td className="py-3 px-3 font-semibold text-gray-500">{index + 1}</td>
                      <td className="py-3 px-3 font-bold text-gray-700">{item.categoryId ?? '-'}</td>
                      <td className="py-3 px-3 font-bold text-gray-700">{item.supplierId ?? '-'}</td>
                      <td className="py-3 px-3 font-bold text-gray-900">{item.name}</td>
                      <td className="py-3 px-3 text-gray-500 max-w-xs truncate">{item.description}</td>
                      <td className="py-3 px-3 font-semibold text-gray-700">{item.mediaUnit}</td>
                      <td className="py-3 px-3 font-bold text-gray-900">
                        {Number(item.unitPrice).toFixed(2)}
                      </td>
                      <td className="py-3 px-3 font-bold text-gray-800">{item.quantity}</td>
                      <td className="py-3 px-3 font-semibold text-gray-600">
                        {item.expirationDate ? item.expirationDate.split('T')[0] : '-'}
                      </td>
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
        <ProductModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onSave={handleSaveProduct}
          productToEdit={editingProduct}
        />
      )}
    </main>
  );
};