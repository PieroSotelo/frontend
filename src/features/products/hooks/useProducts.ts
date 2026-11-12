import { useCallback, useEffect, useState } from 'react';
import {
  createProduct as createProductRequest,
  deleteProduct as deleteProductRequest,
  getProducts,
  restoreProduct as restoreProductRequest,
  updateProduct as updateProductRequest,
} from '../services/productsService';
import type { Product, ProductPayload } from '../../../shared/types/api';
import { getApiErrorMessage } from '../../../shared/api/getApiErrorMessage';

export const useProducts = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadProducts = useCallback(async () => {
    try {
      const data = await getProducts();
      // Filtrar el registro ficticio con id 'string' si existe
      const validProducts = data.filter((product) => product.id !== 'string');
      setProducts(validProducts);
      setError(null);
    } catch (err) {
      console.error('Error al obtener productos desde la API:', err);
      setError(getApiErrorMessage(err, 'No se pudo cargar la lista de productos.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadProducts();
  }, [loadProducts]);

  const refetch = useCallback(async () => {
    setLoading(true);
    setError(null);
    await loadProducts();
  }, [loadProducts]);

  return {
    products,
    loading,
    error,
    refetch,
    createProduct: (payload: ProductPayload) => createProductRequest(payload),
    updateProduct: (id: string | number, payload: ProductPayload) => updateProductRequest(id, payload),
    deleteProduct: (id: string | number) => deleteProductRequest(id),
    restoreProduct: (id: string | number) => restoreProductRequest(id),
  };
};