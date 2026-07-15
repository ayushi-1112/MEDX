import axios from 'axios';

// Configure the base axios instance pointing to the Node/Express backend URL
const API = axios.create({
  baseURL: 'http://localhost:5000/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to automatically attach authorization Bearer tokens
API.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('medx_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle session expiration (e.g. 401/403 responses)
API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && (error.response.status === 401 || error.response.status === 403)) {
      // If unauthorized, check if token exists and clear session
      const token = localStorage.getItem('medx_token');
      if (token) {
        localStorage.removeItem('medx_token');
        localStorage.removeItem('medx_role');
        localStorage.removeItem('medx_email');
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

// API Endpoints
export const authAPI = {
  login: async (email, password) => {
    const response = await API.post('/auth/login', { email, password });
    return response.data;
  },
  register: async (email, password) => {
    const response = await API.post('/auth/register', { email, password });
    return response.data;
  },
};

export const medicinesAPI = {
  getAll: async (search = '') => {
    let url = '/medicines';
    if (search && search.trim() !== '') {
      url += `?search=${encodeURIComponent(search)}`;
    }
    const response = await API.get(url);
    return response.data;
  },
  
  create: async (medicineData) => {
    // medicineData includes name, usage, dosage, sideEffects, price, ingredients (array of strings)
    const response = await API.post('/medicines', medicineData);
    return response.data;
  },
  
  update: async (id, medicineData) => {
    const response = await API.put(`/medicines/${id}`, medicineData);
    return response.data;
  },
  
  delete: async (id) => {
    const response = await API.delete(`/medicines/${id}`);
    return response.data;
  },
};

export default API;
