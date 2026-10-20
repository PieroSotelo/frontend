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

// Endpoints de Personas
const toPersonApiPayload = (personData) => ({
  ubigeoCode: personData.ubigeo_code ?? personData.ubigeoCode ?? '',
  name: personData.name,
  lastName: personData.last_name ?? personData.lastName ?? '',
  documentType: personData.document_type ?? personData.documentType ?? 'DNI',
  documentNumber: personData.document_number ?? personData.documentNumber ?? '',
  phone: personData.phone ?? '',
  email: personData.email ?? '',
  role: personData.role ?? 'CLI',
  street: personData.street ?? '',
  state: personData.state ?? 'A',
  ...(personData.password ? { password: personData.password } : {}),
});

export const getPersons = async () => {
  const response = await api.get('/api/person');
  return response.data;
};

export const createPerson = async (personData) => {
  const response = await api.post('/api/person/save', toPersonApiPayload(personData));
  return response.data;
};

export const updatePerson = async (id, personData) => {
  const response = await api.put(`/api/person/update/${id}`, toPersonApiPayload(personData));
  return response.data;
};

export const deletePerson = async (id) => {
  const response = await api.patch(`/api/person/delete/${id}`);
  return response.data;
};

export const restorePerson = async (id) => {
  const response = await api.patch(`/api/person/restore/${id}`);
  return response.data;
};