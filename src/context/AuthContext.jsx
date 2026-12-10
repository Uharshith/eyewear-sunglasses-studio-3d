import React, { createContext, useContext, useState, useEffect } from 'react';
import { loginUserApi, registerUserApi, syncUserNestedData } from '../api/eyewearApi';

const AuthContext = createContext(null);
const STORAGE_KEY = 'lumiere_active_user';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  useEffect(() => {
    if (user) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
  }, [user]);

  const login = async (email, password) => {
    const authenticatedUser = await loginUserApi(email, password);
    setUser(authenticatedUser);
    return authenticatedUser;
  };

  const register = async (formData) => {
    const createdUser = await registerUserApi(formData);
    setUser(createdUser);
    return createdUser;
  };

  const logout = () => {
    setUser(null);
  };

  const updateCurrentUserNested = async (partialPayload) => {
    if (!user) throw new Error('Please sign in to continue');
    const updatedUser = await syncUserNestedData(user.id, partialPayload);
    setUser(updatedUser);
    return updatedUser;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAdmin: user?.role === 'admin',
        isCustomer: user?.role === 'customer',
        login,
        register,
        logout,
        updateCurrentUserNested,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
