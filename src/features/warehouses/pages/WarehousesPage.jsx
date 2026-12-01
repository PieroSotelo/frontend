import React, { useState } from 'react';
import { Plus, Search } from 'lucide-react';
import { getApiErrorMessage } from '../../../shared/api/getApiErrorMessage';
import { ACTIVE_STATE } from '../../../shared/constants/domain';
import { WarehouseModal } from '../components/WarehouseModal';
import { useWarehouses } from '../hooks/useWarehouses';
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
/** @typedef {import('../../../shared/types/api').Warehouse} Warehouse */
/** @typedef {import('../../../shared/types/api').WarehousePayload} WarehousePayload */

export const WarehousesPage = () => {
  const {
    warehouses,
    loading,
    error,
    refetch,
    createWarehouse,
    updateWarehouse,
    deleteWarehouse,
    restoreWarehouse,
  } = useWarehouses();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('Todos');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingWarehouse, setEditingWarehouse] = useState(/** @type {Warehouse | null} */ (null));
  const [operationNotice, setOperationNotice] = useState(
    /** @type {import('../../../shared/components/OperationNotice').OperationNoticeState | null} */ (null),
  );

  const filteredWarehouses = (warehouses || []).filter((warehouse) => {
    const term = searchTerm.toLowerCase();
    const matchesSearch =
      warehouse.name?.toLowerCase().includes(term) ||
      warehouse.address?.toLowerCase().includes(term) ||
      warehouse.ubigeoCode?.toLowerCase().includes(term);
    const isActive = warehouse.state === ACTIVE_STATE;
    const matchesStatus =
      statusFilter === 'Todos' ||
      (statusFilter === 'Activo' && isActive) ||
      (statusFilter === 'Inactivo' && !isActive);
    return matchesSearch && matchesStatus;
  });
  const {
    pageItems: pageWarehouses,
    currentPage,
    totalPages,
    totalItems,
    startIndex,
    setPage,
  } = usePagination(filteredWarehouses, JSON.stringify([searchTerm, statusFilter]));

  const handleOpenCreate = () => {
    setEditingWarehouse(null);
    setOperationNotice(null);
    setIsModalOpen(true);
  };

  /** @param {Warehouse} warehouse */
  const handleOpenEdit = (warehouse) => {
    setEditingWarehouse(warehouse);
    setOperationNotice(null);
    setIsModalOpen(true);
  };

  const handleCancelModal = () => {
    const actionLabel = editingWarehouse ? 'Edición' : 'Registro';
    setIsModalOpen(false);
    setEditingWarehouse(null);
    setOperationNotice({
      tone: 'info',
      message: `${actionLabel} de almacén cancelado. No se guardaron cambios.`,
    });
  };

  /** @param {WarehousePayload} payload */
  const handleSaveWarehouse = async (payload) => {
    setOperationNotice(null);
    try {
      if (editingWarehouse) {
        const id = editingWarehouse.id ?? editingWarehouse._id;
        if (id === undefined) throw new Error('No se puede actualizar un almacén sin identificador.');
        await updateWarehouse(id, payload);
      } else {
        await createWarehouse(payload);
      }

      setIsModalOpen(false);
      const refreshed = await refetch();
      setOperationNotice({
        tone: 'success',
        message: refreshed
          ? `Almacén ${editingWarehouse ? 'actualizado' : 'creado'} correctamente.`
          : 'Almacén guardado, pero no se pudo actualizar la lista. Reintenta la carga.',
      });
    } catch (saveError) {
      console.error('Error al guardar almacén:', saveError);
      throw saveError;
    }
  };

  /** @param {Warehouse} warehouse */
  const handleDeleteOrToggle = async (warehouse) => {
    const isActive = warehouse.state === ACTIVE_STATE;
    const warehouseName = warehouse.name || 'este almacén';
    if (isActive && !window.confirm(`¿Estás seguro de que deseas desactivar ${warehouseName}?`)) {
      setOperationNotice({
        tone: 'info',
        message: `Desactivación de ${warehouseName} cancelada. No se realizaron cambios.`,
      });
      return;
    }

    setOperationNotice(null);
    try {
      const id = warehouse.id ?? warehouse._id;
      if (id === undefined) throw new Error('No se puede cambiar el estado de un almacén sin identificador.');
      if (isActive) {
        await deleteWarehouse(id);
      } else {
        await restoreWarehouse(id);
      }
      const refreshed = await refetch();
      setOperationNotice({
        tone: 'success',
        message: refreshed
          ? `Almacén ${isActive ? 'desactivado' : 'reactivado'} correctamente.`
          : 'La operación se completó, pero no se pudo actualizar la lista. Reintenta la carga.',
      });
    } catch (actionError) {
      console.error('Error al cambiar el estado del almacén:', actionError);
      setOperationNotice({
        tone: 'error',
        message: getApiErrorMessage(actionError, 'No se pudo cambiar el estado del almacén.'),
      });
    }
  };

  return (
    <main className="w-full max-w-full space-y-6 p-6 md:p-8">
      <div className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
        <span className="mb-2 inline-block rounded-full bg-[#86efac]/40 px-3 py-1 text-[10px] font-extrabold uppercase text-[#1f3814]">
          MÓDULO ACTIVO
        </span>
        <h1 className="text-xl font-bold text-gray-900">Módulo de Almacenes</h1>
        <p className="mt-1 text-xs font-medium text-gray-500">Gestión de almacenes y sus ubicaciones</p>
      </div>

      <section className="space-y-4 rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
        <OperationNotice notice={operationNotice} />

        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <h2 className="text-base font-bold text-gray-800">Gestión de Almacenes</h2>
          <button
            type="button"
            onClick={handleOpenCreate}
            className={primaryActionButtonClass}
          >
            <Plus size={16} />
            NUEVO ALMACÉN
          </button>
        </div>

        <div className="flex flex-col justify-between gap-4 rounded-xl border border-gray-100 bg-gray-50 p-3 sm:flex-row">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-3 top-2.5 text-gray-400" />
            <input
              type="search"
              aria-label="Buscar almacenes"
              placeholder="Buscar por nombre, dirección o ubigeo..."
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              className={filterInputWithIconClass}
            />
          </div>
          <label className="flex items-center gap-2 text-xs font-bold text-gray-500">
            Estado:
            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              className={filterSelectClass}
            >
              <option value="Todos">Todos</option>
              <option value="Activo">Activo</option>
              <option value="Inactivo">Inactivo</option>
            </select>
          </label>
        </div>

        <div className="w-full overflow-x-auto rounded-lg border border-gray-100">
          <table className="w-full min-w-[700px] border-collapse text-left">
            <thead>
              <tr className="border-b border-gray-200 bg-gray-50/50 text-[10px] font-bold uppercase tracking-wider text-gray-400">
                <th className="px-3 py-3">#</th>
                <th className="px-3 py-3">Nombre</th>
                <th className="px-3 py-3">Dirección</th>
                <th className="px-3 py-3">Ubigeo</th>
                <th className="px-3 py-3">Estado</th>
                <th className="px-3 py-3 text-center">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-xs">
              {loading ? (
                <tr><td colSpan={6} className="py-8 text-center font-medium text-gray-400">Cargando almacenes...</td></tr>
              ) : error ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center font-medium text-red-600">
                    {error}{' '}
                    <button type="button" onClick={() => void refetch()} className="font-bold underline">Reintentar</button>
                  </td>
                </tr>
              ) : filteredWarehouses.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center font-medium text-gray-400">
                    {searchTerm.trim() || statusFilter !== 'Todos'
                      ? (
                        <>
                          No hay almacenes que coincidan con los filtros.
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
                      : 'No hay almacenes registrados.'}
                  </td>
                </tr>
              ) : (
                pageWarehouses.map((warehouse, index) => {
                  const isActive = warehouse.state === ACTIVE_STATE;
                  return (
                    <tr key={warehouse.id || warehouse._id} className="transition-colors hover:bg-gray-50/50">
                      <td className="px-3 py-3 font-semibold text-gray-500">{startIndex + index + 1}</td>
                      <td className="px-3 py-3 font-bold text-gray-800">{warehouse.name || '—'}</td>
                      <td className="px-3 py-3 text-gray-600">{warehouse.address || '—'}</td>
                      <td className="px-3 py-3 text-gray-600">{warehouse.ubigeoCode || '—'}</td>
                      <td className="px-3 py-3">
                        <span className={`rounded px-2 py-1 text-[10px] font-bold ${isActive ? entityStatusClasses.active : entityStatusClasses.inactive}`}>
                          {isActive ? 'ACTIVO' : 'INACTIVO'}
                        </span>
                      </td>
                      <td className="px-3 py-3">
                        <div className="flex justify-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleOpenEdit(warehouse)}
                            className={editActionButtonClass}
                          >
                            Editar
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleDeleteOrToggle(warehouse)}
                            className={isActive ? deactivateActionButtonClass : activateActionButtonClass}
                          >
                            {isActive ? 'Desactivar' : 'Reactivar'}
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
      </section>

      {isModalOpen && (
        <WarehouseModal
          key={editingWarehouse?.id || editingWarehouse?._id || 'new-warehouse'}
          isOpen={isModalOpen}
          onClose={handleCancelModal}
          onSave={handleSaveWarehouse}
          warehouseToEdit={editingWarehouse}
        />
      )}
    </main>
  );
};
