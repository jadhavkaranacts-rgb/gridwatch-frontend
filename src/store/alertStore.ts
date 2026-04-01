import { create } from 'zustand';
import { Alert } from '../utils/types';
import { alertsAPI } from '../services/api';

interface AlertStore {
  alerts: Alert[];
  loading: boolean;
  error: string | null;
  selectedAlert: Alert | null;

  // Actions
  fetchAlerts: (params?: any) => Promise<void>;
  updateAlertStatus: (id: number, status: 'acknowledged' | 'resolved') => Promise<void>;
  addAlert: (alert: Alert) => void;
  updateAlert: (id: number, data: Partial<Alert>) => void;
  removeAlert: (id: number) => void;
  setSelectedAlert: (alert: Alert | null) => void;
  clearError: () => void;
}

export const useAlertStore = create<AlertStore>((set, get) => ({
  alerts: [],
  loading: false,
  error: null,
  selectedAlert: null,

  // BETTER ERROR HANDLING ✅
fetchAlerts: async (params?: any) => {
  set({ loading: true });
  try {
    const response = await alertsAPI.getAlerts(params);
    const alertsData = response || [];
    console.log("ALL ALerts: -------> ",response);
    set({ alerts: alertsData, error: null });
  } catch (error: any) {
    const errorMessage = 
      error.response?.data?.error || 
      error.message || 
      'Failed to fetch alerts';
    set({ error: errorMessage });
    console.error('Error fetching alerts:', error);
  } finally {
    set({ loading: false });
  }
},

  updateAlertStatus: async (id: number, status: 'acknowledged' | 'resolved') => {
    try {
      const updated = await alertsAPI.updateAlert(id, status);
      set((state) => ({
        alerts: state.alerts.map((a) => (a.id === id ? updated : a)),
        selectedAlert: state.selectedAlert?.id === id ? updated : state.selectedAlert,
      }));
    } catch (error: any) {
      set({ error: error.message });
      throw error;
    }
  },

  addAlert: (alert: Alert) => {
    set((state) => ({
      alerts: [alert, ...state.alerts],
    }));
  },

  updateAlert: (id: number, data: Partial<Alert>) => {
    set((state) => ({
      alerts: state.alerts.map((a) => (a.id === id ? { ...a, ...data } : a)),
      selectedAlert: state.selectedAlert?.id === id 
        ? { ...state.selectedAlert, ...data }
        : state.selectedAlert,
    }));
  },

  removeAlert: (id: number) => {
    set((state) => ({
      alerts: state.alerts.filter((a) => a.id !== id),
    }));
  },

  setSelectedAlert: (alert: Alert | null) => {
    set({ selectedAlert: alert });
  },

  clearError: () => {
    set({ error: null });
  },
}));