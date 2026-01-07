'use client';

import React, { createContext, useState, ReactNode, useEffect } from 'react';
import type { User } from 'firebase/auth';
import { initializeApp, getApps, getApp, type FirebaseApp } from 'firebase/app';
import { getAuth, type Auth } from 'firebase/auth';
import { getFirestore, doc, type Firestore } from 'firebase/firestore';
import { validatedFirebaseConfig } from '@/lib/firebase/config';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, pass: string) => Promise<void>;
  logout: () => Promise<void>;
  app: FirebaseApp | null;
  auth: Auth | null;
  db: Firestore | null;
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
  app: null,
  auth: null,
  db: null,
});

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [firebaseApp, setFirebaseApp] = useState<FirebaseApp | null>(null);
  const [auth, setAuth] = useState<Auth | null>(null);
  const [db, setDb] = useState<Firestore | null>(null);

  useEffect(() => {
    const app = !getApps().length ? initializeApp(validatedFirebaseConfig) : getApp();
    const authInstance = getAuth(app);
    const dbInstance = getFirestore(app);

    setFirebaseApp(app);
    setAuth(authInstance);
    setDb(dbInstance);

    setLoading(false);
  }, []);


  const login = async (email: string, pass: string) => {
    setLoading(true);
    await new Promise(resolve => setTimeout(resolve, 500));
    
    if (email === 'student@example.com' && pass === 'password') {
      setUser(mockUser);
      setLoading(false);
    } else {
      setLoading(false);
      throw new Error('Invalid credentials');
    }
  };
  
  const logout = async () => {
    setUser(null);
  };

  const value = { user, loading, login, logout, app: firebaseApp, auth, db };
  
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
