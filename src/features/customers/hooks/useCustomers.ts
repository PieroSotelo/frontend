import { useCallback, useEffect, useState } from 'react';
import { getPersons } from '../services/customersService';
import type { Person } from '../../../shared/types/api';

const getErrorMessage = (error: unknown): string => {
  const response = (error as { response?: { data?: unknown } }).response;
  const message = (response?.data as { message?: unknown } | undefined)?.message ?? response?.data;
  if (typeof message === 'string') return message;
  if (message && typeof message === 'object') return JSON.stringify(message);
  return error instanceof Error ? error.message : 'No se pudo cargar la lista de personas.';
};

export const useCustomers = () => {
  const [persons, setPersons] = useState<Person[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchPersons = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const data = await getPersons();
      if (!Array.isArray(data)) {
        throw new Error('La respuesta del servicio de personas no tiene el formato esperado.');
      }

      setPersons(data);
    } catch (err) {
      console.error('Error al obtener personas desde la API:', err);
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPersons();
  }, [fetchPersons]);

  return { persons, loading, error, refetch: fetchPersons };
};
