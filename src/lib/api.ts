import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

export const api = axios.create({
  baseURL: `${API_URL}/api`,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor para adicionar token de autenticação
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('authToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Interceptor para tratamento de erros
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token inválido ou expirado
      localStorage.removeItem('authToken');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Serviços de autenticação
export const authService = {
  login: async (email: string, password: string) => {
    const response = await api.post('/auth/login', { email, password });
    if (response.data.token) {
      localStorage.setItem('authToken', response.data.token);
    }
    return response.data;
  },

  register: async (email: string, password: string, full_name: string) => {
    const response = await api.post('/auth/register', { email, password, full_name });
    if (response.data.token) {
      localStorage.setItem('authToken', response.data.token);
    }
    return response.data;
  },

  logout: () => {
    localStorage.removeItem('authToken');
  },

  getProfile: async () => {
    const response = await api.get('/auth/me');
    return response.data.user;
  },
};

// Serviços de contas
export const accountService = {
  getAll: async () => {
    const response = await api.get('/accounts');
    return response.data.accounts;
  },

  getById: async (id: string) => {
    const response = await api.get(`/accounts/${id}`);
    return response.data.account;
  },

  create: async (data: any) => {
    const response = await api.post('/accounts', data);
    return response.data;
  },

  update: async (id: string, data: any) => {
    const response = await api.put(`/accounts/${id}`, data);
    return response.data;
  },

  delete: async (id: string) => {
    const response = await api.delete(`/accounts/${id}`);
    return response.data;
  },
};

// Serviços de transações
export const transactionService = {
  getAll: async (accountId?: string) => {
    const response = await api.get('/transactions', {
      params: { account_id: accountId },
    });
    return response.data.transactions || [];
  },

  create: async (data: any) => {
    const response = await api.post('/transactions', data);
    return response.data;
  },
};

// Serviços de categorias
export const categoryService = {
  getAll: async (accountId?: string) => {
    const response = await api.get('/categories', {
      params: { account_id: accountId },
    });
    return response.data.categories || [];
  },

  create: async (data: any) => {
    const response = await api.post('/categories', data);
    return response.data;
  },
};

export default api;
