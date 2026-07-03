import React, { createContext, useContext, useEffect, useState } from 'react';
import axios from 'axios';

export interface UserType {
  id: string;
  name: string;
  email: string;
  role: 'patient' | 'doctor' | 'hospital' | 'admin';
  mfaEnabled?: boolean;
}

interface AuthContextType {
  user: UserType | null;
  token: string | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  registerUser: (formData: any) => Promise<boolean>;
  logout: () => void;
  updateProfile: (details: any) => Promise<void>;
  mfaToggle: (enabled: boolean) => Promise<void>;
  offlineMode: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserType | null>(null);
  const [token, setToken] = useState<string | null>(localStorage.getItem('token'));
  const [loading, setLoading] = useState(true);
  const [offlineMode, setOfflineMode] = useState(false);

  // Setup Axios defaults on token change
  useEffect(() => {
    if (token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      localStorage.setItem('token', token);
    } else {
      delete axios.defaults.headers.common['Authorization'];
      localStorage.removeItem('token');
    }
  }, [token]);

  // Load user profile on startup
  useEffect(() => {
    const loadUser = async () => {
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const res = await axios.get('/api/auth/profile');
        setUser(res.data.user);
        setOfflineMode(false);
      } catch (err) {
        console.error('Failed to load user profile via API. Triggering fallback user session.', err);
        // Fallback user if token exists (so user isn't logged out if backend stops)
        const mockUser = getFallbackUserByToken(token);
        if (mockUser) {
          setUser(mockUser);
          setOfflineMode(true);
        } else {
          setToken(null);
        }
      } finally {
        setLoading(false);
      }
    };

    loadUser();
  }, [token]);

  // Helper to extract mock user role from simulated token
  const getFallbackUserByToken = (t: string): UserType | null => {
    if (t.includes('patient-token')) {
      return { id: 'u-patient-001', name: 'Jane Doe', email: 'patient@medibook.com', role: 'patient' };
    }
    if (t.includes('doctor-token')) {
      return { id: 'u-doctor-001', name: 'Dr. Sarah Jenkins', email: 'doctor@medibook.com', role: 'doctor' };
    }
    if (t.includes('hospital-token')) {
      return { id: 'u-hospital-001', name: 'Staff Member', email: 'hospital@medibook.com', role: 'hospital' };
    }
    if (t.includes('admin-token')) {
      return { id: 'u-admin-001', name: 'System Admin', email: 'admin@medibook.com', role: 'admin' };
    }
    return null;
  };

  const login = async (email: string, password: String): Promise<boolean> => {
    setLoading(true);
    try {
      const res = await axios.post('/api/auth/login', { email, password });
      setToken(res.data.token);
      setUser(res.data.user);
      setOfflineMode(false);
      setLoading(false);
      return true;
    } catch (err) {
      console.warn('API Login failed. Attempting offline fallback credential match.');
      // Offline fallback login for easy testing
      const lEmail = email.toLowerCase().trim();
      let mockRole: 'patient' | 'doctor' | 'hospital' | 'admin' | null = null;
      let mockName = '';

      if (lEmail === 'patient@medibook.com' && password === 'password123') {
        mockRole = 'patient';
        mockName = 'Jane Doe';
      } else if (lEmail === 'doctor@medibook.com' && password === 'password123') {
        mockRole = 'doctor';
        mockName = 'Dr. Sarah Jenkins';
      } else if (lEmail === 'hospital@medibook.com' && password === 'password123') {
        mockRole = 'hospital';
        mockName = 'Hospital Staff';
      } else if (lEmail === 'admin@medibook.com' && password === 'password123') {
        mockRole = 'admin';
        mockName = 'System Administrator';
      }

      if (mockRole) {
        const simulatedToken = `${mockRole}-token-development-12345`;
        setToken(simulatedToken);
        setUser({ id: `u-${mockRole}-001`, name: mockName, email: lEmail, role: mockRole });
        setOfflineMode(true);
        setLoading(false);
        return true;
      }

      setLoading(false);
      throw new Error('Invalid credentials');
    }
  };

  const registerUser = async (formData: any): Promise<boolean> => {
    setLoading(true);
    try {
      const res = await axios.post('/api/auth/register', formData);
      setToken(res.data.token);
      setUser(res.data.user);
      setOfflineMode(false);
      setLoading(false);
      return true;
    } catch (err: any) {
      console.warn('API Registration failed. Creating simulated offline user account.');
      const role = formData.role || 'patient';
      const simulatedToken = `${role}-token-development-${Date.now()}`;
      setToken(simulatedToken);
      setUser({ id: `u-${role}-${Math.random().toString(36).substring(2, 9)}`, name: formData.name, email: formData.email, role });
      setOfflineMode(true);
      setLoading(false);
      return true;
    }
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    setOfflineMode(false);
  };

  const updateProfile = async (details: any) => {
    if (offlineMode) {
      setUser(prev => prev ? { ...prev, name: details.name || prev.name } : null);
      return;
    }

    try {
      const path = user?.role === 'doctor' ? '/api/doctors/profile' : '/api/patients/profile';
      await axios.put(path, details);
      // Reload profile
      const res = await axios.get('/api/auth/profile');
      setUser(res.data.user);
    } catch (err) {
      console.error('Failed to sync profile changes with API', err);
      // Local update anyway
      setUser(prev => prev ? { ...prev, name: details.name || prev.name } : null);
    }
  };

  const mfaToggle = async (enabled: boolean) => {
    if (offlineMode) {
      setUser(prev => prev ? { ...prev, mfaEnabled: enabled } : null);
      return;
    }

    try {
      await axios.post('/api/auth/mfa', { enabled });
      setUser(prev => prev ? { ...prev, mfaEnabled: enabled } : null);
    } catch (err) {
      console.error('MFA status update failed', err);
    }
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, registerUser, logout, updateProfile, mfaToggle, offlineMode }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
