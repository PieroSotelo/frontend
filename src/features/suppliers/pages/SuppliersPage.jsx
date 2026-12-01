import React, { useState } from 'react';
import { SupplierModal } from '../components/SupplierModal';
import { SupplierAnalyticsDashboard } from '../components/SupplierAnalyticsDashboard';
import { useSuppliers } from '../hooks/useSuppliers';
import { Search, Plus } from 'lucide-react';
import { getApiErrorMessage } from '../../../shared/api/getApiErrorMessage';
import { ACTIVE_STATE } from '../../../shared/constants/domain';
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
/** @typedef {import('../../../shared/types/api').Supplier} Supplier */
/** @typedef {import('../../../shared/types/api').SupplierPayload} SupplierPayload */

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
  const [editingSupplier, setEditingSupplier] = useState(/** @type {Supplier | null} */ (null));
  const [operationNotice, setOperationNotice] = useState(
    /** @type {import('../../../shared/components/OperationNotice').OperationNoticeState | null} */ (null),
  );
  const [analyticsRefreshKey, setAnalyticsRefreshKey] = useState(0);

  const filteredSuppliers = (suppliers || []).filter((item) => {
    const term = searchTerm.toLowerCase();
    const matchesSearch =
      item.commercialName?.toLowerCase().includes(term) ||
      item.ruc?.toLowerCase().includes(term) ||
      item.email?.toLowerCase().includes(term);

    const isActive = item.state === ACTIVE_STATE;
    const matchesStatus =
      statusFilter === 'Todos' ||
      (statusFilter === 'Activo' && isActive) ||
      (statusFilter === 'Inactivo' && !isActive);

    return matchesSearch && matchesStatus;
  });
  const {
    pageItems: pageSuppliers,
    currentPage,
    totalPages,
    totalItems,
    startIndex,
    setPage,
  } = usePagination(filteredSuppliers, JSON.stringify([searchTerm, statusFilter]));

  const handleOpenCreate = () => {
    setOperationNotice(null);
    setEditingSupplier(null);
    setIsModalOpen(true);
  };

  /** @param {Supplier} supplier */
  const handleOpenEdit = (supplier) => {
    setOperationNotice(null);
    setEditingSupplier(supplier);
    setIsModalOpen(true);
  };

  const handleCancelModal = () => {
    const actionLabel = editingSupplier ? 'Edición' : 'Registro';
    setIsModalOpen(false);
    setEditingSupplier(null);
    setOperationNotice({
      tone: 'info',
      message: `${actionLabel} de proveedor cancelado. No se guardaron cambios.`,
    });
  };

  /** @param {SupplierPayload} payload */
  const handleSaveSupplier = async (payload) => {
    setOperationNotice(null);
    try {
      if (editingSupplier) {
        const id = editingSupplier.id ?? editingSupplier._id;
        if (id === undefined) throw new Error('No se puede actualizar un proveedor sin identificador.');
        await updateSupplier(id, payload);
      } else {
        await createSupplier(payload);
      }

      setIsModalOpen(false);
      const refreshed = await refetch();
      setAnalyticsRefreshKey((key) => key + 1);
      setOperationNotice({
        tone: 'success',
        message: refreshed
          ? `Proveedor ${editingSupplier ? 'actualizado' : 'creado'} correctamente.`
          : 'Proveedor guardado, pero no se pudo actualizar la lista. Reintenta la carga.',
      });
    } catch (saveError) {
      console.error('Error al guardar proveedor:', saveError);
      throw saveError;
    }
  };

  /** @param {Supplier} supplier */
  const handleDeleteOrToggle = async (supplier) => {
    const isActive = supplier.state === ACTIVE_STATE;
    const supplierName = supplier.commercialName || 'este proveedor';
    if (isActive && !window.confirm(`¿Estás seguro de que deseas desactivar ${supplierName}?`)) {
      setOperationNotice({
        tone: 'info',
        message: `Desactivación de ${supplierName} cancelada. No se realizaron cambios.`,
      });
      return;
    }

    setOperationNotice(null);
    try {
      if (isActive) {
        const id = supplier.id ?? supplier._id;
        if (id === undefined) throw new Error('No se puede cambiar el estado de un proveedor sin identificador.');
        await deleteSupplier(id);
      } else {
        const id = supplier.id ?? supplier._id;
        if (id === undefined) throw new Error('No se puede reactivar un proveedor sin identificador.');
        await restoreSupplier(id);
      }
      const refreshed = await refetch();
      setAnalyticsRefreshKey((key) => key + 1);
      setOperationNotice({
        tone: 'success',
        message: refreshed
          ? `Proveedor ${isActive ? 'desactivado' : 'reactivado'} correctamente.`
          : 'La operación se completó, pero no se pudo actualizar la lista. Reintenta la carga.',
      });
    } catch (error) {
      console.error('Error al cambiar el estado del proveedor:', error);
      setOperationNotice({
        tone: 'error',
        message: getApiErrorMessage(error, 'No se pudo cambiar el estado del proveedor.'),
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
        <h1 className="text-xl font-bold text-gray-900">Módulo de Proveedores</h1>
        <p className="text-xs text-gray-500 mt-1 font-medium">
          Gestión y administración de los proveedores de la empresa
        </p>
      </div>

      <SupplierAnalyticsDashboard refreshKey={analyticsRefreshKey} />

      {/* Tabla CRUD */}
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 space-y-4">
        <OperationNotice notice={operationNotice} />
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <h2 className="text-base font-bold text-gray-800">Gestión de Proveedores</h2>
          <button
            onClick={handleOpenCreate}
            className={primaryActionButtonClass}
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
              aria-label="Buscar proveedores"
              type="text"
              placeholder="Buscar por nombre, RUC, email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className={filterInputWithIconClass}
            />
          </div>
          <div className="flex items-center gap-2">
            <label htmlFor="supplier-status-filter" className="text-xs font-bold text-gray-500">Estado:</label>
            <select
              id="supplier-status-filter"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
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
                  <td colSpan={8} className="py-8 text-center text-gray-400 font-medium">
                    Cargando proveedores...
                  </td>
                </tr>
              ) : error ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-red-600 font-medium">
                    {error}{' '}
                    <button type="button" onClick={refetch} className="font-bold underline">
                      Reintentar
                    </button>
                  </td>
                </tr>
              ) : filteredSuppliers.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-gray-400 font-medium">
                    {searchTerm || statusFilter !== 'Todos'
                      ? (
                        <>
                          No hay proveedores que coincidan con los filtros.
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
                      : 'No hay proveedores registrados.'}
                  </td>
                </tr>
              ) : (
                pageSuppliers.map((item, index) => {
                  const isActive = item.state === ACTIVE_STATE;
                  return (
                    <tr key={item.id || item._id} className="hover:bg-gray-50/50 transition-colors">
                      <td className="py-3 px-3 font-semibold text-gray-500">{startIndex + index + 1}</td>
                      <td className="py-3 px-3 font-bold text-gray-900">{item.commercialName}</td>
                      <td className="py-3 px-3 font-semibold text-gray-700">{item.ruc}</td>
                      <td className="py-3 px-3 text-gray-700">{item.phone}</td>
                      <td className="py-3 px-3 text-gray-500">{item.email}</td>
                      <td className="py-3 px-3 text-gray-500 truncate max-w-xs">{item.address}</td>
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
        <SupplierModal
          isOpen={isModalOpen}
          onClose={handleCancelModal}
          onSave={handleSaveSupplier}
          supplierToEdit={editingSupplier}
          key={editingSupplier?.id ?? editingSupplier?._id ?? 'new'}
        />
      )}
    </main>
  );
};
