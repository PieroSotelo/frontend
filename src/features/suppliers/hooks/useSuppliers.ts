import { useCallback, useEffect, useRef, useState } from 'react';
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
  const requestId = useRef(0);

  const loadSuppliers = useCallback(async () => {
    const currentRequestId = ++requestId.current;
    try {
      const data = await getSuppliers();
      if (currentRequestId !== requestId.current) return false;
      // Filtrar el registro ficticio con id 'string' si existe
      const validSuppliers = data.filter((supplier) => supplier.id !== 'string' && supplier._id !== 'string');
      setSuppliers(validSuppliers);
      setError(null);
      return true;
    } catch (err) {
      if (currentRequestId !== requestId.current) return false;
      console.error('Error al obtener proveedores desde la API:', err);
      setError(getApiErrorMessage(err, 'No se pudo cargar la lista de proveedores.'));
      return false;
    } finally {
      if (currentRequestId === requestId.current) setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadSuppliers();
    return () => {
      requestId.current += 1;
    };
  }, [loadSuppliers]);

  const refetch = useCallback(async () => {
    setLoading(true);
    setError(null);
    return loadSuppliers();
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
