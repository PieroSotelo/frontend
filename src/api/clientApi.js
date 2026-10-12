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
  const response = await api.patch(`/api/products/${id}/delete`);
  return response.data;
};

export const restoreProduct = async (id) => {
  const response = await api.patch(`/api/products/${id}/restore`);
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

export const createSupplier = async (supplierData) => {
  const response = await api.post('/api/suppliers', supplierData);
  return response.data;
};

export const updateSupplier = async (id, supplierData) => {
  const response = await api.put(`/api/suppliers/${id}`, supplierData);
  return response.data;
};

export const deleteSupplier = async (id) => {
  const response = await api.patch(`/api/suppliers/${id}/delete`);
  return response.data;
};

export const restoreSupplier = async (id) => {
  const response = await api.patch(`/api/suppliers/${id}/restore`);
  return response.data;
};