'use client';

import { useEffect } from 'react';
import { useAuthContext } from './use-auth-context';
import { useToast } from './use-toast';
import { collection, doc, onSnapshot, writeBatch, getDoc, Timestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase/client';
import type { Deadline } from '@/lib/types';
import { differenceInCalendarDays, startOfDay, format } from 'date-fns';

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
      if (!user) return;
      const today = startOfDay(new Date());
      const todayStr = format(today, 'yyyy-MM-dd');
      const deadlines = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Deadline));
      const pointsRef = doc(db, 'users', user.uid, 'rewards', 'userPoints');
      const batch = writeBatch(db);

      let pointsChanged = false;
      const pointsDoc = await getDoc(pointsRef);
      let currentPoints = pointsDoc.exists() ? pointsDoc.data().points : 0;
      
      for (const deadline of deadlines) {
        if (deadline.isPaid || deadline.status === 'paid') continue;
        
        const dueDate = deadline.dueDate instanceof Timestamp ? deadline.dueDate.toDate() : deadline.dueDate as Date;
        const remainingDays = differenceInCalendarDays(dueDate, today);

        // --- PENALTY LOGIC ---
        if (remainingDays < 5 && remainingDays >= 0 && deadline.lastPenaltyDate !== todayStr) {
           const newPoints = Math.max(0, currentPoints - 10);
           if(newPoints !== currentPoints) {
             currentPoints = newPoints;
             pointsChanged = true;
           }
           
           batch.update(doc(db, 'users', user.uid, 'deadlines', deadline.id), {
               lastPenaltyDate: todayStr,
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

        if (newBadge !== currentBadge && currentBadge) { // Only show toast if there was a badge before
            toast({
                title: '🏆 Badge Upgraded!',
                description: `Congratulations! You've been upgraded to ${newBadge} Badge!`,
                className: 'bg-yellow-100 dark:bg-yellow-900',
            });
        }
      }

      // Commit batch only if there are changes to be made
      if (batch['_mutations'].length > 0) {
        await batch.commit().catch(err => console.error("Batch commit failed in processor:", err));
      }
    });

    return () => unsubscribe();
  }, [user, toast]);
}
