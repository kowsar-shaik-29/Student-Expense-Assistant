'use client';

import { useState, useEffect, useMemo } from 'react';
import { collection, onSnapshot, query, orderBy, where, Timestamp, doc, setDoc, addDoc, serverTimestamp } from 'firebase/firestore';
import { startOfMonth, endOfMonth } from 'date-fns';
import type { Expense, Deadline, Budget, RewardState } from '@/lib/types';
import { db } from '@/lib/firebase/client';
import { useAuthContext } from '@/hooks/use-auth-context';
import { useDeadlineProcessor } from '@/hooks/use-deadline-processor';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { PlusCircle } from 'lucide-react';
import StatsCards from '@/components/dashboard/stats-cards';
import RecentExpenses from '@/components/dashboard/recent-expenses';
import UpcomingDeadlines from '@/components/dashboard/upcoming-deadlines';
import AddExpenseDialog from '@/components/expenses/add-expense-dialog';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Terminal } from 'lucide-react';
import { DetectedTransactionCard } from '@/components/auto-detect/detected-transaction-card';
import { detectExpenseFromSMS, type DetectExpenseFromSMSOutput } from '@/ai/flows/auto-detect-expense-from-sms';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Loader2, ArrowDownCircle, ArrowUpCircle, Bot } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { EXPENSE_CATEGORIES } from '@/lib/constants';

function getBadge(points: number): 'Bronze' | 'Silver' | 'Gold' {
    if (points >= 500) return 'Gold';
    if (points >= 200) return 'Silver';
    return 'Bronze';
}

export default function DashboardPage() {
  const { user } = useAuthContext();
  useDeadlineProcessor(); // This hook handles alerts and penalties
  const { toast } = useToast();

  const [isExpenseDialogOpen, setExpenseDialogOpen] = useState(false);
  
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [deadlines, setDeadlines] = useState<Deadline[]>([]);
  const [budget, setBudget] = useState<Budget | null>(null);
  const [rewards, setRewards] = useState<RewardState>({ id: 'userPoints', points: 0, badge: 'Bronze' });
  const [loading, setLoading] = useState(true);

  // State for auto-detection feature
  const [detectedTransaction, setDetectedTransaction] = useState<DetectExpenseFromSMSOutput | null>(null);
  const [isConfirmOpen, setConfirmOpen] = useState(false);
  const [isParsing, setIsParsing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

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
    
    const pointsRef = doc(db, 'users', user.uid, 'rewards', 'userPoints');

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
    
    const unsubRewards = onSnapshot(pointsRef, (doc) => {
        if (doc.exists()) {
            const data = doc.data() as Omit<RewardState, 'id' | 'badge'>;
            const currentBadge = getBadge(data.points);
            const badgeInDb = (doc.data() as RewardState).badge;

            if (badgeInDb !== currentBadge) {
                setDoc(pointsRef, { badge: currentBadge }, { merge: true });
                if (badgeInDb) { // Don't show toast on first load
                     toast({
                        title: '🎉 Badge Upgraded!',
                        description: `Congratulations! You've earned the ${currentBadge} badge.`,
                        className: 'bg-yellow-100 dark:bg-yellow-900',
                    });
                }
            }
            setRewards({ id: 'userPoints', points: data.points, badge: currentBadge });
        } else {
            // Initialize points if they don't exist
            const initialRewards = { points: 100, badge: 'Bronze' };
            setDoc(pointsRef, initialRewards);
            setRewards({ id: 'userPoints', ...initialRewards });
        }
    });

    return () => {
      unsubExpenses();
      unsubDeadlines();
      unsubBudget();
      unsubRewards();
    };
  }, [user, toast]);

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

  const handleParseSms = async (sms: string) => {
    setIsParsing(true);
    try {
      const result = await detectExpenseFromSMS({ smsMessage: sms });
      setDetectedTransaction(result);
      setConfirmOpen(true);
    } catch (error) {
      console.error(error);
      toast({
        variant: 'destructive',
        title: 'Parsing Failed',
        description: 'Could not detect transaction details from the message.',
      });
    } finally {
      setIsParsing(false);
    }
  };

  const handleConfirmSave = async () => {
    if (!user || !detectedTransaction) return;
    setIsSaving(true);
    
    try {
      if (detectedTransaction.transactionType === 'Debit') {
        const category = EXPENSE_CATEGORIES.some(c => c.value === detectedTransaction.detectedCategory) 
          ? detectedTransaction.detectedCategory 
          : 'Other';

        await addDoc(collection(db, 'users', user.uid, 'expenses'), {
          title: detectedTransaction.source,
          amount: detectedTransaction.amount,
          category: category,
          paymentMethod: 'Auto-detected',
          note: `Auto-detected from SMS`,
          date: serverTimestamp(),
          createdAt: serverTimestamp(),
        });
        toast({ title: 'Success!', description: 'Expense added successfully.' });

      } else if (detectedTransaction.transactionType === 'Credit') {
         await addDoc(collection(db, 'users', user.uid, 'credits'), {
          amount: detectedTransaction.amount,
          source: detectedTransaction.source,
          note: 'Auto-detected refund',
          createdAt: serverTimestamp(),
        });
        toast({ title: 'Success!', description: 'Credit recorded. Your budget has been updated.' });
      }

      setConfirmOpen(false);
      setDetectedTransaction(null);
    } catch (error) {
       console.error(error);
      toast({ variant: 'destructive', title: 'Save failed', description: 'Could not save the transaction.' });
    } finally {
      setIsSaving(false);
    }
  };

  const isDebit = detectedTransaction?.transactionType === 'Debit';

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
              <UpcomingDeadlines deadlines={deadlines.slice(0,5)} loading={loading} />
              <DetectedTransactionCard onParse={handleParseSms} loading={isParsing} />
            </div>
        </div>
      </div>

      <AddExpenseDialog
        open={isExpenseDialogOpen}
        onOpenChange={setExpenseDialogOpen}
      />

      {detectedTransaction && (
        <Dialog open={isConfirmOpen} onOpenChange={setConfirmOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                {isDebit ? <ArrowDownCircle className="text-destructive"/> : <ArrowUpCircle className="text-green-500" />}
                {isDebit ? 'Debit Detected!' : 'Credit Detected!'}
              </DialogTitle>
              <DialogDescription>
                {isDebit
                    ? 'Do you want to add this as an expense? This will be deducted from your budget.'
                    : 'Do you want to add this amount back to your budget?'
                }
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
                <div className="flex justify-between items-center">
                    <span className="text-muted-foreground">Amount</span>
                    <span className="font-bold text-lg">₹{detectedTransaction.amount.toFixed(2)}</span>
                </div>
                 <div className="flex justify-between items-center">
                    <span className="text-muted-foreground">Source</span>
                    <span className="font-medium">{detectedTransaction.source}</span>
                </div>
                {isDebit && (
                    <div className="flex justify-between items-center">
                        <span className="text-muted-foreground">Detected Category</span>
                        <Badge variant="outline">{detectedTransaction.detectedCategory}</Badge>
                    </div>
                )}
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setConfirmOpen(false)}>Cancel</Button>
              <Button onClick={handleConfirmSave} disabled={isSaving}>
                {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Confirm
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </>
  );
}
