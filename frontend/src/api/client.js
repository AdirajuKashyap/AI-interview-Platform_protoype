import axios from 'axios';

const API_BASE_URL = 'http://localhost:8000/api';

const client = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});


client.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});


client.interceptors.response.use(
  (response) => response,
  (error) => {
    
    const status = error.response?.status;
    const message = error.response?.data?.detail || error.message || "API Error";
    
    window.dispatchEvent(new CustomEvent('api-error', { 
      detail: { status, message } 
    }));
    
    return Promise.reject(error);
  }
);

export default client;
