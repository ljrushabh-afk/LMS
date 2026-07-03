import { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);

  // Load authenticated user profile on application boot
  useEffect(() => {
    const initializeAuth = async () => {
      const token = localStorage.getItem('token');
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        const profileData = await api.getProfile();
        setUser(profileData.user);
        setRoles(profileData.roles);
      } catch (err) {
        console.error("Session restoration failed:", err.message);
        logout(); // Wipe corrupt or expired session configurations
      } finally {
        setLoading(false);
      }
    };

    initializeAuth();
  }, []);

  // Central Login logic Orchestrator
  const login = async (credentials) => {
    setLoading(true);
    try {
      const data = await api.login(credentials);
      localStorage.setItem('token', data.token);
      
      // Immediately fetch user profile once token is explicitly established
      const profileData = await api.getProfile();
      setUser(profileData.user);
      setRoles(profileData.roles);
      
      return data;
    } catch (error) {
      logout();
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // Logout utility
  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
    setRoles([]);
    setLoading(false);
  };

  const value = {
    user,
    roles,
    loading,
    login,
    logout,
    isAuthenticated: !!user
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// Custom hook to consume AuthContext cleanly across pages
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be wrapped explicitly inside an AuthProvider component');
  }
  return context;
};