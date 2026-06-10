import { useState, useCallback } from 'react';
import { User } from '../types';
import { mockUsers } from '../data/mockData';

export const useAuth = () => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  const login = useCallback((username: string, password: string): boolean => {
    const foundUser = mockUsers.find(
      u => u.username === username && u.password === password
    );
    if (foundUser) {
      setUser(foundUser);
      setIsLoggedIn(true);
      return true;
    }
    return false;
  }, []);

  const register = useCallback((username: string, realName: string, password: string): boolean => {
    const exists = mockUsers.find(u => u.username === username);
    if (exists) {
      return false;
    }
    const newUser: User = {
      id: mockUsers.length + 1,
      username,
      password,
      realName,
      isAdmin: false,
      status: 1,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    mockUsers.push(newUser);
    return true;
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    setIsLoggedIn(false);
  }, []);

  return {
    user,
    isLoggedIn,
    login,
    register,
    logout,
  };
};