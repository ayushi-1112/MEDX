import React, { createContext, useState, useEffect, useContext } from 'react';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check if user credentials exist in localStorage on application mount
    const savedToken = localStorage.getItem('medx_token');
    const savedRole = localStorage.getItem('medx_role');
    const savedEmail = localStorage.getItem('medx_email');

    if (savedToken && savedRole && savedEmail) {
      setToken(savedToken);
      setUser({
        email: savedEmail,
        role: savedRole,
      });
    }
    setLoading(false);
  }, []);

  const login = (email, userToken, role) => {
    localStorage.setItem('medx_token', userToken);
    localStorage.setItem('medx_role', role);
    localStorage.setItem('medx_email', email);
    
    setToken(userToken);
    setUser({ email, role });
  };

  const logout = () => {
    localStorage.removeItem('medx_token');
    localStorage.removeItem('medx_role');
    localStorage.removeItem('medx_email');
    
    setToken(null);
    setUser(null);
  };

  const value = {
    user,
    token,
    loading,
    login,
    logout,
    isAuthenticated: !!token,
    isAdmin: user?.role === 'ADMIN',
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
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
