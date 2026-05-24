import { create } from 'zustand';
import { api } from '../lib/api';

export const useAuthStore = create((set, get) => ({
  user: null,
  token: localStorage.getItem('todo_token') || null,
  isAuthenticated: !!localStorage.getItem('todo_token'),
  isLoading: false,
  error: null,

  login: async (email, password) => {
    set({ isLoading: true, error: null });
    try {
      const res = await api.post('/auth/login', { email, password });
      const { user, token } = res.data;
      localStorage.setItem('todo_token', token);
      set({ user, token, isAuthenticated: true, isLoading: false });
    } catch (error) {
      set({ 
        isLoading: false, 
        error: error.response?.data?.error || 'Erro ao fazer login' 
      });
      throw error;
    }
  },

  register: async (name, email, password) => {
    set({ isLoading: true, error: null });
    try {
      const res = await api.post('/auth/register', { name, email, password });
      const { user, token } = res.data;
      localStorage.setItem('todo_token', token);
      set({ user, token, isAuthenticated: true, isLoading: false });
    } catch (error) {
      set({ 
        isLoading: false, 
        error: error.response?.data?.error || 'Erro ao registrar' 
      });
      throw error;
    }
  },

  fetchProfile: async () => {
    if (!get().token) return;
    try {
      const res = await api.get('/auth/me');
      set({ user: res.data, isAuthenticated: true });
    } catch (error) {
      if (error.response?.status === 401) {
        get().logout();
      }
    }
  },

  updateProfile: async (name) => {
    set({ isLoading: true, error: null });
    try {
      const res = await api.put('/auth/me', { name });
      set({ user: res.data.user, isLoading: false });
    } catch (error) {
      set({ isLoading: false, error: 'Erro ao atualizar perfil' });
      throw error;
    }
  },

  logout: () => {
    localStorage.removeItem('todo_token');
    set({ user: null, token: null, isAuthenticated: false });
  }
}));

// Listen to global 401 events
window.addEventListener('auth:unauthorized', () => {
  useAuthStore.getState().logout();
});
