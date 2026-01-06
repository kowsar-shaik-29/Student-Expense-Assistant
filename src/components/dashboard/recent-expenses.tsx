'use client';

import type { Expense } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { EXPENSE_CATEGORIES } from '@/lib/constants';
import { Skeleton } from '../ui/skeleton';
import { format } from 'date-fns';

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
                <p className="font-medium">{categoryInfo?.label || expense.category}</p>
                <p className="text-sm text-muted-foreground">{expense.note || format(expenseDate, 'PPP')}</p>
            </div>
            <div className="text-right">
                <p className="font-semibold">₹{expense.amount.toFixed(2)}</p>
                 <p className="text-sm text-muted-foreground">{expense.paymentMethod}</p>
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
            {[...Array(3)].map((_, i) => (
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
          <p className="text-center text-muted-foreground py-8">No expenses yet. Add one to get started!</p>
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
