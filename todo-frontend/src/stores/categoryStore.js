import { create } from 'zustand';
import { api } from '../lib/api';

export const useCategoryStore = create((set, get) => ({
  categories: [],
  isLoading: false,

  fetchCategories: async () => {
    set({ isLoading: true });
    try {
      const res = await api.get('/categories');
      set({ categories: res.data, isLoading: false });
    } catch (error) {
      set({ isLoading: false });
      console.error(error);
    }
  },

  createCategory: async (data) => {
    try {
      await api.post('/categories', data);
      get().fetchCategories();
    } catch (error) {
      throw error.response?.data?.error || 'Erro ao criar categoria';
    }
  },

  updateCategory: async (id, data) => {
    try {
      await api.put(`/categories/${id}`, data);
      get().fetchCategories();
    } catch (error) {
      throw error.response?.data?.error || 'Erro ao atualizar categoria';
    }
  },

  deleteCategory: async (id) => {
    try {
      await api.delete(`/categories/${id}`);
      get().fetchCategories();
    } catch (error) {
      throw error.response?.data?.error || 'Erro ao excluir categoria';
    }
  }
}));
