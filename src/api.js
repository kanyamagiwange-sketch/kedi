import axios from 'axios';

// Create an axios instance with no base URL
// In our new deployment, API is on the same domain as the frontend
const api = axios.create();

// Add a request interceptor to include the auth token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Add a response interceptor for better error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid
      localStorage.removeItem('token');
      localStorage.removeItem('role');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Helper function to get full URL for media files
export const getFullUrl = (path) => {
  if (!path) return '';
  // If path is already a full URL, return it as is
  if (path.startsWith('http')) {
    return path;
  }
  // In our new deployment, API is on the same domain as the frontend
  // Just return the path as is for relative URLs
  const fullPath = path.startsWith('/') ? path : '/' + path;
  // Decode URI components to handle encoded characters like %20
  return decodeURIComponent(fullPath);
};

// Auth APIs
export const signup = (userData) => api.post('/api/auth/signup', userData);
export const login = (credentials) => api.post('/api/auth/login', credentials);
export const adminLogin = (credentials) => api.post('/api/auth/admin-login', credentials);

// User APIs
export const getUserBonus = () => api.get('/api/user/bonus');
export const getUserDashboard = () => api.get('/api/user/dashboard');
export const getUserProfile = () => api.get('/api/user/profile');
export const createTransaction = (transactionData) => api.post('/api/transactions', transactionData);
export const changePassword = (passwordData) => api.post('/api/user/change-password', passwordData);
export const requestPasswordReset = (emailData) => api.post('/api/user/request-password-reset', emailData);
export const uploadProfilePicture = (formData) => api.post('/api/user/upload-profile-picture', formData, {
  headers: {
    'Content-Type': 'multipart/form-data',
  },
});
// User Stake and Withdrawal APIs
export const createStake = (stakeData) => api.post('/api/user/stakes', stakeData);
export const getUserStakes = () => api.get('/api/user/stakes');
export const requestWithdrawal = (withdrawalData) => api.post('/api/user/withdrawals', withdrawalData);
export const getUserWithdrawals = () => api.get('/api/user/withdrawals');

// User Savings APIs
export const getUserSavings = () => api.get('/api/user/savings');
export const requestSavingsWithdrawal = (withdrawalData) => api.post('/api/user/savings/withdraw', withdrawalData);

// Admin Withdrawal APIs
export const getPendingWithdrawals = () => api.get('/api/admin/withdrawals/pending');
export const approveWithdrawal = (id, approveData) => api.put(`/api/admin/withdrawals/${id}/approve`, approveData);
export const getCompanyAssets = () => api.get('/api/admin/company-assets');

// News APIs
export const getNews = () => api.get('/api/news');

// Message APIs
export const getUserMessages = () => api.get('/api/user/messages');
export const markMessageAsRead = (id) => api.put(`/api/user/messages/${id}/read`);
export const sendMessageToUser = (messageData) => api.post('/api/admin/messages', messageData);
export const getUserMessagesAdmin = (id) => api.get(`/api/admin/users/${id}/messages`);
export const getAllMessagesAdmin = () => api.get('/api/admin/messages');
export const markMessageAsReadAdmin = (id) => api.put(`/api/admin/messages/${id}/read`);

// Marketplace APIs
export const getMarketProducts = () => api.get('/api/market/products');
export const getMarketProduct = (id) => api.get(`/api/market/product/${id}`);
export const addMarketProduct = (formData) => api.post('/api/market/add', formData, {
  headers: {
    'Content-Type': 'multipart/form-data',
  },
});
export const buyMarketProduct = (id) => api.post(`/api/market/buy/${id}`);
export const getMyMarketProducts = () => api.get('/api/market/my-products');

// Admin APIs
export const getPendingUsers = () => api.get('/api/admin/pending-users');
export const getPendingTransactions = () => api.get('/api/admin/pending-transactions');
export const createNews = (newsData) => api.post('/api/admin/news', newsData);
export const updateNews = (id, newsData) => api.put(`/api/admin/news/${id}`, newsData);
export const deleteNews = (id) => api.delete(`/api/admin/news/${id}`);
export const getAllUsers = () => api.get('/api/admin/users');
export const getUserTransactions = (id) => api.get(`/api/admin/users/${id}/transactions`);
export const getAllTransactions = () => api.get('/api/admin/transactions');
export const approveUser = (id, approveData) => api.put(`/api/admin/users/${id}/approve`, { approve: approveData });
export const approveTransaction = (id, approveData) => api.put(`/api/admin/transactions/${id}/approve`, { approve: approveData });
export const getUserDetails = (id) => api.get(`/api/admin/users/${id}/details`);

// Admin Marketplace APIs
export const getAllMarketProducts = () => api.get('/api/market/admin/products');
export const approveMarketProduct = (id) => api.patch(`/api/market/admin/approve/${id}`);
export const rejectMarketProduct = (id) => api.patch(`/api/market/admin/reject/${id}`);
export const getAllMarketOrders = () => api.get('/api/market/admin/orders');
export const getMarketStats = () => api.get('/api/market/admin/stats');

// Download APIs
export const downloadUsersCSV = () => api.get('/api/admin/download/users', { responseType: 'blob' });
export const downloadTransactionsCSV = () => api.get('/api/admin/download/transactions', { responseType: 'blob' });

// Group APIs (Individual user groups)
export const getGroups = () => api.get('/api/groups');
export const createGroup = (groupData) => api.post('/api/groups', groupData);
export const getGroupDetails = (id) => api.get(`/api/groups/${id}`);
export const joinGroup = (id) => api.post(`/api/groups/${id}/join`);
export const addGroupMember = (id, memberData) => api.post(`/api/groups/${id}/add-member`, memberData);
export const removeGroupMember = (id, userId) => api.delete(`/api/groups/${id}/remove-member/${userId}`);

// Cooperative Group APIs (separate from individual user groups)
export const registerGroup = (groupData) => api.post('/api/groups/register', groupData);
export const loginGroup = (credentials) => api.post('/api/groups/login', credentials);
export const getGroupProfile = () => api.get('/api/groups/profile');
export const getGroupMembers = (id) => api.get(`/api/groups/${id}/members`);
export const addGroupMemberCoop = (id, memberData) => api.post(`/api/groups/${id}/add-member`, memberData);
export const removeGroupMemberCoop = (id, userId) => api.delete(`/api/groups/${id}/remove-member/${userId}`);

// Admin Group APIs
export const getAllGroupsAdmin = () => api.get('/api/groups/admin/groups');
export const approveGroup = (id) => api.patch(`/api/groups/admin/groups/${id}/approve`);
export const deactivateGroup = (id) => api.patch(`/api/groups/admin/groups/${id}/deactivate`);