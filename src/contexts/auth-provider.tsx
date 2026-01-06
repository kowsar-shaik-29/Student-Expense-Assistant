'use client';

import React, { createContext, useEffect, useState, ReactNode } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { doc, onSnapshot, setDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from '@/lib/firebase/client';
import type { UserProfile } from '@/lib/types';

interface AuthContextType {
  user: User | null;
  userProfile: UserProfile | null;
  loading: boolean;
  login: (user: User) => void;
  logout: () => void;
}

// Mock user for prototype login
const mockUser = {
  uid: 'mock-user-id',
  email: 'student@example.com',
  displayName: 'Mock Student',
} as User;

const mockUserProfile: UserProfile = {
  uid: 'mock-user-id',
  email: 'student@example.com',
  displayName: 'Mock Student',
  hasOnboarded: true,
  createdAt: new Date(),
}

export const AuthContext = createContext<AuthContextType>({
  user: null,
  userProfile: null,
  loading: true,
  login: () => {},
  logout: () => {},
});

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  // This is a mock login for prototype purposes.
  const login = (loggedInUser: User) => {
    // In a real scenario, this would come after successful Firebase login.
    // Here we'll just set the mock user.
    if (loggedInUser.email === 'student@example.com') {
      setUser(mockUser);
      setUserProfile(mockUserProfile);
    }
    setLoading(false);
  };
  
  const logout = () => {
      setUser(null);
      setUserProfile(null);
      setLoading(false);
  };


  useEffect(() => {
    // This effect keeps the component simple for now.
    // In a real app, you'd use onAuthStateChanged here to persist sessions.
    setLoading(false);
  }, []);

  const value = { user, userProfile, loading, login, logout };
  
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
