import React, { useState } from 'react';
import { ProductModal } from '../components/ProductModal';
import { ProductAnalyticsDashboard } from '../components/ProductAnalyticsDashboard';
import { useProducts } from '../hooks/useProducts';
import { Search, Plus } from 'lucide-react';
import { getApiErrorMessage } from '../../../shared/api/getApiErrorMessage';
import { ACTIVE_STATE } from '../../../shared/constants/domain';
import { formatCurrency, formatDateUTC } from '../../../shared/utils/formatters';
import { usePagination, DEFAULT_PAGE_SIZE } from '../../../shared/hooks/usePagination';
import { OperationNotice } from '../../../shared/components/OperationNotice';
import { PaginationControls } from '../../../shared/components/PaginationControls';
import {
  activateActionButtonClass,
  deactivateActionButtonClass,
  editActionButtonClass,
  entityStatusClasses,
  filterInputWithIconClass,
  filterSelectClass,
  primaryActionButtonClass,
} from '../../../shared/styles/controlClasses';
import { filterProducts } from '../utils/productFilters';
/** @typedef {import('../../../shared/types/api').Product} Product */
/** @typedef {import('../../../shared/types/api').ProductPayload} ProductPayload */
/** @typedef {import('../utils/productFilters').ProductStatusFilter} ProductStatusFilter */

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
  const [statusFilter, setStatusFilter] = useState(/** @type {ProductStatusFilter} */ ('Todos'));
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(/** @type {Product | null} */ (null));
  const [operationNotice, setOperationNotice] = useState(
    /** @type {import('../../../shared/components/OperationNotice').OperationNoticeState | null} */ (null),
  );
  const [analyticsRefreshKey, setAnalyticsRefreshKey] = useState(0);

  const filteredProducts = filterProducts(products, searchTerm, statusFilter);
  const {
    pageItems: pageProducts,
    currentPage,
    totalPages,
    totalItems,
    startIndex,
    setPage,
  } = usePagination(filteredProducts, JSON.stringify([searchTerm, statusFilter]));

  const handleOpenCreate = () => {
    setOperationNotice(null);
    setEditingProduct(null);
    setIsModalOpen(true);
  };

  /** @param {Product} product */
  const handleOpenEdit = (product) => {
    setOperationNotice(null);
    setEditingProduct(product);
    setIsModalOpen(true);
  };

  const handleCancelModal = () => {
    const actionLabel = editingProduct ? 'Edición' : 'Registro';
    setIsModalOpen(false);
    setEditingProduct(null);
    setOperationNotice({
      tone: 'info',
      message: `${actionLabel} de producto cancelado. No se guardaron cambios.`,
    });
  };

  /** @param {ProductPayload} payload */
  const handleSaveProduct = async (payload) => {
    setOperationNotice(null);
    try {
      if (editingProduct) {
        const id = editingProduct.id ?? editingProduct._id;
        if (id === undefined) throw new Error('No se puede actualizar un producto sin identificador.');
        await updateProduct(id, payload);
      } else {
        await createProduct(payload);
      }

      setIsModalOpen(false);
      const refreshed = await refetch();
      setAnalyticsRefreshKey((key) => key + 1);
      setOperationNotice({
        tone: 'success',
        message: refreshed
          ? `Producto ${editingProduct ? 'actualizado' : 'creado'} correctamente.`
          : 'Producto guardado, pero no se pudo actualizar la lista. Reintenta la carga.',
      });
    } catch (saveError) {
      console.error('Error al guardar producto:', saveError);
      throw saveError;
    }
  };

  /** @param {Product} product */
  const handleDeleteOrToggle = async (product) => {
    const isActive = product.state === ACTIVE_STATE;
    const productName = product.name || 'este producto';
    if (isActive && !window.confirm(`¿Estás seguro de que deseas desactivar ${productName}?`)) {
      setOperationNotice({
        tone: 'info',
        message: `Desactivación de ${productName} cancelada. No se realizaron cambios.`,
      });
      return;
    }

    setOperationNotice(null);
    try {
      if (isActive) {
        const id = product.id ?? product._id;
        if (id === undefined) throw new Error('No se puede cambiar el estado de un producto sin identificador.');
        await deleteProduct(id);
      } else {
        const id = product.id ?? product._id;
        if (id === undefined) throw new Error('No se puede reactivar un producto sin identificador.');
        await restoreProduct(id);
      }
      const refreshed = await refetch();
      setAnalyticsRefreshKey((key) => key + 1);
      setOperationNotice({
        tone: 'success',
        message: refreshed
          ? `Producto ${isActive ? 'desactivado' : 'reactivado'} correctamente.`
          : 'La operación se completó, pero no se pudo actualizar la lista. Reintenta la carga.',
      });
    } catch (error) {
      console.error('Error al cambiar el estado del producto:', error);
      setOperationNotice({
        tone: 'error',
        message: getApiErrorMessage(error, 'No se pudo cambiar el estado del producto.'),
      });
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

      <ProductAnalyticsDashboard products={products || []} refreshKey={analyticsRefreshKey} />

      {/* Tabla CRUD */}
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 space-y-4">
        <OperationNotice notice={operationNotice} />
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <h2 className="text-base font-bold text-gray-800">Gestión de Productos</h2>
          <button
            type="button"
            onClick={handleOpenCreate}
            className={primaryActionButtonClass}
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
              aria-label="Buscar productos"
              type="text"
              placeholder="Buscar por nombre, descripción, unidad..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className={filterInputWithIconClass}
            />
          </div>
          <div className="flex items-center gap-2">
            <label htmlFor="product-status-filter" className="text-xs font-bold text-gray-500">Estado:</label>
            <select
              id="product-status-filter"
              value={statusFilter}
              onChange={(e) => setStatusFilter(/** @type {ProductStatusFilter} */ (e.target.value))}
              className={filterSelectClass}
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
                  <td colSpan={11} className="py-8 text-center text-gray-400 font-medium">
                    Cargando productos...
                  </td>
                </tr>
              ) : error ? (
                <tr>
                  <td colSpan={11} className="py-8 text-center text-red-600 font-medium">
                    {error}{' '}
                    <button type="button" onClick={refetch} className="font-bold underline">
                      Reintentar
                    </button>
                  </td>
                </tr>
              ) : filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan={11} className="py-8 text-center text-gray-400 font-medium">
                    {searchTerm || statusFilter !== 'Todos'
                      ? (
                        <>
                          No hay productos que coincidan con los filtros.
                          <button
                            type="button"
                            onClick={() => {
                              setSearchTerm('');
                              setStatusFilter('Todos');
                            }}
                            className="ml-2 font-bold underline"
                          >
                            Limpiar filtros
                          </button>
                        </>
                      )
                      : 'No hay productos registrados.'}
                  </td>
                </tr>
              ) : (
                pageProducts.map((item, index) => {
                  const isActive = item.state === ACTIVE_STATE;
                  return (
                    <tr key={item.id || item._id || `${item.name || 'product'}-${index}`} className="hover:bg-gray-50/50 transition-colors">
                      <td className="py-3 px-3 font-semibold text-gray-500">{startIndex + index + 1}</td>
                      <td className="py-3 px-3 font-bold text-gray-700">{item.categoryId ?? '-'}</td>
                      <td className="py-3 px-3 font-bold text-gray-700">{item.supplierId ?? '-'}</td>
                      <td className="py-3 px-3 font-bold text-gray-900">{item.name}</td>
                      <td className="py-3 px-3 text-gray-500 max-w-xs truncate">{item.description}</td>
                      <td className="py-3 px-3 font-semibold text-gray-700">{item.mediaUnit}</td>
                      <td className="py-3 px-3 font-bold text-gray-900">
                        {formatCurrency(item.unitPrice)}
                      </td>
                      <td className="py-3 px-3 font-bold text-gray-800">{item.quantity}</td>
                      <td className="py-3 px-3 font-semibold text-gray-600">
                        {formatDateUTC(item.expirationDate)}
                      </td>
                      <td className="py-3 px-3">
                        <span
                          className={`inline-block rounded-full px-3 py-1 text-[10px] font-bold uppercase ${
                            isActive ? entityStatusClasses.active : entityStatusClasses.inactive
                          }`}
                        >
                          {isActive ? 'ACTIVO' : 'INACTIVO'}
                        </span>
                      </td>
                      <td className="py-3 px-3">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            onClick={() => handleOpenEdit(item)}
                            className={editActionButtonClass}
                          >
                            Editar
                          </button>
                          <button
                            onClick={() => handleDeleteOrToggle(item)}
                            className={isActive ? deactivateActionButtonClass : activateActionButtonClass}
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
        <PaginationControls
          currentPage={currentPage}
          totalPages={totalPages}
          totalItems={totalItems}
          startIndex={startIndex}
          pageSize={DEFAULT_PAGE_SIZE}
          onPageChange={setPage}
        />
      </div>

      {isModalOpen && (
        <ProductModal
          isOpen={isModalOpen}
          onClose={handleCancelModal}
          onSave={handleSaveProduct}
          productToEdit={editingProduct}
          key={editingProduct?.id ?? editingProduct?._id ?? 'new'}
        />
      )}
    </main>
  );
};