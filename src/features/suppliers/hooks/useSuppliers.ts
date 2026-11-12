import { useCallback, useEffect, useState } from 'react';
import {
  createSupplier as createSupplierRequest,
  deleteSupplier as deleteSupplierRequest,
  getSuppliers,
  restoreSupplier as restoreSupplierRequest,
  updateSupplier as updateSupplierRequest,
} from '../services/suppliersService';
import type { Supplier, SupplierPayload } from '../../../shared/types/api';
import { getApiErrorMessage } from '../../../shared/api/getApiErrorMessage';

export const useSuppliers = () => {
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadSuppliers = useCallback(async () => {
    try {
      const data = await getSuppliers();
      // Filtrar el registro ficticio con id 'string' si existe
      const validSuppliers = data.filter((supplier) => supplier.id !== 'string' && supplier._id !== 'string');
      setSuppliers(validSuppliers);
      setError(null);
    } catch (err) {
      console.error('Error al obtener proveedores desde la API:', err);
      setError(getApiErrorMessage(err, 'No se pudo cargar la lista de proveedores.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadSuppliers();
  }, [loadSuppliers]);

  const refetch = useCallback(async () => {
    setLoading(true);
    setError(null);
    await loadSuppliers();
  }, [loadSuppliers]);

  return {
    suppliers,
    loading,
    error,
    refetch,
    createSupplier: (payload: SupplierPayload) => createSupplierRequest(payload),
    updateSupplier: (id: string | number, payload: SupplierPayload) => updateSupplierRequest(id, payload),
    deleteSupplier: (id: string | number) => deleteSupplierRequest(id),
    restoreSupplier: (id: string | number) => restoreSupplierRequest(id),
  };
};
