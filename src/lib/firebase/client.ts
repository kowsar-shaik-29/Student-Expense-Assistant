'use client';

import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { validatedFirebaseConfig } from './config';

// DEPRECATED: This file is deprecated in favor of the AuthProvider.
// The provider ensures a single instance of Firebase services.
// Components should use `useAuthContext` to get db and auth instances.

const app = !getApps().length ? initializeApp(validatedFirebaseConfig) : getApp();

const auth = getAuth(app);
const db = getFirestore(app);

export { app, auth, db };
