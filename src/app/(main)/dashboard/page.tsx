'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { PlusCircle } from 'lucide-react';
import StatsCards from '@/components/dashboard/stats-cards';
import RecentExpenses from '@/components/dashboard/recent-expenses';
import UpcomingDeadlines from '@/components/dashboard/upcoming-deadlines';
import AddExpenseDialog from '@/components/expenses/add-expense-dialog';
import AddDeadlineDialog from '@/components/deadlines/add-deadline-dialog';

export default function DashboardPage() {
  const [isExpenseDialogOpen, setExpenseDialogOpen] = useState(false);
  const [isDeadlineDialogOpen, setDeadlineDialogOpen] = useState(false);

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

      <StatsCards />

      <div className="grid gap-6 lg:grid-cols-2">
        <RecentExpenses />
        <UpcomingDeadlines />
      </div>

      <AddExpenseDialog open={isExpenseDialogOpen} onOpenChange={setExpenseDialogOpen} />
      <AddDeadlineDialog open={isDeadlineDialogOpen} onOpenChange={setDeadlineDialogOpen} />
    </div>
  );
}
