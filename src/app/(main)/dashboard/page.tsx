'use client';

import { useState, useEffect, useMemo } from 'react';
import { collection, onSnapshot, query, orderBy, where, Timestamp } from 'firebase/firestore';
import { startOfMonth, endOfMonth } from 'date-fns';
import type { Expense, Deadline, Budget } from '@/lib/types';
import { db } from '@/lib/firebase/client';
import { useAuthContext } from '@/hooks/use-auth-context';
import { Button } from '@/components/ui/button';
import { PlusCircle } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import StatsCards from '@/components/dashboard/stats-cards';
import RecentExpenses from '@/components/dashboard/recent-expenses';
import UpcomingDeadlines from '@/components/dashboard/upcoming-deadlines';
import AddExpenseDialog from '@/components/expenses/add-expense-dialog';

export default function DashboardPage() {
  const { user } = useAuthContext();
  const [isExpenseDialogOpen, setExpenseDialogOpen] = useState(false);
  
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [deadlines, setDeadlines] = useState<Deadline[]>([]);
  const [budget, setBudget] = useState<Budget | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    setLoading(true);
    const now = new Date();
    const monthStart = startOfMonth(now);

    const expensesQuery = query(
      collection(db, 'users', user.uid, 'expenses'),
      orderBy('date', 'desc')
    );
    const deadlinesQuery = query(
      collection(db, 'users', user.uid, 'deadlines'),
       where('isPaid', '==', false),
       orderBy('dueDate', 'asc')
    );
    const budgetQuery = query(
      collection(db, 'users', user.uid, 'budgets'),
       where('month', '==', Timestamp.fromDate(monthStart))
    );

    const unsubExpenses = onSnapshot(expensesQuery, (snapshot) => {
      const fetchedExpenses = snapshot.docs.map(
        (doc) => ({ id: doc.id, ...doc.data() } as Expense)
      );
      setExpenses(fetchedExpenses);
       setLoading(false);
    });

    const unsubDeadlines = onSnapshot(deadlinesQuery, (snapshot) => {
      const fetchedDeadlines = snapshot.docs.map(
        (doc) => ({ id: doc.id, ...doc.data() } as Deadline)
      );
      setDeadlines(fetchedDeadlines);
    });
    
    const unsubBudget = onSnapshot(budgetQuery, (snapshot) => {
        if (!snapshot.empty) {
            const budgetDoc = snapshot.docs[0];
            setBudget({ id: budgetDoc.id, ...budgetDoc.data() } as Budget);
        } else {
            // Set a default mock budget if none exists for the month
            setBudget({
                id: 'mock-budget',
                monthlyLimit: 5000,
                weeklyLimit: 1250,
                dailyLimit: 180,
                categoryBudgets: { Food: 2000, Travel: 1000 },
                month: Timestamp.fromDate(startOfMonth(new Date()))
            });
        }
    });

    return () => {
      unsubExpenses();
      unsubDeadlines();
      unsubBudget();
    };
  }, [user]);

  const monthlyExpenses = useMemo(() => {
    const now = new Date();
    const monthStart = startOfMonth(now);
    const monthEnd = endOfMonth(now);
    return expenses.filter((expense) => {
      const expenseDate = expense.date instanceof Timestamp ? expense.date.toDate() : expense.date;
      return expenseDate >= monthStart && expenseDate <= monthEnd;
    });
  }, [expenses]);
  
  const totalMonthlySpending = useMemo(() => {
    return monthlyExpenses.reduce((sum, exp) => sum + exp.amount, 0);
  }, [monthlyExpenses]);

  const remainingBudget = useMemo(() => {
    if (!budget) return 0;
    return budget.monthlyLimit - totalMonthlySpending;
  }, [budget, totalMonthlySpending]);

  const recentExpenses = useMemo(() => {
    return expenses.slice(0, 10);
  }, [expenses]);

  return (
    <>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Welcome to your Expense Assistant
          </h1>
          <p className="text-muted-foreground">
            Track and manage your spending with ease.
          </p>
        </div>
        <Button onClick={() => setExpenseDialogOpen(true)}>
          <PlusCircle className="mr-2 h-4 w-4" />
          Add Expense
        </Button>
      </div>

      <div className="grid gap-6">
        <StatsCards 
          totalExpenses={totalMonthlySpending}
          remainingBudget={remainingBudget}
          rewardPoints={1337} // Mock data
          badge="Gold" // Mock data
          loading={loading}
        />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <RecentExpenses expenses={recentExpenses} loading={loading} />
            <UpcomingDeadlines deadlines={deadlines} loading={loading} />
        </div>
      </div>

      <AddExpenseDialog
        open={isExpenseDialogOpen}
        onOpenChange={setExpenseDialogOpen}
      />
    </>
  );
}
