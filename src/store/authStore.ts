import { create } from 'zustand';
import { User } from '../utils/types';
import { decodeToken, getToken, setToken, removeToken } from '../utils/jwt';

interface AuthStore {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  
  // Actions
  login: (token: string) => void;
  logout: () => void;
  loadFromStorage: () => void;
  getUser: () => User | null;
}

export const useAuthStore = create<AuthStore>((set, get) => ({
  user: null,
  token: null,
  isAuthenticated: false,

  login: (token: string) => {
    const decoded = decodeToken(token);
    
    if (!decoded) {
      console.error('Invalid token');
      return;
    }

    const user: User = {
      id: decoded.id,
      name: decoded.name,
      email: decoded.email,
      role: decoded.role,
      zone_id: decoded.zone_id,
    };

    setToken(token);
    set({
      token,
      user,
      isAuthenticated: true,
    });
  },

  logout: () => {
    removeToken();
    set({
      token: null,
      user: null,
      isAuthenticated: false,
    });
  },

  loadFromStorage: () => {
    const token = getToken();
    if (token) {
      const decoded = decodeToken(token);
      if (decoded) {
        const user: User = {
          id: decoded.id,
          name: decoded.name,
          email: decoded.email,
          role: decoded.role,
          zone_id: decoded.zone_id,
        };
        set({
          token,
          user,
          isAuthenticated: true,
        });
      } else {
        removeToken();
      }
    }
  },

  getUser: () => get().user,
}));