import axios, { AxiosInstance } from 'axios';
import { getToken } from '../utils/jwt';
import { Alert, Sensor, Reading, Anomaly } from '../utils/types';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000';

const createApiClient = (): AxiosInstance => {
  const client = axios.create({
    baseURL: API_BASE_URL,
    headers: {
      'Content-Type': 'application/json',
    },
  });

  // Add JWT token to all requests
  client.interceptors.request.use((config) => {
    const token = getToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  });

  // Handle errors
  client.interceptors.response.use(
    (response) => response,
    (error) => {
      if (error.response?.status === 401) {
        // Token invalid, redirect to login
        localStorage.removeItem('token');
      }
      return Promise.reject(error);
    }
  );

  return client;
};

const api = createApiClient();

// AUTH ENDPOINTS
export const authAPI = {
  login: async (email: string, password: string) => {
    const response = await api.post('/auth/login', { email, password });
    return response.data; // { token, user }
  },

  logout: async () => {
    return api.post('/auth/logout');
  },
};

// ALERTS ENDPOINTS
export const alertsAPI = {
    
  getAlerts: async (params?: { status?: string; severity?: string; page?: number }): Promise<Alert[]> => {
  const response = await api.get<Alert[]>('/alerts', { params });
  console.log("response------->", response.data);
  return response.data; // return the array directly
},

  getAlert: async (id: number) => {
    const response = await api.get<Alert>(`/alerts/${id}`);
    return response.data;
  },

  updateAlert: async (id: number, status: 'acknowledged' | 'resolved') => {
    const response = await api.patch<Alert>(`/alerts/${id}`, { status });
    return response.data;
  },
};

// SENSORS ENDPOINTS
export const sensorsAPI = {
  getSensors: async (zoneId?: number) => {
    const response = await api.get<Sensor[]>('/sensors', {
      params: zoneId ? { zone_id: zoneId } : undefined,
    });
    return response.data;
  },

  getSensor: async (id: number) => {
    const response = await api.get<Sensor>(`/sensors/${id}`);
    return response.data;
  },

  getSensorReadings: async (id: number, from?: string, to?: string) => {
    const response = await api.get<Reading[]>(`/sensors/${id}/readings`, {
      params: { from, to },
    });
    return response.data;
  },

  getSensorAnomalies: async (id: number) => {
    const response = await api.get<Anomaly[]>(`/sensors/${id}/anomalies`);
    return response.data;
  },
};

export default api;