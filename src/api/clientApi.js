import api from './axiosConfig';

export const getProducts = async () => {
    const response = await api.get('/api/products');
    return response.data;
}