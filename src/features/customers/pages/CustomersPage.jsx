import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Download, Plus, Search } from 'lucide-react';
import { exportPersonsExcel } from '../../../shared/api/clientApi';
import { getApiErrorMessage as getSharedApiErrorMessage } from '../../../shared/api/getApiErrorMessage';
import { CustomerModal } from '../components/CustomerModal';
import { PersonAnalyticsDashboard } from '../components/PersonAnalyticsDashboard';
import { useCustomers } from '../hooks/useCustomers';
import { ACTIVE_STATE, INACTIVE_STATE } from '../../../shared/constants/domain';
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
/** @typedef {import('../../../shared/types/api').Person} Person */
/** @typedef {import('../../../shared/types/api').PersonPayload} PersonPayload */

/** @param {unknown} error */
const getApiErrorMessage = (error) => {
  return getSharedApiErrorMessage(error, 'No se pudo cambiar el estado de la persona.');
};

export const CustomersPage = () => {
  const {
    persons,
    loading,
    error: loadError,
    refetch,
    createPerson,
    updatePerson,
    deletePerson,
    restorePerson,
  } = useCustomers();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('Todos');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPerson, setEditingPerson] = useState(/** @type {Person | null} */ (null));
  const [exporting, setExporting] = useState(false);
  const [analyticsRefreshKey, setAnalyticsRefreshKey] = useState(0);
  const [operationNotice, setOperationNotice] = useState(
    /** @type {import('../../../shared/components/OperationNotice').OperationNoticeState | null} */ (null),
  );
  const downloadTimer = useRef(/** @type {number | null} */ (null));
  const downloadUrl = useRef('');

  const filteredPersons = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    return persons.filter((person) => {
      const fullName = `${person.name || ''} ${person.last_name || person.lastName || ''}`.toLowerCase();
      const matchesSearch =
        !term ||
        fullName.includes(term) ||
        person.document_number?.toLowerCase().includes(term) ||
        person.documentNumber?.toLowerCase().includes(term) ||
        person.email?.toLowerCase().includes(term) ||
        person.phone?.toLowerCase().includes(term) ||
        person.role?.toLowerCase().includes(term);
      const matchesStatus =
        statusFilter === 'Todos' ||
        (statusFilter === 'Activos' && person.state === ACTIVE_STATE) ||
        (statusFilter === 'Inactivos' && person.state === INACTIVE_STATE);
      return matchesSearch && matchesStatus;
    });
  }, [persons, searchTerm, statusFilter]);
  const {
    pageItems: pagePersons,
    currentPage,
    totalPages,
    totalItems,
    startIndex,
    setPage,
  } = usePagination(filteredPersons, JSON.stringify([searchTerm, statusFilter]));

  useEffect(() => () => {
    if (downloadTimer.current !== null) window.clearTimeout(downloadTimer.current);
    if (downloadUrl.current) URL.revokeObjectURL(downloadUrl.current);
  }, []);

  const openCreate = () => {
    setOperationNotice(null);
    setEditingPerson(null);
    setIsModalOpen(true);
  };

  /** @param {Person} person */
  const openEdit = (person) => {
    setOperationNotice(null);
    setEditingPerson(person);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingPerson(null);
  };

  const handleCancelModal = () => {
    const actionLabel = editingPerson ? 'Edición' : 'Registro';
    closeModal();
    setOperationNotice({
      tone: 'info',
      message: `${actionLabel} de persona cancelado. No se guardaron cambios.`,
    });
  };

  /** @param {PersonPayload} payload */
  const handleSave = async (payload) => {
    setOperationNotice(null);
    try {
      if (editingPerson) {
        const id = editingPerson.id ?? editingPerson._id;
        if (id === undefined) throw new Error('No se puede actualizar una persona sin identificador.');
        await updatePerson(id, payload);
      } else {
        await createPerson(payload);
      }
      closeModal();
      const refreshed = await refetch();
      setAnalyticsRefreshKey((key) => key + 1);
      setOperationNotice({
        tone: 'success',
        message: refreshed
          ? `Persona ${editingPerson ? 'actualizada' : 'registrada'} correctamente.`
          : 'Persona guardada, pero no se pudo actualizar la lista. Reintenta la carga.',
      });
    } catch (saveError) {
      console.error('Error al guardar persona:', saveError);
      throw saveError;
    }
  };

  /** @param {Person} person */
  const handleStateChange = async (person) => {
    const isActive = person.state === ACTIVE_STATE;
    const fullName = [person.name, person.last_name || person.lastName].filter(Boolean).join(' ').trim();
    const personLabel = fullName || person.document_number || person.documentNumber || person.email || 'esta persona';
    if (isActive && !window.confirm(`¿Estás seguro de que deseas desactivar a ${personLabel}?`)) {
      setOperationNotice({
        tone: 'info',
        message: `Desactivación de ${personLabel} cancelada. No se realizaron cambios.`,
      });
      return;
    }

    setOperationNotice(null);
    try {
      if (isActive) {
        const id = person.id ?? person._id;
        if (id === undefined) throw new Error('No se puede cambiar el estado de una persona sin identificador.');
        await deletePerson(id);
      } else {
        const id = person.id ?? person._id;
        if (id === undefined) throw new Error('No se puede reactivar una persona sin identificador.');
        await restorePerson(id);
      }
      const refreshed = await refetch();
      setAnalyticsRefreshKey((key) => key + 1);
      setOperationNotice({
        tone: 'success',
        message: refreshed
          ? `Persona ${isActive ? 'desactivada' : 'reactivada'} correctamente.`
          : 'La operación se completó, pero no se pudo actualizar la lista. Reintenta la carga.',
      });
    } catch (error) {
      console.error('Error al cambiar el estado de la persona:', error);
      setOperationNotice({ tone: 'error', message: getApiErrorMessage(error) });
    }
  };

  const handleExport = async () => {
    setOperationNotice(null);
    setExporting(true);
    try {
      const file = await exportPersonsExcel();
      const objectUrl = URL.createObjectURL(file);
      const link = document.createElement('a');
      link.href = objectUrl;
      link.download = 'personas.xlsx';
      link.click();
      if (downloadTimer.current !== null) window.clearTimeout(downloadTimer.current);
      if (downloadUrl.current) URL.revokeObjectURL(downloadUrl.current);
      downloadUrl.current = objectUrl;
      downloadTimer.current = window.setTimeout(() => {
        URL.revokeObjectURL(objectUrl);
        downloadUrl.current = '';
        downloadTimer.current = null;
      }, 1000);
    } catch (error) {
      console.error('Error al exportar personas:', error);
      setOperationNotice({ tone: 'error', message: getApiErrorMessage(error) });
    } finally {
      setExporting(false);
    }
  };

  return (
    <main className="w-full max-w-full space-y-6 p-6 md:p-8">
      <section className="flex flex-col gap-4 rounded-xl border border-gray-100 bg-white p-6 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span className="mb-2 inline-block rounded-full bg-[#86efac]/40 px-3 py-1 text-[10px] font-extrabold uppercase text-[#1f3814]">
            MÓDULO ACTIVO
          </span>
          <h1 className="text-xl font-bold text-gray-900">Gestión de Personas</h1>
          <p className="mt-1 text-xs font-medium text-gray-500">
            Indicadores analíticos y administración de personas
          </p>
        </div>
        <button
          type="button"
          onClick={() => void handleExport()}
          disabled={exporting}
          className={`${primaryActionButtonClass} self-start sm:self-auto`}
        >
          <Download size={15} />
          {exporting ? 'EXPORTANDO...' : 'EXPORTAR PERSONAS'}
        </button>
      </section>

      <PersonAnalyticsDashboard refreshKey={analyticsRefreshKey} />

      <section className="space-y-4 rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
        <OperationNotice notice={operationNotice} />
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <h2 className="text-base font-bold text-gray-800">Directorio de Personas</h2>
          <button
            type="button"
            onClick={openCreate}
            className={primaryActionButtonClass}
          >
            <Plus size={16} />
            NUEVA PERSONA
          </button>
        </div>

        <div className="flex flex-col justify-between gap-4 rounded-xl border border-gray-100 bg-gray-50 p-3 sm:flex-row">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-3 top-2.5 text-gray-400" />
            <input
              id="person-search"
              type="text"
              aria-label="Buscar personas"
              placeholder="Buscar por nombre, documento, email, teléfono o rol..."
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              className={filterInputWithIconClass}
            />
          </div>
          <div className="flex items-center gap-2">
            <label htmlFor="person-status-filter" className="text-xs font-bold text-gray-500">Estado:</label>
            <select
              id="person-status-filter"
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              className={filterSelectClass}
            >
              <option value="Todos">Todos</option>
              <option value="Activos">Activos</option>
              <option value="Inactivos">Inactivos</option>
            </select>
          </div>
        </div>

        {loadError && (
          <div role="alert" className="flex flex-col gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700 sm:flex-row sm:items-center sm:justify-between">
            <span>{loadError}</span>
            <button type="button" onClick={refetch} className="font-bold underline">
              Reintentar
            </button>
          </div>
        )}

        <div className="w-full overflow-x-auto rounded-lg border border-gray-100">
          <table className="w-full min-w-[1050px] border-collapse text-left">
            <thead>
              <tr className="border-b border-gray-200 bg-gray-50/50 text-[10px] font-bold uppercase tracking-wider text-gray-400">
                <th className="px-3 py-3">IDENTIFICACIÓN</th>
                <th className="px-3 py-3">NOMBRE COMPLETO</th>
                <th className="px-3 py-3">DOCUMENTO</th>
                <th className="px-3 py-3">EMAIL</th>
                <th className="px-3 py-3">ROL</th>
                <th className="px-3 py-3">TELÉFONO</th>
                <th className="px-3 py-3">ESTADO</th>
                <th className="px-3 py-3 text-center">ACCIONES</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-xs">
              {loading ? (
                <tr><td colSpan={8} className="py-8 text-center font-medium text-gray-400">Cargando personas...</td></tr>
              ) : filteredPersons.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center font-medium text-gray-400">
                    {searchTerm || statusFilter !== 'Todos'
                      ? (
                        <>
                          No hay personas que coincidan con los filtros.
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
                      : 'No hay personas registradas.'}
                  </td>
                </tr>
              ) : (
                pagePersons.map((person, index) => {
                  const isActive = person.state === ACTIVE_STATE;
                  const lastName = person.last_name || person.lastName || '';
                  const documentType = person.document_type || person.documentType || '';
                  const documentNumber = person.document_number || person.documentNumber || '';
                  return (
                    <tr key={person.id || person._id || `${documentNumber}-${person.name || index}`} className="transition-colors hover:bg-gray-50/50">
                      <td className="px-3 py-3 font-semibold text-gray-500">{startIndex + index + 1}</td>
                      <td className="px-3 py-3 font-bold text-gray-900">{person.name} {lastName}</td>
                      <td className="px-3 py-3 text-gray-700">{documentType} {documentNumber}</td>
                      <td className="px-3 py-3 text-gray-500">{person.email}</td>
                      <td className="px-3 py-3 text-gray-700">{person.role}</td>
                      <td className="px-3 py-3 text-gray-700">{person.phone}</td>
                      <td className="px-3 py-3">
                        <span className={`inline-block rounded-full px-3 py-1 text-[10px] font-bold uppercase ${
                          isActive ? entityStatusClasses.active : entityStatusClasses.inactive
                        }`}>
                          {isActive ? 'ACTIVO' : 'INACTIVO'}
                        </span>
                      </td>
                      <td className="px-3 py-3">
                        <div className="flex items-center justify-center gap-1.5">
                          {isActive && (
                            <button
                              onClick={() => openEdit(person)}
                              className={editActionButtonClass}
                            >
                              Editar
                            </button>
                          )}
                          <button
                            onClick={() => handleStateChange(person)}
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
        <CustomerModal
          isOpen={isModalOpen}
          onClose={handleCancelModal}
          onSave={handleSave}
          personToEdit={editingPerson}
          key={editingPerson?.id ?? editingPerson?._id ?? 'new'}
        />
      )}
    </main>
  );
};
