'use client';

import type { Expense } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Skeleton } from '../ui/skeleton';
import { format } from 'date-fns';
import { ExpenseActions } from './expense-actions';

function toDate(timestamp: any): Date {
  if (timestamp instanceof Date) {
    return timestamp;
  }
  if (timestamp && typeof timestamp.toDate === 'function') {
    return timestamp.toDate();
  }
  return new Date(); // Fallback
}

function ExpenseItem({ expense, onEdit }: { expense: Expense; onEdit: (expense: Expense) => void }) {
    const expenseDate = toDate(expense.date);
    
    return (
        <div className="flex items-center gap-4 group">
            <div className="flex-1">
                <p className="font-medium">{expense.category}</p>
                <p className="text-sm text-muted-foreground">{format(expenseDate, 'PPP')}</p>
                 {expense.note && <p className="text-xs text-muted-foreground pt-1">{expense.note}</p>}
            </div>
            <div className="text-right">
                <p className="font-semibold">₹{expense.amount.toFixed(2)}</p>
            </div>
            <ExpenseActions expense={expense} onEdit={onEdit} />
        </div>
    );
}

interface ExpenseListProps {
    expenses: Expense[];
    loading: boolean;
    onEdit: (expense: Expense) => void;
}

export default function ExpenseList({ expenses, loading, onEdit }: ExpenseListProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>All Expenses</CardTitle>
        <CardDescription>A list of all your transactions for the selected period.</CardDescription>
      </CardHeader>
      <CardContent>
        {loading ? (
           <div className="space-y-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="flex items-center gap-4">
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
          <ScrollArea className="h-96">
            <div className="space-y-6 pr-4">
              {expenses.map(expense => <ExpenseItem key={expense.id} expense={expense} onEdit={onEdit} />)}
            </div>
          </ScrollArea>
        )}
      </CardContent>
    </Card>
  );
}
