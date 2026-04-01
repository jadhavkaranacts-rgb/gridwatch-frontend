import { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from './store/authStore';
import { initializeSocket, disconnectSocket } from './services/socket';
import { ProtectedRoute } from './components/ProtectedRoute';

import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import SensorDetail from './pages/SensorDetail';

export default function App() {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const loadFromStorage = useAuthStore((state) => state.loadFromStorage);
  const user = useAuthStore((state) => state.user);

  // Load auth from localStorage on mount
  useEffect(() => {
    loadFromStorage();
  }, []);

  // Initialize socket when authenticated
  useEffect(() => {
    if (isAuthenticated && user) {
      const socket = initializeSocket();
      
      // Join appropriate room based on role
      if (user.role === 'operator' && user.zone_id) {
        socket.emit('join_zone', { zone_id: user.zone_id });
      } else if (user.role === 'supervisor') {
        socket.emit('join_all_zones');
      }

      return () => {
        disconnectSocket();
      };
    }
  }, [isAuthenticated, user]);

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