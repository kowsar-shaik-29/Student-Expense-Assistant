'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { PlusCircle } from 'lucide-react';
import StatsCards from '@/components/dashboard/stats-cards';
import RecentExpenses from '@/components/dashboard/recent-expenses';
import UpcomingDeadlines from '@/components/dashboard/upcoming-deadlines';
import AddExpenseDialog from '@/components/expenses/add-expense-dialog';
import AddDeadlineDialog from '@/components/deadlines/add-deadline-dialog';
import type { Expense, Deadline } from '@/lib/types';
import { collection, onSnapshot, query, where, orderBy, limit } from 'firebase/firestore';
import { db } from '@/lib/firebase/client';
import { useAuthContext } from '@/hooks/use-auth-context';


export default function DashboardPage() {
  const { user } = useAuthContext();
  const [isExpenseDialogOpen, setExpenseDialogOpen] = useState(false);
  const [isDeadlineDialogOpen, setDeadlineDialogOpen] = useState(false);
  
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [deadlines, setDeadlines] = useState<Deadline[]>([]);
  const [totalExpenses, setTotalExpenses] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    };

    setLoading(true);

    const expensesQuery = query(
      collection(db, 'users', user.uid, 'expenses'),
      orderBy('date', 'desc'),
      limit(10)
    );

    const deadlinesQuery = query(
      collection(db, 'users', user.uid, 'deadlines'),
      where('isPaid', '==', false),
      orderBy('dueDate', 'asc')
    );

    const unsubscribeExpenses = onSnapshot(expensesQuery, (snapshot) => {
      const fetchedExpenses = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Expense));
      setExpenses(fetchedExpenses);
      const currentMonth = new Date().getMonth();
      const total = fetchedExpenses
        .filter(exp => {
            if(exp.date && typeof (exp.date as any).toDate === 'function') {
                return (exp.date as any).toDate().getMonth() === currentMonth
            }
            return false;
        })
        .reduce((sum, exp) => sum + exp.amount, 0);
      setTotalExpenses(total);
      setLoading(false);
    });

    const unsubscribeDeadlines = onSnapshot(deadlinesQuery, (snapshot) => {
      const fetchedDeadlines = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Deadline));
      setDeadlines(fetchedDeadlines);
    });

    return () => {
      unsubscribeExpenses();
      unsubscribeDeadlines();
    };
  }, [user]);


  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground">
            Here&apos;s a quick overview of your finances.
          </p>
        </div>
        <div className="flex gap-2">
          <Button onClick={() => setDeadlineDialogOpen(true)}>
            <PlusCircle className="mr-2 h-4 w-4" />
            Add Deadline
          </Button>
          <Button onClick={() => setExpenseDialogOpen(true)}>
            <PlusCircle className="mr-2 h-4 w-4" />
            Add Expense
          </Button>
        </div>
      </div>

      <StatsCards totalExpenses={totalExpenses} loading={loading} />

      <div className="grid gap-6 lg:grid-cols-2">
        <RecentExpenses expenses={expenses} loading={loading} />
        <UpcomingDeadlines deadlines={deadlines} loading={loading} />
      </div>

      <AddExpenseDialog open={isExpenseDialogOpen} onOpenChange={setExpenseDialogOpen} />
      <AddDeadlineDialog open={isDeadlineDialogOpen} onOpenChange={setDeadlineDialogOpen} />
    </div>
  );
}
