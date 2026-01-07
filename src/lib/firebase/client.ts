'use client';

import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { validatedFirebaseConfig } from './config';

const app = !getApps().length ? initializeApp(validatedFirebaseConfig) : getApp();

export const auth = getAuth(app);
export const db = getFirestore(app);
