'use client';

import React, { createContext, useState, ReactNode, useEffect } from 'react';
import type { User } from 'firebase/auth';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, pass: string) => Promise<void>;
  logout: () => Promise<void>;
}

// Mock user for prototype login
const mockUser = {
  uid: 'mock-user-uid-12345',
  email: 'student@example.com',
  displayName: 'Valued Student',
} as User;


export const AuthContext = createContext<AuthContextType>({
  user: null,
  loading: true,
  login: async () => {},
  logout: async () => {},
});

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // On initial load, check if we have a user in session storage to persist login
  // For the prototype, we want to log in every time, so we keep this commented out.
  useEffect(() => {
    // const storedUser = sessionStorage.getItem('user');
    // if (storedUser) {
    //   setUser(JSON.parse(storedUser));
    // }
    setLoading(false);
  }, []);


  const login = async (email: string, pass: string) => {
    setLoading(true);
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 500));
    
    if (email === 'student@example.com' && pass === 'password') {
      setUser(mockUser);
      // sessionStorage.setItem('user', JSON.stringify(mockUser)); // Disabled for prototype
      setLoading(false);
    } else {
      setLoading(false);
      throw new Error('Invalid credentials');
    }
  };
  
  const logout = async () => {
    setUser(null);
    // sessionStorage.removeItem('user'); // Disabled for prototype
  };

  const value = { user, loading, login, logout };
  
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
