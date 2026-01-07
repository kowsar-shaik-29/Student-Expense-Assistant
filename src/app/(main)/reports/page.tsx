'use client';

import { useState, useEffect, useMemo } from 'react';
import { collection, onSnapshot, query, orderBy } from 'firebase/firestore';
import { startOfMonth, endOfMonth, eachDayOfInterval, format, subMonths } from 'date-fns';
import type { Expense } from '@/lib/types';
import { db } from '@/lib/firebase/client';
import { useAuthContext } from '@/hooks/use-auth-context';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Bar, BarChart, CartesianGrid, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import { Skeleton } from '@/components/ui/skeleton';

const chartConfig = {
  expenses: {
    label: 'Expenses',
    color: 'hsl(var(--primary))',
  },
} satisfies ChartConfig;

export default function ReportsPage() {
    const { user } = useAuthContext();
    const [expenses, setExpenses] = useState<Expense[]>([]);
    const [loading, setLoading] = useState(true);

     useEffect(() => {
        if (!user) return;
        const expensesQuery = query(collection(db, 'users', user.uid, 'expenses'), orderBy('date', 'desc'));
        const unsubscribe = onSnapshot(expensesQuery, (snapshot) => {
            setExpenses(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Expense)));
            setLoading(false);
        }, () => setLoading(false));
        return () => unsubscribe();
    }, [user]);

    const monthlySpendingData = useMemo(() => {
        const data: { [key: string]: number } = {};
        expenses.forEach(expense => {
            const expenseDate = expense.date && typeof (expense.date as any).toDate === 'function' 
                ? (expense.date as any).toDate() 
                : new Date();
            const month = format(expenseDate, 'MMM yyyy');
            if (!data[month]) data[month] = 0;
            data[month] += expense.amount;
        });
        
        const sortedMonths = Object.keys(data).sort((a, b) => new Date(a).getTime() - new Date(b).getTime());
        
        return sortedMonths.map(month => ({ month, total: data[month] }));
    }, [expenses]);
    
     const categorySpendingData = useMemo(() => {
        const data: { [key: string]: number } = {};
        const currentMonthExpenses = expenses.filter(e => {
             const expenseDate = e.date && typeof (e.date as any).toDate === 'function' ? (e.date as any).toDate() : new Date();
             return expenseDate >= startOfMonth(new Date());
        });

        currentMonthExpenses.forEach(expense => {
            if (!data[expense.category]) data[expense.category] = 0;
            data[expense.category] += expense.amount;
        });
        
        return Object.keys(data).map(category => ({ name: category, value: data[category] }));
    }, [expenses]);

    if (loading) {
        return <div className="grid gap-6 md:grid-cols-2">
            <Card><CardHeader><Skeleton className="h-6 w-1/2"/></CardHeader><CardContent><Skeleton className="h-64 w-full" /></CardContent></Card>
            <Card><CardHeader><Skeleton className="h-6 w-1/2"/></CardHeader><CardContent><Skeleton className="h-64 w-full" /></CardContent></Card>
        </div>
    }

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold tracking-tight">Reports & Insights</h1>
                <p className="text-muted-foreground">Visualize your spending habits.</p>
            </div>
            <div className="grid gap-6 md:grid-cols-1 lg:grid-cols-2">
                <Card>
                    <CardHeader>
                        <CardTitle>Monthly Spending Summary</CardTitle>
                        <CardDescription>Total expenses over the past few months.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <ChartContainer config={chartConfig} className="min-h-[200px] w-full">
                            <BarChart data={monthlySpendingData} margin={{ top: 20, right: 20, left: -10, bottom: 0 }}>
                                <CartesianGrid vertical={false} />
                                <XAxis dataKey="month" tickLine={false} tickMargin={10} axisLine={false} />
                                <YAxis tickFormatter={(value) => `₹${value / 1000}k`} />
                                <ChartTooltip content={<ChartTooltipContent />} />
                                <Bar dataKey="total" fill="var(--color-expenses)" radius={4} />
                            </BarChart>
                        </ChartContainer>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader>
                        <CardTitle>Category-wise Expenses</CardTitle>
                        <CardDescription>Spending breakdown for the current month.</CardDescription>
                    </CardHeader>
                    <CardContent>
                         <ChartContainer config={chartConfig} className="min-h-[200px] w-full">
                            <BarChart data={categorySpendingData} layout="vertical" margin={{ top: 0, right: 30, left: 0, bottom: 0 }}>
                                <CartesianGrid horizontal={false} />
                                <YAxis dataKey="name" type="category" tickLine={false} axisLine={false} tickMargin={10} width={80} />
                                <XAxis dataKey="value" type="number" hide />
                                <ChartTooltip cursor={false} content={<ChartTooltipContent indicator="line" />} />
                                <Bar dataKey="value" fill="var(--color-expenses)" radius={4} />
                            </BarChart>
                        </ChartContainer>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
