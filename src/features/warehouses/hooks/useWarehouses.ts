import { useCallback, useEffect, useRef, useState } from 'react';
import {
  createWarehouse as createWarehouseRequest,
  deleteWarehouse as deleteWarehouseRequest,
  getWarehouses,
  restoreWarehouse as restoreWarehouseRequest,
  updateWarehouse as updateWarehouseRequest,
} from '../services/warehousesService';
import type { Warehouse, WarehousePayload } from '../../../shared/types/api';
import { getApiErrorMessage } from '../../../shared/api/getApiErrorMessage';

export const useWarehouses = () => {
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const requestId = useRef(0);

  const loadWarehouses = useCallback(async () => {
    const currentRequestId = ++requestId.current;
    try {
      const data = await getWarehouses();
      if (currentRequestId !== requestId.current) return false;
      setWarehouses(data.filter((warehouse) => warehouse.id !== 'string' && warehouse._id !== 'string'));
      setError(null);
      return true;
    } catch (err) {
      if (currentRequestId !== requestId.current) return false;
      console.error('Error al obtener almacenes desde la API:', err);
      setError(getApiErrorMessage(err, 'No se pudo cargar la lista de almacenes.'));
      return false;
    } finally {
      if (currentRequestId === requestId.current) setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadWarehouses();
    return () => {
      requestId.current += 1;
    };
  }, [loadWarehouses]);

  const refetch = useCallback(async () => {
    setLoading(true);
    setError(null);
    return loadWarehouses();
  }, [loadWarehouses]);

  return {
    warehouses,
    loading,
    error,
    refetch,
    createWarehouse: (payload: WarehousePayload) => createWarehouseRequest(payload),
    updateWarehouse: (id: string | number, payload: WarehousePayload) => updateWarehouseRequest(id, payload),
    deleteWarehouse: (id: string | number) => deleteWarehouseRequest(id),
    restoreWarehouse: (id: string | number) => restoreWarehouseRequest(id),
  };
};
