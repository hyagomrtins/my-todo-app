import { create } from 'zustand';
import { api } from '../lib/api';

export const useTaskStore = create((set, get) => ({
  tasks: [],
  stats: { total: 0, completedToday: 0, overdue: 0, inProgress: 0 },
  isLoading: false,
  error: null,
  filters: {
    search: '',
    status: '',
    priority: '',
    categoryId: '',
    sortBy: 'dueDate',
    order: 'ASC'
  },

  setFilters: (newFilters) => {
    set((state) => ({ filters: { ...state.filters, ...newFilters } }));
    get().fetchTasks();
  },

  fetchTasks: async () => {
    set({ isLoading: true, error: null });
    try {
      const { filters } = get();
      const params = new URLSearchParams();
      
      Object.entries(filters).forEach(([key, value]) => {
        if (value) params.append(key, value);
      });

      const res = await api.get(`/tasks?${params.toString()}`);
      set({ tasks: res.data, isLoading: false });
    } catch (error) {
      set({ isLoading: false, error: 'Erro ao buscar tarefas' });
    }
  },

  fetchStats: async () => {
    try {
      const res = await api.get('/tasks/stats');
      set({ stats: res.data });
    } catch (error) {
      console.error('Erro ao buscar stats', error);
    }
  },

  createTask: async (taskData) => {
    try {
      await api.post('/tasks', taskData);
      get().fetchTasks();
      get().fetchStats();
    } catch (error) {
      throw error.response?.data?.error || 'Erro ao criar tarefa';
    }
  },

  updateTask: async (id, taskData) => {
    try {
      await api.put(`/tasks/${id}`, taskData);
      get().fetchTasks();
      get().fetchStats();
    } catch (error) {
      throw error.response?.data?.error || 'Erro ao atualizar tarefa';
    }
  },

  toggleComplete: async (id) => {
    try {
      const res = await api.patch(`/tasks/${id}/complete`);
      set((state) => ({
        tasks: state.tasks.map(t => t.id === id ? res.data : t)
      }));
      get().fetchStats();
    } catch (error) {
      throw error.response?.data?.error || 'Erro ao atualizar status';
    }
  },

  deleteTask: async (id) => {
    try {
      await api.delete(`/tasks/${id}`);
      set((state) => ({
        tasks: state.tasks.filter(t => t.id !== id)
      }));
      get().fetchStats();
    } catch (error) {
      throw error.response?.data?.error || 'Erro ao excluir tarefa';
    }
  }
}));
