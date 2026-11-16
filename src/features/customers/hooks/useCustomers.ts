import { useCallback, useEffect, useRef, useState } from 'react';
import {
  createPerson as createPersonRequest,
  deletePerson as deletePersonRequest,
  getPersons,
  restorePerson as restorePersonRequest,
  updatePerson as updatePersonRequest,
} from '../services/customersService';
import type { Person, PersonPayload } from '../../../shared/types/api';
import { getApiErrorMessage } from '../../../shared/api/getApiErrorMessage';

export const useCustomers = () => {
  const [persons, setPersons] = useState<Person[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const requestId = useRef(0);

  const loadPersons = useCallback(async () => {
    const currentRequestId = ++requestId.current;
    try {
      const data = await getPersons();
      if (currentRequestId !== requestId.current) return false;
      if (!Array.isArray(data)) {
        throw new Error('La respuesta del servicio de personas no tiene el formato esperado.');
      }

      setPersons(data);
      setError(null);
      return true;
    } catch (err) {
      if (currentRequestId !== requestId.current) return false;
      console.error('Error al obtener personas desde la API:', err);
      setError(getApiErrorMessage(err, 'No se pudo cargar la lista de personas.'));
      return false;
    } finally {
      if (currentRequestId === requestId.current) setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadPersons();
    return () => {
      requestId.current += 1;
    };
  }, [loadPersons]);

  const refetch = useCallback(async () => {
    setLoading(true);
    setError(null);
    return loadPersons();
  }, [loadPersons]);

  return {
    persons,
    loading,
    error,
    refetch,
    createPerson: (payload: PersonPayload) => createPersonRequest(payload),
    updatePerson: (id: string | number, payload: PersonPayload) => updatePersonRequest(id, payload),
    deletePerson: (id: string | number) => deletePersonRequest(id),
    restorePerson: (id: string | number) => restorePersonRequest(id),
  };
};
