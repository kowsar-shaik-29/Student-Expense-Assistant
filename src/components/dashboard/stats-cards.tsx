'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Wallet, PiggyBank, Star, BadgeCent } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

interface StatsCardsProps {
  totalExpenses: number;
  remainingBudget: number;
  rewardPoints: number;
  badge: string;
  loading: boolean;
}

const StatCard = ({ title, value, icon: Icon, loading, footer }: { title: string, value: string | number, icon: React.ElementType, loading: boolean, footer?: string }) => (
    <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{title}</CardTitle>
            <Icon className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
            {loading ? <Skeleton className="h-8 w-32" /> : <div className="text-2xl font-bold">{value}</div>}
            {footer && <p className="text-xs text-muted-foreground">{footer}</p>}
        </CardContent>
    </Card>
);

export default function StatsCards({ totalExpenses, remainingBudget, rewardPoints, badge, loading }: StatsCardsProps) {
  const formatCurrency = (amount: number) => `₹${amount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      <StatCard 
        title="Total Expenses Spent"
        value={formatCurrency(totalExpenses)}
        icon={Wallet}
        loading={loading}
        footer="This month"
      />
       <StatCard 
        title="Remaining Budget"
        value={formatCurrency(remainingBudget)}
        icon={PiggyBank}
        loading={loading}
        footer="This month"
      />
       <StatCard 
        title="Reward Points"
        value={rewardPoints}
        icon={Star}
        loading={loading}
        footer="Keep it up!"
      />
       <StatCard 
        title="Current Badge"
        value={badge}
        icon={BadgeCent}
        loading={loading}
        footer="Your spending tier"
      />
    </div>
  );
}
