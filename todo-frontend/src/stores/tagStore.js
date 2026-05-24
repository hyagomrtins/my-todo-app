import { create } from 'zustand';
import { api } from '../lib/api';

export const useTagStore = create((set, get) => ({
  tags: [],
  isLoading: false,

  fetchTags: async () => {
    set({ isLoading: true });
    try {
      const res = await api.get('/tags');
      set({ tags: res.data, isLoading: false });
    } catch (error) {
      set({ isLoading: false });
      console.error(error);
    }
  },

  createTag: async (data) => {
    try {
      await api.post('/tags', data);
      get().fetchTags();
    } catch (error) {
      throw error.response?.data?.error || 'Erro ao criar tag';
    }
  },

  updateTag: async (id, data) => {
    try {
      await api.put(`/tags/${id}`, data);
      get().fetchTags();
    } catch (error) {
      throw error.response?.data?.error || 'Erro ao atualizar tag';
    }
  },

  deleteTag: async (id) => {
    try {
      await api.delete(`/tags/${id}`);
      get().fetchTags();
    } catch (error) {
      throw error.response?.data?.error || 'Erro ao excluir tag';
    }
  }
}));
