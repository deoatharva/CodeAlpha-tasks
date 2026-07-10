import axios from 'axios';
import { logout } from '../redux/slices/authSlice';

// Base configuration
const API = axios.create({
  baseURL: 'http://localhost:5000/api',
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Inject Bearer token before request is sent
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}, (error) => {
  return Promise.reject(error);
});

// Inject interceptor for 401 errors
export const setupInterceptors = (store) => {
  API.interceptors.response.use(
    (response) => response,
    (error) => {
      if (error.response && error.response.status === 401) {
        console.warn('Session expired or unauthorized. Logging out.');
        store.dispatch(logout());
      }
      return Promise.reject(error);
    }
  );
};

// --- SERVICES ENDPOINTS ---

export const authAPI = {
  login: (credentials) => API.post('/auth/login', credentials),
  register: (info) => API.post('/auth/register', info),
  googleLogin: (tokenData) => API.post('/auth/google', tokenData),
  getProfile: () => API.get('/auth/profile'),
  updateProfile: (data) => API.put('/auth/profile', data),
  addAddress: (data) => API.post('/auth/addresses', data),
  deleteAddress: (id) => API.delete(`/auth/addresses/${id}`),
  toggleWishlist: (productId) => API.post('/auth/wishlist', { productId })
};

export const productAPI = {
  getProducts: (params) => API.get('/products', { params }),
  getProductDetails: (id) => API.get(`/products/${id}`),
  getCategories: () => API.get('/products/categories'),
  getSuggestions: (q) => API.get('/products/suggestions/search', { params: { q } }),
  getRecommendations: (id) => API.get(`/products/${id}/recommendations`)
};

export const orderAPI = {
  createOrder: (data) => API.post('/orders', data),
  getMyOrders: () => API.get('/orders/myorders'),
  getOrderDetails: (id) => API.get(`/orders/${id}`),
  getInvoiceDownloadUrl: (filename) => `http://localhost:5000/invoices/${filename}`
};

export const couponAPI = {
  validateCoupon: (code) => API.post('/coupons/validate', { code })
};

export const reviewAPI = {
  submitReview: (data) => API.post('/reviews', data)
};

export const blogAPI = {
  getBlogs: (params) => API.get('/blogs', { params }),
  getBlogBySlug: (slug) => API.get(`/blogs/${slug}`)
};

export const adminAPI = {
  getAnalytics: () => API.get('/admin/analytics'),
  
  // Product CRUD
  createProduct: (data) => API.post('/admin/products', data),
  updateProduct: (id, data) => API.put(`/admin/products/${id}`, data),
  deleteProduct: (id) => API.delete(`/admin/products/${id}`),
  
  // Category CRUD
  createCategory: (data) => API.post('/admin/categories', data),
  deleteCategory: (id) => API.delete(`/admin/categories/${id}`),
  
  // Order Management
  getOrders: () => API.get('/admin/orders'),
  updateOrderStatus: (id, statusData) => API.put(`/admin/orders/${id}/status`, statusData),
  
  // Customer Management
  getCustomers: () => API.get('/admin/customers'),
  toggleCustomerBlock: (id) => API.put(`/admin/customers/${id}/toggle-block`),
  
  // Reviews & Coupons Lists (Mapped to respective routes)
  getAllReviews: () => API.get('/reviews/admin/all'),
  approveReview: (id) => API.put(`/reviews/admin/${id}/approve`),
  deleteReview: (id) => API.delete(`/reviews/admin/${id}`),
  
  getAllCoupons: () => API.get('/coupons/admin/all'),
  createCoupon: (data) => API.post('/coupons/admin', data),
  deleteCoupon: (code) => API.delete(`/coupons/admin/${code}`),

  // Blog creation
  createBlog: (data) => API.post('/blogs/admin', data),
  deleteBlog: (id) => API.delete(`/blogs/admin/${id}`)
};

export default API;
