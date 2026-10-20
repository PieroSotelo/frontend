import { useCallback, useEffect, useState } from 'react';
import { getPersons } from '../services/customersService';

const getErrorMessage = (error) => {
  const message = error?.response?.data?.message ?? error?.response?.data;
  if (typeof message === 'string') return message;
  if (message && typeof message === 'object') return JSON.stringify(message);
  return error?.message || 'No se pudo cargar la lista de personas.';
};

export const useCustomers = () => {
  const [persons, setPersons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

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
