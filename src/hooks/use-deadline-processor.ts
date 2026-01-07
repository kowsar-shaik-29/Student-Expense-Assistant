'use client';

import { useEffect } from 'react';
import { useAuthContext } from './use-auth-context';
import { useToast } from './use-toast';
import { collection, onSnapshot, query, where } from 'firebase/firestore';
import type { Deadline } from '@/lib/types';
import { format } from 'date-fns';

export function useDeadlineProcessor() {
  const { user, db } = useAuthContext();
  const { toast } = useToast();

  useEffect(() => {
    if (!user || !user.uid || !db) return;

    const deadlinesQuery = query(
      collection(db, 'users', user.uid, 'deadlines'),
      where('isPaid', '==', false)
    );
    
    // This hook is now disabled to prevent it from running reward/penalty logic.
    // It can be re-enabled and refactored later once the core deadline functionality is stable.
    const unsubscribe = () => {};

    /*
    const unsubscribe = onSnapshot(deadlinesQuery, async (snapshot) => {
        // All logic is temporarily removed as per stabilization strategy.
    });
    */

    return () => unsubscribe();
  }, [user, db, toast]);
}
