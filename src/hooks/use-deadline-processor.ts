'use client';

import { useEffect } from 'react';
import { useAuthContext } from './use-auth-context';
import { useToast } from './use-toast';
import { collection, onSnapshot, query, where, doc, writeBatch } from 'firebase/firestore';
import type { Deadline, RewardState } from '@/lib/types';
import { format, isPast, isToday } from 'date-fns';

const MAX_POINTS = 99999;
const MIN_POINTS = 0;

const getBadge = (points: number): RewardState['badge'] => {
    if (points >= 500) return 'Gold';
    if (points >= 200) return 'Silver';
    return 'Bronze';
};

export function useDeadlineProcessor() {
  const { user, db } = useAuthContext();
  const { toast } = useToast();

  useEffect(() => {
    if (!user || !user.uid || !db) return;

    const deadlinesQuery = query(
      collection(db, 'users', user.uid, 'deadlines'),
      where('isPaid', '==', false)
    );

    const unsubscribe = onSnapshot(deadlinesQuery, async (snapshot) => {
        if (!user?.uid || !db) return; // Re-check auth context

        const batch = writeBatch(db);
        const rewardsRef = doc(db, 'users', user.uid, 'rewards', 'userPoints');

        try {
            const rewardsDoc = await onSnapshot(rewardsRef, async (rewardsSnap) => {
                if (!rewardsSnap.exists()) {
                    // If rewards don't exist, they will be created elsewhere, so we can exit.
                    return;
                }
                const currentRewards = rewardsSnap.data() as RewardState;
                let currentPoints = currentRewards.points;
                let currentBadge = currentRewards.badge;

                const todayStr = format(new Date(), 'yyyy-MM-dd');

                for (const docChange of snapshot.docChanges()) {
                    const deadline = { id: docChange.doc.id, ...docChange.doc.data() } as Deadline;
                    const deadlineRef = doc(db, 'users', user.uid, 'deadlines', deadline.id);
                    const dueDate = deadline.dueDate && typeof (deadline.dueDate as any).toDate === 'function' 
                        ? (deadline.dueDate as any).toDate() 
                        : new Date();

                    const remainingDays = Math.ceil((dueDate.getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
                    
                    // --- 1. Early Payment Reward ---
                    if (docChange.type === 'modified' && deadline.status === 'paid' && !deadline.rewardApplied && remainingDays > 15) {
                        const newPoints = Math.min(MAX_POINTS, currentPoints + 50);
                        const newBadge = getBadge(newPoints);
                        
                        batch.update(rewardsRef, { points: newPoints, badge: newBadge });
                        batch.update(deadlineRef, { rewardApplied: true });
                        currentPoints = newPoints; // Update for next iteration

                        toast({ title: '🎉 Payment cleared early!', description: '+50 reward points added.'});
                    }

                    // --- 2. Late Payment Penalty ---
                    const isOverdue = isPast(dueDate) && !isToday(dueDate);
                    if (isOverdue && deadline.status !== 'paid' && deadline.lastPenaltyDate !== todayStr && remainingDays < 5) {
                         const newPoints = Math.max(MIN_POINTS, currentPoints - 10);
                         const newBadge = getBadge(newPoints);

                         batch.update(rewardsRef, { points: newPoints, badge: newBadge });
                         batch.update(deadlineRef, { lastPenaltyDate: todayStr });
                         currentPoints = newPoints; // Update for next iteration

                         toast({ variant: 'destructive', title: '⚠️ Late payment detected', description: '-10 points deducted.'});
                    }
                }

                if (!batch.isEmpty) {
                    await batch.commit();
                }
            });

        } catch (error) {
            console.error("Error in deadline processor:", error);
        }
    });

    return () => unsubscribe();
  }, [user, db, toast]);
}
