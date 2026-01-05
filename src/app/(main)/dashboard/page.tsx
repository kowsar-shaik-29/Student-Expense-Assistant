'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { PlusCircle } from 'lucide-react';
import StatsCards from '@/components/dashboard/stats-cards';
import RecentExpenses from '@/components/dashboard/recent-expenses';
import UpcomingDeadlines from '@/components/dashboard/upcoming-deadlines';
import AddExpenseDialog from '@/components/expenses/add-expense-dialog';
import AddDeadlineDialog from '@/components/deadlines/add-deadline-dialog';
import { onSnapshot, collection, query, where, orderBy, limit, Timestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase/client';
import type { Expense, Deadline } from '@/lib/types';


export default function DashboardPage() {
  const [isExpenseDialogOpen, setExpenseDialogOpen] = useState(false);
  const [isDeadlineDialogOpen, setDeadlineDialogOpen] = useState(false);
  
  // Mock user for prototyping without auth
  const mockUser = { uid: 'mock-user-id' };
  const user = mockUser;

  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [deadlines, setDeadlines] = useState<Deadline[]>([]);
  const [totalExpenses, setTotalExpenses] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    setLoading(true);

    const expensesCol = collection(db, 'expenses');
    const expensesQuery = query(
      expensesCol,
      where('userId', '==', user.uid),
      orderBy('createdAt', 'desc'),
      limit(10)
    );

    const deadlinesCol = collection(db, 'deadlines');
    const deadlinesQuery = query(
      deadlinesCol,
      where('userId', '==', user.uid),
      where('isPaid', '==', false),
      orderBy('dueDate', 'asc')
    );
    
    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);
    const monthlyExpensesQuery = query(
      expensesCol,
      where('userId', '==', user.uid),
      where('createdAt', '>=', Timestamp.fromDate(startOfMonth))
    );

    const unsubExpenses = onSnapshot(expensesQuery, (snapshot) => {
      const newExpenses = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Expense));
      setExpenses(newExpenses);
    });
    
    const unsubDeadlines = onSnapshot(deadlinesQuery, (snapshot) => {
      const newDeadlines = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Deadline));
      setDeadlines(newDeadlines);
    });

    const unsubMonthlyExpenses = onSnapshot(monthlyExpensesQuery, (snapshot) => {
      let total = 0;
      snapshot.forEach((doc) => {
        total += doc.data().amount;
      });
      setTotalExpenses(total);
    });

    // Combine loading states
    const allUnsubs = [unsubExpenses, unsubDeadlines, unsubMonthlyExpenses];
    
    // A simple way to manage combined loading state
    let loadedCount = 0;
    const allLoaded = () => {
      loadedCount++;
      if(loadedCount === allUnsubs.length) {
        setLoading(false);
      }
    };
    
    const unsubExpensesWithLoad = onSnapshot(expensesQuery, (snapshot) => {
      setExpenses(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Expense)));
      allLoaded();
    });
    const unsubDeadlinesWithLoad = onSnapshot(deadlinesQuery, (snapshot) => {
      setDeadlines(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Deadline)));
      allLoaded();
    });
    const unsubMonthlyExpensesWithLoad = onSnapshot(monthlyExpensesQuery, (snapshot) => {
      let total = 0;
      snapshot.forEach((doc) => { total += doc.data().amount; });
      setTotalExpenses(total);
      allLoaded();
    });


    return () => {
      unsubExpensesWithLoad();
      unsubDeadlinesWithLoad();
      unsubMonthlyExpensesWithLoad();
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
