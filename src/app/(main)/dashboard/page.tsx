'use client';

import { useState, useEffect, useMemo } from 'react';
import { collection, onSnapshot, query, orderBy, where, Timestamp } from 'firebase/firestore';
import { startOfMonth, endOfMonth } from 'date-fns';
import type { Expense, Deadline, Budget, RewardState } from '@/lib/types';
import { db } from '@/lib/firebase/client';
import { useAuthContext } from '@/hooks/use-auth-context';
import { useDeadlineProcessor } from '@/hooks/use-deadline-processor';
import { Button } from '@/components/ui/button';
import { PlusCircle } from 'lucide-react';
import StatsCards from '@/components/dashboard/stats-cards';
import RecentExpenses from '@/components/dashboard/recent-expenses';
import UpcomingDeadlines from '@/components/dashboard/upcoming-deadlines';
import AddExpenseDialog from '@/components/expenses/add-expense-dialog';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Terminal, Wand2 } from 'lucide-react';
import Link from 'next/link';

export default function DashboardPage() {
  const { user } = useAuthContext();
  useDeadlineProcessor(); 
  
  const [isExpenseDialogOpen, setExpenseDialogOpen] = useState(false);
  
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [deadlines, setDeadlines] = useState<Deadline[]>([]);
  const [budget, setBudget] = useState<Budget | null>(null);
  const [rewards, setRewards] = useState<RewardState>({ id: 'userPoints', points: 0, badge: 'Bronze' });
  const [loading, setLoading] = useState(true);

  const activePenalties = useMemo(() => {
    const today = new Date();
    return deadlines.filter(d => {
        const dueDate = d.dueDate instanceof Date ? d.dueDate : (d.dueDate as any).toDate();
        const remainingDays = (dueDate.getTime() - today.getTime()) / (1000 * 3600 * 24);
        return !d.isPaid && remainingDays < 5 && remainingDays >=0;
    }).length > 0;
  }, [deadlines]);


  useEffect(() => {
    if (!user) {
        setLoading(false);
        return;
    };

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
    
    const pointsRef = query(collection(db, 'users', user.uid, 'rewards'));

    const unsubExpenses = onSnapshot(expensesQuery, (snapshot) => {
      const fetchedExpenses = snapshot.docs.map(
        (doc) => ({ id: doc.id, ...doc.data() } as Expense)
      );
      setExpenses(fetchedExpenses);
       setLoading(false);
    }, () => setLoading(false));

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
    
    const unsubRewards = onSnapshot(pointsRef, (snapshot) => {
      if (!snapshot.empty) {
        const doc = snapshot.docs[0];
        setRewards({ id: doc.id, ...doc.data() } as RewardState);
      }
    });

    return () => {
      unsubExpenses();
      unsubDeadlines();
      unsubBudget();
      unsubRewards();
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
    return expenses.slice(0, 5);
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

      {activePenalties && (
         <Alert variant="destructive" className="mb-6">
            <Terminal className="h-4 w-4" />
            <AlertTitle>Penalty Active!</AlertTitle>
            <AlertDescription>
                You have deadlines approaching in less than 5 days. Points are being deducted daily.
            </AlertDescription>
        </Alert>
      )}

      <div className="grid gap-6">
        <StatsCards 
          totalExpenses={totalMonthlySpending}
          remainingBudget={remainingBudget}
          rewardPoints={rewards.points} 
          badge={rewards.badge || 'Bronze'}
          loading={loading}
        />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <RecentExpenses expenses={recentExpenses} loading={loading} />
            </div>
            <div className="grid gap-6">
              <UpcomingDeadlines deadlines={deadlines.slice(0,3)} loading={loading} />
               <Alert>
                  <Wand2 className="h-4 w-4" />
                  <AlertTitle>New! Auto-Detect Expenses</AlertTitle>
                  <AlertDescription>
                    Try our new AI-powered SMS parsing feature to automatically add expenses.
                     <Button asChild variant="link" className="p-0 h-auto ml-1">
                      <Link href="/auto-detect">Try it now &rarr;</Link>
                    </Button>
                  </AlertDescription>
              </Alert>
            </div>
        </div>
      </div>

      <AddExpenseDialog
        open={isExpenseDialogOpen}
        onOpenChange={setExpenseDialogOpen}
      />
    </>
  );
}
