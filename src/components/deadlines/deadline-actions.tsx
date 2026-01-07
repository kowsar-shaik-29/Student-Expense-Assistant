'use client';

import { useState } from 'react';
import { doc, writeBatch, getDoc, serverTimestamp, deleteDoc } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { useAuthContext } from '@/hooks/use-auth-context';
import type { Deadline } from '@/lib/types';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { MoreVertical, CheckCircle, Trash2 } from 'lucide-react';
import AddExpenseDialog from '../expenses/add-expense-dialog';
import { differenceInCalendarDays, startOfDay } from 'date-fns';
import { Timestamp } from 'firebase/firestore';

function toDate(timestamp: any): Date {
  if (timestamp instanceof Date) return timestamp;
  if (timestamp instanceof Timestamp) return timestamp.toDate();
  if (timestamp && typeof timestamp.toDate === 'function') return timestamp.toDate();
  return new Date(NaN);
}

const getBadge = (points: number): 'Bronze' | 'Silver' | 'Gold' => {
    if (points >= 500) return 'Gold';
    if (points >= 200) return 'Silver';
    return 'Bronze';
};


export function DeadlineActions({ deadline }: { deadline: Deadline }) {
  const { user, db } = useAuthContext();
  const { toast } = useToast();
  const [isDeleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [isExpenseDialogOpen, setExpenseDialogOpen] = useState(false);
  const [expenseDefaultValues, setExpenseDefaultValues] = useState({});

  const handleMarkAsPaid = async (andAddExpense: boolean) => {
    if (!user || !user.uid || !deadline.id || !db) return;

    const deadlineRef = doc(db, 'users', user.uid, 'deadlines', deadline.id);
    const pointsRef = doc(db, 'users', user.uid, 'rewards', 'userPoints');
    const batch = writeBatch(db);
    
    try {
      const deadlineDoc = await getDoc(deadlineRef);
      if (!deadlineDoc.exists() || deadlineDoc.data().isPaid) {
        toast({ variant: "destructive", title: "Error", description: "Deadline already paid or does not exist." });
        return;
      }
      
      // 1. Update deadline status
      batch.update(deadlineRef, { isPaid: true, status: 'paid' });
      
      // --- REWARD LOGIC ---
      const dueDate = toDate(deadline.dueDate);
      const remainingDays = differenceInCalendarDays(dueDate, startOfDay(new Date()));

      if (remainingDays > 15 && !deadline.rewardApplied) {
          const pointsDoc = await getDoc(pointsRef);
          const currentPoints = pointsDoc.exists() ? pointsDoc.data().points : 0;
          const currentBadge = pointsDoc.exists() ? pointsDoc.data().badge : 'Bronze';

          const newPoints = currentPoints + 50;
          const newBadge = getBadge(newPoints);
          
          batch.set(pointsRef, { points: newPoints, badge: newBadge }, { merge: true });
          batch.update(deadlineRef, { rewardApplied: true });
          
          toast({
              title: '🎉 Early Payment Reward!',
              description: '+50 reward points added to your account.',
              className: 'bg-green-100 dark:bg-green-900',
          });

          if (newBadge !== currentBadge) {
              toast({
                title: '🏆 Badge Upgraded!',
                description: `Congratulations! You've been upgraded to ${newBadge} Badge!`,
                className: 'bg-yellow-100 dark:bg-yellow-900',
              });
          }
      }

      // 2. Commit all changes
      await batch.commit();
      toast({ title: 'Success', description: 'Deadline marked as paid.' });

      // 3. Optionally open expense dialog
      if (andAddExpense && deadline.amount) {
        setExpenseDefaultValues({
            title: `Payment for ${deadline.title}`,
            amount: deadline.amount,
            category: 'Fees',
            note: `Associated with deadline: ${deadline.title}`,
            date: new Date()
        });
        setExpenseDialogOpen(true);
      }
    } catch (error) {
      console.error("Failed to mark as paid:", error);
      toast({ variant: 'destructive', title: 'Error', description: 'Failed to update deadline.' });
    }
  };

  const handleDelete = async () => {
    if (!user || !user.uid || !deadline.id || !db) return;
    const deadlineRef = doc(db, 'users', user.uid, 'deadlines', deadline.id);
    try {
        await deleteDoc(deadlineRef);
        toast({ title: 'Success', description: 'Deadline deleted.' });
    } catch (error) {
        toast({ variant: 'destructive', title: 'Error', description: 'Failed to delete deadline.' });
    }
    setDeleteDialogOpen(false);
  };

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon" className="h-8 w-8 opacity-50 group-hover:opacity-100 disabled:opacity-30" disabled={deadline.isPaid}>
            <MoreVertical className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onClick={() => handleMarkAsPaid(false)} disabled={deadline.isPaid}>
            <CheckCircle className="mr-2 h-4 w-4" />
            <span>Mark as Paid</span>
          </DropdownMenuItem>
           <DropdownMenuItem onClick={() => handleMarkAsPaid(true)} disabled={!deadline.amount || deadline.isPaid}>
            <CheckCircle className="mr-2 h-4 w-4" />
            <span>Pay & Add Expense</span>
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={() => setDeleteDialogOpen(true)} className="text-destructive">
            <Trash2 className="mr-2 h-4 w-4" />
            <span>Delete</span>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the deadline for &quot;{deadline.title}&quot;.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive hover:bg-destructive/90">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      
      <AddExpenseDialog 
        open={isExpenseDialogOpen} 
        onOpenChange={setExpenseDialogOpen} 
        defaultValues={expenseDefaultValues}
      />
    </>
  );
}
