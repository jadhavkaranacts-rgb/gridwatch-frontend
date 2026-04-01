import { io, Socket } from 'socket.io-client';
import { getToken } from '../utils/jwt';
import { useAlertStore } from '../store/alertStore';
import { Alert } from '../utils/types';

let socket: Socket | null = null;

export const initializeSocket = (): Socket => {
  // If socket exists and is connected, return it
  if (socket && socket.connected) {
    console.log('🔄 Returning existing connected socket');
    return socket;
  }
  
  // If socket exists but disconnected, reconnect it
  if (socket && !socket.connected) {
    console.log('🔄 Reconnecting existing socket');
    socket.connect();
    return socket;
  }

  const token = getToken();
  const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:3000';

  console.log('🔌 Creating new socket connection to:', SOCKET_URL);

  socket = io(SOCKET_URL, {
    auth: {
      token,
    },
    reconnection: true,
    reconnectionDelay: 1000,
    reconnectionDelayMax: 5000,
    reconnectionAttempts: 5,
    transports: ['websocket', 'polling'], // Add this for better compatibility
  });

  // Connection events
  socket.on('connect', () => {
    console.log('✅ Socket connected with ID:', socket?.id);
  });

  socket.on('connect_error', (error) => {
    console.error('❌ Socket connection error:', error.message);
  });

  socket.on('disconnect', (reason) => {
    console.log('❌ Socket disconnected, reason:', reason);
  });

  socket.on('error', (error) => {
    console.error('Socket error:', error);
  });

  socket.on('reconnect_attempt', (attemptNumber) => {
    console.log('🔄 Reconnection attempt:', attemptNumber);
  });

  socket.on('reconnect_successful', () => {
    console.log('✅ Reconnection successful');
  });

  // Listen for real-time alert updates
  socket.on('alert_created', (alert: Alert) => {
    console.log('📢 New alert received:', alert);
    const addAlert = useAlertStore.getState().addAlert;
    addAlert(alert);
  });

  socket.on('alert_updated', (alert: Alert) => {
    console.log('✏️ Alert updated:', alert);
    const updateAlert = useAlertStore.getState().updateAlert;
    updateAlert(alert.id, alert);
  });

  socket.on('sensor_status_changed', (data: { sensor_id: number; status: string }) => {
    console.log('🔄 Sensor status changed:', data);
    // Update sensor status in state (we'll handle this later)
  });

  // Log when joining rooms
  socket.on('joined_zone', (data: { zone_id: number }) => {
    console.log('✅ Successfully joined zone:', data.zone_id);
  });

  socket.on('joined_all_zones', () => {
    console.log('✅ Successfully joined all zones');
  });

  return socket;
};

export const getSocket = (): Socket | null => {
  return socket;
};

export const disconnectSocket = (): void => {
  if (socket) {
    console.log('🔌 Disconnecting socket');
    socket.disconnect();
    socket = null;
  }
};

export const joinZoneRoom = (zoneId: number): void => {
  if (socket && socket.connected) {
    console.log('📡 Emitting join_zone:', zoneId);
    socket.emit('join_zone', { zone_id: zoneId });
  } else {
    console.warn('Cannot join zone - socket not connected');
  }
};

export const leaveZoneRoom = (zoneId: number): void => {
  if (socket && socket.connected) {
    console.log('📡 Emitting leave_zone:', zoneId);
    socket.emit('leave_zone', { zone_id: zoneId });
  } else {
    console.warn('Cannot leave zone - socket not connected');
  }
};