import axios from 'axios';

export const BASE_URL = 'http://localhost:5118/api';
export const HUB_URL  = 'http://localhost:5118/hubs/orders';

const api = axios.create({ baseURL: BASE_URL });

api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
});

// Auth
export const login          = (username, password) => api.post('/auth/login', { username, password });
export const getProfile     = ()                   => api.get('/auth/profile');
export const updateProfile  = (username)           => api.put('/auth/profile', { username });
export const changePassword = (currentPassword, newPassword) =>
    api.put('/auth/change-password', { currentPassword, newPassword });

// Upload
export const uploadImage = (file) => {
    const fd = new FormData();
    fd.append('file', file);
    return api.post('/upload', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
};
export const deleteImage = (fileName) => api.delete('/upload', { params: { fileName } });

// Branches (public)
export const getBranches     = ()      => api.get('/branches');
export const getAllBranches   = ()      => api.get('/branches/all');
export const createBranch    = (data)  => api.post('/branches', data);
export const updateBranch    = (id, d) => api.put(`/branches/${id}`, d);
export const deleteBranch    = (id)    => api.delete(`/branches/${id}`);

// Menu
export const getMenuItems        = (category, branchId) => api.get('/menuitems', { params: { ...(category ? { category } : {}), ...(branchId ? { branchId } : {}) } });
export const getAllMenuItemsAdmin = (params = {}) => api.get('/menuitems/all', { params });
export const createMenuItem      = (data)     => api.post('/menuitems', data);
export const updateMenuItem      = (id, data) => api.put(`/menuitems/${id}`, data);
export const deleteMenuItem      = (id)       => api.delete(`/menuitems/${id}`);

// Orders (public)
export const placeOrder  = (data)         => api.post('/orders', data);
export const trackOrder  = (orderNumber)  => api.get(`/orders/track/${orderNumber}`);
export const getOrderHistory = (phone)    => api.get(`/orders/history/${phone}`);
export const cancelOrder = (orderNumber, phone) => api.post(`/orders/${orderNumber}/cancel`, { phone });

// Orders (admin)
export const getOrders         = (params) => api.get('/orders', { params });
export const updateOrderStatus = (id, status) => api.patch(`/orders/${id}/status`, { status });
export const deleteOrder       = (id)     => api.delete(`/orders/${id}`);

// Cake Requests (public)
export const submitCakeRequest = (data) => api.post('/cakerequests', data);

// Cake Requests (admin)
export const getCakeRequests         = (params) => api.get('/cakerequests', { params });
export const updateCakeRequestStatus = (id, status) => api.patch(`/cakerequests/${id}/status`, { status });
export const deleteCakeRequest       = (id)     => api.delete(`/cakerequests/${id}`);

// Contact
export const sendContactMessage  = (data) => api.post('/contact', data);
export const getContactMessages  = (unreadOnly) => api.get('/contact', { params: unreadOnly ? { unreadOnly: true } : {} });
export const markMessageRead     = (id)   => api.patch(`/contact/${id}/read`);
export const deleteContactMessage = (id)  => api.delete(`/contact/${id}`);

// Staff (SuperAdmin)
export const getStaff    = ()      => api.get('/staff');
export const createStaff = (data)  => api.post('/staff', data);
export const deleteStaff = (id)    => api.delete(`/staff/${id}`);

// Reports
export const getReport = (params) => api.get('/reports', { params });

export default api;
