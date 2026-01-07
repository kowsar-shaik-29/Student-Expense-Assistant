'use client';

import { useEffect } from 'react';
import { useAuthContext } from './use-auth-context';
import { useToast } from './use-toast';
import { collection, doc, onSnapshot, updateDoc, setDoc, getDoc, Timestamp, writeBatch } from 'firebase/firestore';
import { db } from '@/lib/firebase/client';
import type { Deadline, RewardState } from '@/lib/types';
import { differenceInCalendarDays, startOfDay } from 'date-fns';

const getBadge = (points: number): 'Bronze' | 'Silver' | 'Gold' => {
    if (points >= 500) return 'Gold';
    if (points >= 200) return 'Silver';
    return 'Bronze';
};

export function useDeadlineProcessor() {
  const { user } = useAuthContext();
  const { toast } = useToast();

  useEffect(() => {
    if (!user) return;

    const deadlinesQuery = collection(db, 'users', user.uid, 'deadlines');
    
    const unsubscribe = onSnapshot(deadlinesQuery, async (snapshot) => {
      const today = startOfDay(new Date());
      const deadlines = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Deadline));
      const pointsRef = doc(db, 'users', user.uid, 'rewards', 'userPoints');
      const batch = writeBatch(db);

      let pointsChanged = false;
      const pointsDoc = await getDoc(pointsRef);
      let currentPoints = pointsDoc.exists() ? pointsDoc.data().points : 0;
      
      for (const deadline of deadlines) {
        if (deadline.isPaid || deadline.status === 'paid') continue;
        
        const dueDate = deadline.dueDate instanceof Timestamp ? deadline.dueDate.toDate() : deadline.dueDate;
        const remainingDays = differenceInCalendarDays(dueDate, today);

        // --- PENALTY LOGIC ---
        const lastPenaltyDate = (deadline as any).lastPenaltyDate?.toDate();
        const hasBeenPenalizedToday = lastPenaltyDate && differenceInCalendarDays(today, lastPenaltyDate) === 0;

        if (remainingDays < 5 && remainingDays >= 0 && !hasBeenPenalizedToday) {
           const newPoints = Math.max(0, currentPoints - 10);
           if(newPoints !== currentPoints) {
             currentPoints = newPoints;
             pointsChanged = true;
           }
           
           batch.update(doc(db, 'users', user.uid, 'deadlines', deadline.id), {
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
            batch.update(doc(db, 'users', user.uid, 'deadlines', deadline.id), {
                lastAlertSent: remainingDays,
            });
        }
      }

      if (pointsChanged) {
        const currentBadge = pointsDoc.exists() ? pointsDoc.data().badge : 'Bronze';
        const newBadge = getBadge(currentPoints);
        batch.set(pointsRef, { points: currentPoints, badge: newBadge }, { merge: true });

        if (newBadge !== currentBadge) {
            toast({
                title: '🏆 Congratulations!',
                description: `You've been upgraded to ${newBadge} Badge!`,
                className: 'bg-yellow-100 dark:bg-yellow-900',
            });
        }
      }

      await batch.commit();
    });

    return () => unsubscribe();
  }, [user, toast]);
}
