import { create } from 'zustand';
import { api } from '../lib/api';

export const useNotificationStore = create((set, get) => ({
  notifications: [],
  unreadCount: 0,
  isLoading: false,
  showDropdown: false,

  toggleDropdown: () => set((state) => ({ showDropdown: !state.showDropdown })),
  setDropdown: (isOpen) => set({ showDropdown: isOpen }),

  fetchNotifications: async () => {
    set({ isLoading: true });
    try {
      const res = await api.get('/notifications');
      set({ notifications: res.data, isLoading: false });
    } catch (error) {
      set({ isLoading: false });
      console.error(error);
    }
  },

  fetchUnreadCount: async () => {
    try {
      const res = await api.get('/notifications/count');
      set({ unreadCount: res.data.count });
    } catch (error) {
      console.error(error);
    }
  },

  markAsRead: async (id) => {
    try {
      await api.patch(`/notifications/${id}/read`);
      set((state) => ({
        notifications: state.notifications.map(n => n.id === id ? { ...n, isRead: 1 } : n),
        unreadCount: Math.max(0, state.unreadCount - 1)
      }));
    } catch (error) {
      console.error(error);
    }
  },

  markAllAsRead: async () => {
    try {
      await api.patch('/notifications/read-all');
      set((state) => ({
        notifications: state.notifications.map(n => ({ ...n, isRead: 1 })),
        unreadCount: 0
      }));
    } catch (error) {
      console.error(error);
    }
  },

  deleteNotification: async (id) => {
    try {
      await api.delete(`/notifications/${id}`);
      set((state) => {
        const notif = state.notifications.find(n => n.id === id);
        return {
          notifications: state.notifications.filter(n => n.id !== id),
          unreadCount: (notif && notif.isRead === 0) ? Math.max(0, state.unreadCount - 1) : state.unreadCount
        };
      });
    } catch (error) {
      console.error(error);
    }
  },
  
  startPolling: () => {
    // Poll unread count every 30 seconds
    const intervalId = setInterval(() => {
      if (localStorage.getItem('todo_token')) {
        get().fetchUnreadCount();
      }
    }, 30000);
    return () => clearInterval(intervalId);
  }
}));
