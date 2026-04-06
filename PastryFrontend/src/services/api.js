import axios from 'axios';

const BASE_URL = 'http://localhost:5118/api';

const api = axios.create({ baseURL: BASE_URL });

// Attach JWT token to every request if present
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
});

// Upload
export const uploadImage = (file) => {
    const formData = new FormData();
    formData.append('file', file);
    return api.post('/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
    });
};

// Auth
export const login = (username, password) =>
    api.post('/auth/login', { username, password });

// Menu
export const getMenuItems = (category) =>
    api.get('/menuitems', { params: category ? { category } : {} });

export const getAllMenuItemsAdmin = () => api.get('/menuitems/all');
export const createMenuItem = (data) => api.post('/menuitems', data);
export const updateMenuItem = (id, data) => api.put(`/menuitems/${id}`, data);
export const deleteMenuItem = (id) => api.delete(`/menuitems/${id}`);

// Orders
export const placeOrder = (data) => api.post('/orders', data);
export const getOrders = (status) =>
    api.get('/orders', { params: status ? { status } : {} });
export const updateOrderStatus = (id, status) =>
    api.patch(`/orders/${id}/status`, { status });
export const deleteOrder = (id) => api.delete(`/orders/${id}`);

// Cake Requests
export const submitCakeRequest = (data) => api.post('/cakerequests', data);
export const getCakeRequests = (status) =>
    api.get('/cakerequests', { params: status ? { status } : {} });
export const updateCakeRequestStatus = (id, status) =>
    api.patch(`/cakerequests/${id}/status`, { status });
export const deleteCakeRequest = (id) => api.delete(`/cakerequests/${id}`);

// Contact
export const sendContactMessage = (data) => api.post('/contact', data);
export const getContactMessages = (unreadOnly) =>
    api.get('/contact', { params: unreadOnly ? { unreadOnly: true } : {} });
export const markMessageRead = (id) => api.patch(`/contact/${id}/read`);
export const deleteContactMessage = (id) => api.delete(`/contact/${id}`);

export default api;
