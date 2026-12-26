import React, { createContext, useState, useEffect, useContext } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { API } from '../constants';

const AuthContext = createContext({});

const TOKEN_KEY = '@safesphere_jwt_token';
const USER_KEY = '@safesphere_user_profile';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [initializing, setInitializing] = useState(true);

  // Restore persistent session from AsyncStorage on startup
  useEffect(() => {
    (async () => {
      try {
        const storedToken = await AsyncStorage.getItem(TOKEN_KEY);
        const storedUser = await AsyncStorage.getItem(USER_KEY);
        if (storedToken && storedUser) {
          setToken(storedToken);
          setUser(JSON.parse(storedUser));
        }
      } catch (err) {
        console.warn('Failed to restore session from AsyncStorage:', err);
      } finally {
        setInitializing(false);
      }
    })();
  }, []);

  const login = async (email, password) => {
    const res = await axios.post(API.auth.login, { email, password });
    const accessToken = res.data.access_token || res.data.token;
    const userData = res.data.user;

    setToken(accessToken);
    setUser(userData);

    if (accessToken) {
      await AsyncStorage.setItem(TOKEN_KEY, accessToken);
    }
    if (userData) {
      await AsyncStorage.setItem(USER_KEY, JSON.stringify(userData));
    }
    return res.data;
  };

  const register = async (name, email, password, phone) => {
    // 1. Create account
    await axios.post(API.auth.register, { name, email, password, phone });
    // 2. Automatically log in to obtain JWT token & user session
    return await login(email, password);
  };

  // Instant Demo Mode Login for offline presentation and rapid testing
  const demoLogin = async (role = 'USER') => {
    const demoUser = role === 'ADMIN' ? {
      id: 1,
      name: 'SafeSphere Admin',
      email: 'admin@safesphere.org',
      role: 'ADMIN',
      is_active: true,
    } : {
      id: 2,
      name: 'Sarah Jenkins',
      email: 'user@safesphere.org',
      phone: '+1 (555) 019-2834',
      role: 'USER',
      is_active: true,
    };
    const demoToken = 'safesphere_demo_token_authenticated_v2';
    setToken(demoToken);
    setUser(demoUser);
    await AsyncStorage.setItem(TOKEN_KEY, demoToken);
    await AsyncStorage.setItem(USER_KEY, JSON.stringify(demoUser));
    return { access_token: demoToken, user: demoUser };
  };

  const logout = async () => {
    setUser(null);
    setToken(null);
    try {
      await AsyncStorage.removeItem(TOKEN_KEY);
      await AsyncStorage.removeItem(USER_KEY);
    } catch (err) {
      console.warn('Error clearing storage on logout:', err);
    }
  };

  return (
    <AuthContext.Provider value={{ user, token, initializing, login, register, demoLogin, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);

