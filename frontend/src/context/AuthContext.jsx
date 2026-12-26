import React, { createContext, useContext, useState, useEffect } from 'react';
import { authAPI } from '../services/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('safesphere_token'));
  const [loading, setLoading] = useState(true);
  const [demoMode, setDemoMode] = useState(true);

  // Demo Location Defaults (New York Downtown / Times Square)
  const [currentLocation, setCurrentLocation] = useState({
    lat: 40.7128,
    lng: -74.0060,
    name: 'Lower Manhattan, NYC (Demo Mode)'
  });

  useEffect(() => {
    if (token) {
      authAPI.getMe()
        .then((res) => {
          setUser(res.data);
        })
        .catch(() => {
          logout();
        })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, [token]);

  const login = async (email, password) => {
    const res = await authAPI.login(email, password);
    const { access_token, user: userData } = res.data;
    localStorage.setItem('safesphere_token', access_token);
    setToken(access_token);
    setUser(userData);
    return userData;
  };

  const register = async (name, email, password, role = 'USER') => {
    await authAPI.register(name, email, password, role);
    return await login(email, password);
  };

  const logout = () => {
    localStorage.removeItem('safesphere_token');
    setToken(null);
    setUser(null);
  };

  const toggleDemoMode = () => {
    setDemoMode((prev) => !prev);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        login,
        register,
        logout,
        demoMode,
        toggleDemoMode,
        currentLocation,
        setCurrentLocation
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
