import { useState, useEffect } from 'react';
import { getSuppliers } from '../services/suppliersService';
import type { Supplier } from '../../../shared/types/api';

export const useSuppliers = () => {
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchSuppliers = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getSuppliers();
      // Filtrar el registro ficticio con id 'string' si existe
      const validSuppliers = Array.isArray(data) 
        ? data.filter((s) => s.id !== 'string' && s._id !== 'string')
        : [];
      setSuppliers(validSuppliers);
    } catch (err) {
      console.error("Error al obtener proveedores desde la API:", err);
      setError("No se pudo conectar con el servicio de proveedores.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSuppliers();
  }, []);

  return { suppliers, loading, error, refetch: fetchSuppliers };
};
