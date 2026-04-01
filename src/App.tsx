import { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from './store/authStore';
import { initializeSocket, disconnectSocket, getSocket } from './services/socket';
import { ProtectedRoute } from './components/ProtectedRoute';

import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import SensorDetail from './pages/SensorDetail';

export default function App() {
  const [isInitialized, setIsInitialized] = useState(false);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const loadFromStorage = useAuthStore((state) => state.loadFromStorage);
  const user = useAuthStore((state) => state.user);

  // Load auth from localStorage on mount
  useEffect(() => {
    loadFromStorage();
    // Set a small timeout to ensure auth is loaded
    setTimeout(() => {
      setIsInitialized(true);
    }, 100);
  }, [loadFromStorage]);

  // Initialize socket when authenticated
  useEffect(() => {
    if (!isInitialized) return;
    
    if (isAuthenticated && user) {
      console.log('🔌 Initializing socket for user:', user.id, 'role:', user.role);
      
      // Check if socket already exists and is connected
      const existingSocket = getSocket();
      if (existingSocket && existingSocket.connected) {
        console.log('Socket already connected, reusing existing connection');
        return;
      }
      
      const socket = initializeSocket();
      
      // Wait for connection before joining rooms
      const onConnect = () => {
        console.log('📡 Socket connected, joining rooms...');
        
        // Join appropriate room based on role
        if (user.role === 'operator' && user.zone_id) {
          console.log('Joining zone room:', user.zone_id);
          socket.emit('join_zone', { zone_id: user.zone_id });
        } else if (user.role === 'supervisor') {
          console.log('Joining all zones');
          socket.emit('join_all_zones');
        }
      };
      
      // Check if already connected
      if (socket.connected) {
        onConnect();
      } else {
        socket.once('connect', onConnect);
      }
      
      // Handle reconnection
      socket.on('reconnect', (attemptNumber) => {
        console.log('Socket reconnected after', attemptNumber, 'attempts');
        onConnect();
      });
      
      return () => {
        console.log('🧹 Cleaning up socket connection');
        // Remove event listeners to prevent memory leaks
        socket.off('connect', onConnect);
        socket.off('reconnect');
        disconnectSocket();
      };
    } else if (isInitialized && !isAuthenticated) {
      // Disconnect socket if not authenticated
      disconnectSocket();
    }
  }, [isInitialized, isAuthenticated, user]);

  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />
        
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/sensors/:id"
          element={
            <ProtectedRoute>
              <SensorDetail />
            </ProtectedRoute>
          }
        />

        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </Router>
  );
}