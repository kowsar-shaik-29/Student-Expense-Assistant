'use client';

import type { Expense } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { EXPENSE_CATEGORIES } from '@/lib/constants';
import { Skeleton } from '../ui/skeleton';
import { format } from 'date-fns';
import type { Timestamp } from 'firebase/firestore';

function toDate(timestamp: any): Date {
  if (timestamp instanceof Date) {
    return timestamp;
  }
  if (timestamp && typeof timestamp.toDate === 'function') {
    return timestamp.toDate();
  }
  return new Date(); // Fallback
}

function ExpenseItem({ expense }: { expense: Expense }) {
    const categoryInfo = EXPENSE_CATEGORIES.find(c => c.value === expense.category);
    const Icon = categoryInfo?.icon;
    const expenseDate = toDate(expense.date);
    
    return (
        <div className="flex items-center gap-4">
            <div className="bg-muted p-2 rounded-lg">
                {Icon ? <Icon className="h-6 w-6 text-muted-foreground" /> : <div className="h-6 w-6" />}
            </div>
            <div className="flex-1">
                <p className="font-medium">{expense.title || categoryInfo?.label || expense.category}</p>
                <p className="text-sm text-muted-foreground">{format(expenseDate, 'PPP')}</p>
            </div>
            <div className="text-right">
                <p className="font-semibold">₹{expense.amount.toFixed(2)}</p>
            </div>
        </div>
    );
}

interface RecentExpensesProps {
    expenses: Expense[];
    loading: boolean;
}

export default function RecentExpenses({ expenses, loading }: RecentExpensesProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent Expenses</CardTitle>
        <CardDescription>Your last 10 transactions.</CardDescription>
      </CardHeader>
      <CardContent>
        {loading ? (
           <div className="space-y-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="flex items-center gap-4">
                <Skeleton className="h-10 w-10 rounded-lg" />
                <div className="flex-1 space-y-1">
                    <Skeleton className="h-4 w-2/3" />
                    <Skeleton className="h-3 w-1/3" />
                </div>
                 <Skeleton className="h-5 w-16" />
              </div>
            ))}
          </div>
        ) : expenses.length === 0 ? (
          <div className="flex flex-col items-center justify-center text-center text-muted-foreground py-8">
            <p className="mb-2">No expenses yet.</p>
            <p className="text-sm">Add one to get started!</p>
          </div>
        ) : (
          <ScrollArea className="h-72">
            <div className="space-y-6 pr-4">
              {expenses.map(expense => <ExpenseItem key={expense.id} expense={expense} />)}
            </div>
          </ScrollArea>
        )}
      </CardContent>
    </Card>
  );
}
