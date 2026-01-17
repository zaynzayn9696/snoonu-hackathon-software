import { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext(null);

const API_URL = 'http://localhost:3001/api';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [relationship, setRelationship] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Check for existing session on mount
  useEffect(() => {
    const token = localStorage.getItem('snoonu_token');
    if (token) {
      verifyToken(token);
    } else {
      setLoading(false);
    }
  }, []);

  const verifyToken = async (token) => {
    try {
      const res = await fetch(`${API_URL}/auth/verify`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      if (res.ok) {
        const data = await res.json();
        setUser(data.user);
        setRelationship(data.relationship);
      } else {
        localStorage.removeItem('snoonu_token');
      }
    } catch (err) {
      console.error('Token verification failed:', err);
      localStorage.removeItem('snoonu_token');
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, password) => {
    setError(null);
    try {
      const res = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      
      const data = await res.json();
      
      if (!res.ok) {
        setError(data.error || 'Login failed');
        return false;
      }
      
      localStorage.setItem('snoonu_token', data.token);
      setUser(data.user);
      setRelationship(data.relationship);
      return true;
    } catch (err) {
      setError('Connection failed. Is the server running?');
      return false;
    }
  };

  const register = async (name, email, password, phone) => {
    setError(null);
    try {
      const res = await fetch(`${API_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password, phone })
      });
      
      const data = await res.json();
      
      if (!res.ok) {
        setError(data.error || 'Registration failed');
        return false;
      }
      
      localStorage.setItem('snoonu_token', data.token);
      setUser(data.user);
      setRelationship(data.relationship);
      return true;
    } catch (err) {
      setError('Connection failed. Is the server running?');
      return false;
    }
  };

  const logout = () => {
    localStorage.removeItem('snoonu_token');
    setUser(null);
    setRelationship(null);
  };

  const updateRelationship = (newRelationship) => {
    setRelationship(prev => ({ ...prev, ...newRelationship }));
  };

  return (
    <AuthContext.Provider value={{
      user,
      relationship,
      loading,
      error,
      isAuthenticated: !!user,
      login,
      register,
      logout,
      updateRelationship
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}
