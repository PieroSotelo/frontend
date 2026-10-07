import api from './axiosConfig';

// Endpoints de Productos
export const getProducts = async () => {
  const response = await api.get('/api/products');
  return response.data;
};

export const createProduct = async (productData) => {
  const response = await api.post('/api/products', productData);
  return response.data;
};

export const updateProduct = async (id, productData) => {
  const response = await api.put(`/api/products/${id}`, productData);
  return response.data;
};

export const deleteProduct = async (id) => {
  const response = await api.delete(`/api/products/${id}`);
  return response.data;
};

// Endpoints dinámicos de MongoDB para Categorías y Proveedores
export const getCategories = async () => {
  const response = await api.get('/api/categories');
  return response.data;
};

export const getSuppliers = async () => {
  const response = await api.get('/api/suppliers');
  return response.data;
};