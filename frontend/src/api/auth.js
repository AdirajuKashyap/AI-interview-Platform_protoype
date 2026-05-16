import client from './client';

export const login = async (email, password) => {
  const response = await client.post('/api/auth/login', {
    email,
    password,
  });
  
  if (response.data.access_token) {
    localStorage.setItem('access_token', response.data.access_token);
    localStorage.setItem('user_role', response.data.role);
  }
  
  return response.data;
};

export const register = async (userData) => {
  const response = await client.post('/api/auth/register', userData);
  if (response.data.access_token) {
    localStorage.setItem('access_token', response.data.access_token);
    localStorage.setItem('user_role', response.data.role);
  }
  return response.data;
};

export const logout = () => {
  localStorage.removeItem('access_token');
  localStorage.removeItem('user_role');
};

export const getUserRole = () => {
  return localStorage.getItem('user_role');
};

export const isAuthenticated = () => {
  return !!localStorage.getItem('access_token') && !!localStorage.getItem('user_role');
};

export const getMe = async () => {
    const response = await client.get('/api/auth/me');
    return response.data;
};
