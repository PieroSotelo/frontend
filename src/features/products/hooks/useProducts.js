import { useState, useEffect } from 'react';
import { getProducts } from '../services/productsService';

export const useProducts = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getProducts();
      // Filtrar el registro ficticio con id 'string' si existe
      const validProducts = Array.isArray(data) 
        ? data.filter(p => p.id !== 'string') 
        : [];
      setProducts(validProducts);
    } catch (err) {
      console.error("Error al obtener productos desde Kubernetes:", err);
      setError("No se pudo conectar con el servicio de productos.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  return { products, loading, error, refetch: fetchProducts };
};