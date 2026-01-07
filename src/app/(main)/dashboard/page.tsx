'use client';

import { useState, useEffect, useMemo, useCallback } from 'react';
import { collection, onSnapshot, query, orderBy } from 'firebase/firestore';
import { endOfMonth, format, startOfMonth } from 'date-fns';
import type { Expense } from '@/lib/types';
import { db } from '@/lib/firebase/client';
import { useAuthContext } from '@/hooks/use-auth-context';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PlusCircle } from 'lucide-react';
import ExpenseList from '@/components/expenses/expense-list';
import ExpenseDialog from '@/components/expenses/expense-dialog';
import { Skeleton } from '@/components/ui/skeleton';
import { DatePickerWithPresets } from '@/components/ui/date-picker-with-presets';
import type { DateRange } from 'react-day-picker';

export default function DashboardPage() {
  const { user } = useAuthContext();
  const [isExpenseDialogOpen, setExpenseDialogOpen] = useState(false);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedExpense, setSelectedExpense] = useState<Expense | null>(null);
  const [dateRange, setDateRange] = useState<{ from: Date; to: Date }>({
    from: startOfMonth(new Date()),
    to: endOfMonth(new Date()),
  });

  useEffect(() => {
    if (!user) return;

    setLoading(true);
    const expensesQuery = query(
      collection(db, 'users', user.uid, 'expenses'),
      orderBy('date', 'desc')
    );

    const unsubscribe = onSnapshot(expensesQuery, (snapshot) => {
      const fetchedExpenses = snapshot.docs.map(
        (doc) => ({ id: doc.id, ...doc.data() } as Expense)
      );
      setExpenses(fetchedExpenses);
      setLoading(false);
    }, (error) => {
      console.error("Error fetching expenses:", error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user]);

  const filteredExpenses = useMemo(() => {
    return expenses.filter((expense) => {
      const expenseDate = expense.date && (expense.date as any).toDate ? (expense.date as any).toDate() : new Date();
      return expenseDate >= dateRange.from && expenseDate <= dateRange.to;
    });
  }, [expenses, dateRange]);

  const totalExpenses = useMemo(() => {
    return filteredExpenses.reduce((sum, exp) => sum + exp.amount, 0);
  }, [filteredExpenses]);

  const handleAddExpense = () => {
    setSelectedExpense(null);
    setExpenseDialogOpen(true);
  };

  const handleEditExpense = (expense: Expense) => {
    setSelectedExpense(expense);
    setExpenseDialogOpen(true);
  };

  const handleDateChange = useCallback((date: DateRange | undefined) => {
    if (date?.from && date?.to) {
        setDateRange({ from: date.from, to: date.to });
    } else {
        setDateRange({ from: startOfMonth(new Date()), to: endOfMonth(new Date()) });
    }
  }, []);

  return (
    <div className="container mx-auto p-4 md:p-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Welcome to your Expense Assistant
          </h1>
          <p className="text-muted-foreground">
            Track and manage your spending with ease.
          </p>
        </div>
        <Button onClick={handleAddExpense}>
          <PlusCircle className="mr-2 h-4 w-4" />
          Add Expense
        </Button>
      </div>

      <div className="grid gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Expenses</CardTitle>
             <DatePickerWithPresets onDateChange={handleDateChange} />
          </CardHeader>
          <CardContent>
            {loading ? <Skeleton className="h-8 w-36" /> : 
                <div className="text-3xl font-bold">
                ₹{totalExpenses.toFixed(2)}
                </div>
            }
            <p className="text-xs text-muted-foreground">
              {format(dateRange.from, 'PPP')} - {format(dateRange.to, 'PPP')}
            </p>
          </CardContent>
        </Card>

        <ExpenseList
          expenses={filteredExpenses}
          loading={loading}
          onEdit={handleEditExpense}
        />
      </div>

      <ExpenseDialog
        open={isExpenseDialogOpen}
        onOpenChange={setExpenseDialogOpen}
        expense={selectedExpense}
      />
    </div>
  );
}
