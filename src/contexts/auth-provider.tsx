'use client';

import React, { createContext, useEffect, useState, ReactNode } from 'react';
import type { User } from 'firebase/auth';
import type { UserProfile } from '@/lib/types';

interface AuthContextType {
  user: User | null;
  userProfile: UserProfile | null;
  loading: boolean;
}

// Mock user for prototype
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
});

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  // For the prototype, we'll just use a mock user and skip Firebase auth.
  const [user, setUser] = useState<User | null>(mockUser);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(mockUserProfile);
  const [loading, setLoading] = useState(false); // Set loading to false as we are not fetching anything

  const value = { user, userProfile, loading };

  // The original Firebase auth logic is commented out below for future reference.
  /*
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (authUser) => {
      setUser(authUser);
      if (authUser) {
        const userRef = doc(db, 'users', authUser.uid);
        const unsubProfile = onSnapshot(userRef, (snapshot) => {
          if (snapshot.exists()) {
            setUserProfile(snapshot.data() as UserProfile);
          } else {
            // Create user profile if it doesn't exist
            const newUserProfile: UserProfile = {
              uid: authUser.uid,
              email: authUser.email!,
              displayName: authUser.displayName,
              hasOnboarded: false,
              createdAt: serverTimestamp() as any, // Let server set time
            };
            setDoc(userRef, newUserProfile).catch(console.error);
          }
          setLoading(false);
        });
        return () => unsubProfile();
      } else {
        setUserProfile(null);
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);
  */
  
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
