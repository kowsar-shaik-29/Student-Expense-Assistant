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


export default function DashboardPage() {
  const [isExpenseDialogOpen, setExpenseDialogOpen] = useState(false);
  const [isDeadlineDialogOpen, setDeadlineDialogOpen] = useState(false);
  
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [deadlines, setDeadlines] = useState<Deadline[]>([]);
  const [totalExpenses, setTotalExpenses] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Mock data fetching since auth is removed
    setLoading(true);
    const mockExpenses: Expense[] = [
      { id: '1', amount: 50, category: 'Food', paymentMethod: 'Card', note: 'Lunch', createdAt: new Date() },
      { id: '2', amount: 250, category: 'Fees', paymentMethod: 'Bank Transfer', note: 'Exam Fee', createdAt: new Date() },
      { id: '3', amount: 120, category: 'Shopping', paymentMethod: 'UPI', note: 'New book', createdAt: new Date() },
    ];
    const mockDeadlines: Deadline[] = [
      { id: '1', title: 'Tuition Fee', amount: 1500, dueDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000), isPaid: false, createdAt: new Date() },
      { id: '2', title: 'Hostel Fee', amount: 300, dueDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000), isPaid: false, createdAt: new Date() },
    ];
    
    setExpenses(mockExpenses);
    setDeadlines(mockDeadlines);
    setTotalExpenses(mockExpenses.reduce((sum, exp) => sum + exp.amount, 0));
    setLoading(false);
  }, []);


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
