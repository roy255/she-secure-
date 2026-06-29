const API_URL = `http://${window.location.hostname}:5000/api`;

// Helper to get auth headers
const getHeaders = () => {
  const token = localStorage.getItem('secureshe_token');
  return {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` })
  };
};

// Generic API call
const apiCall = async (endpoint, method = 'GET', body = null) => {
  try {
    const config = {
      method,
      headers: getHeaders(),
    };
    if (body) config.body = JSON.stringify(body);

    const response = await fetch(`${API_URL}${endpoint}`, config);
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'API request failed');
    }

    return data;
  } catch (error) {
    console.error(`API Error [${method} ${endpoint}]:`, error.message);
    throw error;
  }
};

// ===== AUTH SERVICE =====
export const authService = {
  register: (userData) => apiCall('/auth/register', 'POST', userData),
  login: (credentials) => apiCall('/auth/login', 'POST', credentials),
  getProfile: () => apiCall('/auth/me'),
  updateProfile: (data) => apiCall('/auth/profile', 'PUT', data),
  updateLocation: (lat, lng) => apiCall('/auth/location', 'PUT', { latitude: lat, longitude: lng }),
  
  // Local token management
  saveAuth: (token, user) => {
    localStorage.setItem('secureshe_token', token);
    localStorage.setItem('secureshe_user', JSON.stringify(user));
  },
  getUser: () => {
    const user = localStorage.getItem('secureshe_user');
    return user ? JSON.parse(user) : null;
  },
  isLoggedIn: () => !!localStorage.getItem('secureshe_token'),
  logout: () => {
    localStorage.removeItem('secureshe_token');
    localStorage.removeItem('secureshe_user');
  }
};

// ===== SOS SERVICE =====
export const sosService = {
  activate: (latitude, longitude, address) => 
    apiCall('/sos/activate', 'POST', { latitude, longitude, address }),
  updateLocation: (sosId, latitude, longitude) => 
    apiCall(`/sos/${sosId}/location`, 'PUT', { latitude, longitude }),
  resolve: (sosId) => 
    apiCall(`/sos/${sosId}/resolve`, 'PUT'),
  getMyAlerts: () => 
    apiCall('/sos/my-alerts'),
  getActiveAlerts: () => 
    apiCall('/sos/active'),
};

// ===== COMMUNITY SERVICE =====
export const communityService = {
  getReports: (type = 'all', page = 1) => 
    apiCall(`/community?type=${type}&page=${page}`),
  createReport: (reportData) => 
    apiCall('/community', 'POST', reportData),
  upvote: (reportId) => 
    apiCall(`/community/${reportId}/upvote`, 'PUT'),
  addComment: (reportId, text) => 
    apiCall(`/community/${reportId}/comment`, 'POST', { text }),
};

// ===== EVIDENCE SERVICE =====
export const evidenceService = {
  getAll: () => apiCall('/evidence'),
  upload: (evidenceData) => apiCall('/evidence', 'POST', evidenceData),
  delete: (id) => apiCall(`/evidence/${id}`, 'DELETE'),
};

// ===== LAWYER SERVICE =====
export const lawyerService = {
  getAll: () => apiCall('/lawyers'),
  register: (data) => apiCall('/lawyers/register', 'POST', data),
  getPending: () => apiCall('/lawyers/pending'),
  verify: (id, status) => apiCall(`/lawyers/${id}/verify`, 'PUT', { status }),
  bookAppointment: (lawyerId, date, notes) => 
    apiCall(`/lawyers/${lawyerId}/appointment`, 'POST', { date, notes }),
};

// ===== LEGAL AI SERVICE =====
export const legalService = {
  chat: (message) => apiCall('/legal/chat', 'POST', { message }),
  getTopics: () => apiCall('/legal/topics'),
};

// ===== ADMIN SERVICE =====
export const adminService = {
  getStats: () => apiCall('/admin/stats'),
  getRecentAlerts: () => apiCall('/admin/recent-alerts'),
  getUsers: () => apiCall('/admin/users'),
};

// ===== HEALTH CHECK =====
export const checkHealth = () => apiCall('/health');
