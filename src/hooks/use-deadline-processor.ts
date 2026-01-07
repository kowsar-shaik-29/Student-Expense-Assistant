'use client';

import { useEffect } from 'react';
import { useAuthContext } from './use-auth-context';
import { useToast } from './use-toast';
import { collection, doc, onSnapshot, updateDoc, setDoc, getDoc, Timestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase/client';
import type { Deadline } from '@/lib/types';
import { differenceInCalendarDays, startOfDay } from 'date-fns';

export function useDeadlineProcessor() {
  const { user } = useAuthContext();
  const { toast } = useToast();

  useEffect(() => {
    if (!user) return;

    const deadlinesQuery = collection(db, 'users', user.uid, 'deadlines');
    const pointsRef = doc(db, 'users', user.uid, 'rewards', 'userPoints');

    const unsubscribe = onSnapshot(deadlinesQuery, (snapshot) => {
      const today = startOfDay(new Date());
      const deadlines = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Deadline));
      
      deadlines.forEach(async (deadline) => {
        if (deadline.isPaid || deadline.status === 'paid') return;
        
        const dueDate = deadline.dueDate instanceof Timestamp ? deadline.dueDate.toDate() : deadline.dueDate;
        const remainingDays = differenceInCalendarDays(dueDate, today);

        // Reset daily penalty flag if a new day has started
        const lastPenaltyDate = (deadline as any).lastPenaltyDate?.toDate();
        if (deadline.pointsDeducted && (!lastPenaltyDate || differenceInCalendarDays(today, lastPenaltyDate) > 0)) {
            await updateDoc(doc(db, 'users', user.uid, 'deadlines', deadline.id), {
                pointsDeducted: false
            });
             deadline.pointsDeducted = false; // Update local state
        }
        
        // --- PENALTY LOGIC ---
        if (remainingDays < 5 && remainingDays >= 0 && !deadline.pointsDeducted) {
           const pointsDoc = await getDoc(pointsRef);
           const currentPoints = pointsDoc.exists() ? pointsDoc.data().points : 100;
           const newPoints = Math.max(0, currentPoints - 10);
           
           await setDoc(pointsRef, { points: newPoints }, { merge: true });
           await updateDoc(doc(db, 'users', user.uid, 'deadlines', deadline.id), {
               pointsDeducted: true,
               lastPenaltyDate: Timestamp.fromDate(today),
           });
           
           toast({
               variant: 'destructive',
               title: 'Penalty Applied: -10 Points',
               description: `Deadline for "${deadline.title}" is approaching.`,
           });
        }
        
        // --- ALERT LOGIC ---
        const alertDays = [15, 10, 5, 4, 3, 2, 1, 0];
        if (alertDays.includes(remainingDays) && deadline.lastAlertSent !== remainingDays) {
            toast({
                title: `⚠️ Deadline Alert: ${deadline.title}`,
                description: `Due in ${remainingDays === 0 ? 'today' : `${remainingDays} day(s)`}. Please clear the payment.`,
            });
            await updateDoc(doc(db, 'users', user.uid, 'deadlines', deadline.id), {
                lastAlertSent: remainingDays,
            });
        }
      });
    });

    return () => unsubscribe();
  }, [user, toast]);
}
