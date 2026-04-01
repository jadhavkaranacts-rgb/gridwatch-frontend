import { io, Socket } from 'socket.io-client';
import { getToken } from '../utils/jwt';
import { useAlertStore } from '../store/alertStore';
import { Alert } from '../utils/types';

let socket: Socket | null = null;

export const initializeSocket = (): Socket => {
  const token = getToken();
  const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:3000';

  socket = io(SOCKET_URL, {
    auth: {
      token,
    },
    reconnection: true,
    reconnectionDelay: 1000,
    reconnectionDelayMax: 5000,
    reconnectionAttempts: 5,
  });

  // Connection events
  socket.on('connect', () => {
    console.log('✅ Socket connected');
  });

  socket.on('disconnect', () => {
    console.log('❌ Socket disconnected');
  });

  socket.on('error', (error) => {
    console.error('Socket error:', error);
  });

  // Listen for real-time alert updates
  socket.on('alert_created', (alert: Alert) => {
    console.log('New alert:', alert);
    const addAlert = useAlertStore.getState().addAlert;
    addAlert(alert);
  });

  socket.on('alert_updated', (alert: Alert) => {
    console.log('Alert updated:', alert);
    const updateAlert = useAlertStore.getState().updateAlert;
    updateAlert(alert.id, alert);
  });

  socket.on('sensor_status_changed', (data: { sensor_id: number; status: string }) => {
    console.log('Sensor status changed:', data);
    // Update sensor status in state (we'll handle this later)
  });

  return socket;
};

export const getSocket = (): Socket | null => {
  return socket;
};

export const disconnectSocket = (): void => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};

export const joinZoneRoom = (zoneId: number): void => {
  if (socket) {
    socket.emit('join_zone', { zone_id: zoneId });
  }
};

export const leaveZoneRoom = (zoneId: number): void => {
  if (socket) {
    socket.emit('leave_zone', { zone_id: zoneId });
  }
};