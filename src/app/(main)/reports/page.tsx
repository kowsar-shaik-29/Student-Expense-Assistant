'use client';

import { useState, useEffect, useMemo } from 'react';
import { collection, onSnapshot, query, orderBy, where, doc } from 'firebase/firestore';
import { startOfMonth, endOfMonth, format, subMonths } from 'date-fns';
import type { Expense, RewardState } from '@/lib/types';
import { useAuthContext } from '@/hooks/use-auth-context';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Bar, BarChart, CartesianGrid, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { TrendingDown, TrendingUp, Wallet, Star, Award, Info } from 'lucide-react';


const chartConfig = {
  expenses: {
    label: 'Expenses',
    color: 'hsl(var(--primary))',
  },
} satisfies ChartConfig;

function InsightCard({ title, value, icon: Icon, change, changeType, description }: { title: string, value: string, icon: React.ElementType, change?: string, changeType?: 'increase' | 'decrease', description?: string }) {
    return (
        <Card>
            <CardHeader className="pb-2">
                <CardDescription className="flex items-center gap-2 text-sm">
                    <Icon className="h-4 w-4" /> {title}
                </CardDescription>
                <CardTitle className="text-2xl">{value}</CardTitle>
            </CardHeader>
            <CardContent>
                {change && (
                    <div className="text-xs text-muted-foreground flex items-center">
                        {changeType === 'increase' ? 
                            <TrendingUp className="h-4 w-4 mr-1 text-destructive" /> : 
                            <TrendingDown className="h-4 w-4 mr-1 text-green-500" />
                        }
                        <span className={changeType === 'increase' ? 'text-destructive' : 'text-green-500'}>
                            {change}
                        </span>
                        {description}
                    </div>
                )}
                {!change && description && <p className="text-xs text-muted-foreground">{description}</p>}
            </CardContent>
        </Card>
    );
}

export default function ReportsPage() {
    const { user, db } = useAuthContext();
    const [expenses, setExpenses] = useState<Expense[]>([]);
    const [rewards, setRewards] = useState<RewardState | null>(null);
    const [loading, setLoading] = useState(true);

     useEffect(() => {
        if (!user || !db) {
            setLoading(false);
            return;
        };

        const expensesQuery = query(collection(db, 'users', user.uid, 'expenses'), orderBy('date', 'desc'));
        const rewardsRef = doc(db, 'users', user.uid, 'rewards', 'userPoints');

        const unsubExpenses = onSnapshot(expensesQuery, (snapshot) => {
            setExpenses(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Expense)));
            setLoading(false);
        }, () => setLoading(false));

        const unsubRewards = onSnapshot(rewardsRef, (doc) => {
            if (doc.exists()) {
                setRewards({ id: 'userPoints', ...doc.data() } as RewardState);
            }
        });
        
        return () => {
            unsubExpenses();
            unsubRewards();
        };
    }, [user, db]);

    const { 
        monthlySpendingData, 
        categorySpendingData,
        highestSpendingCategory,
        monthlyComparison
    } = useMemo(() => {
        const toDate = (timestamp: any): Date => timestamp?.toDate ? timestamp.toDate() : new Date();

        // Monthly spending
        const monthlyData: { [key: string]: number } = {};
        expenses.forEach(expense => {
            const month = format(toDate(expense.date), 'MMM yyyy');
            if (!monthlyData[month]) monthlyData[month] = 0;
            monthlyData[month] += expense.amount;
        });
        const sortedMonths = Object.keys(monthlyData).sort((a, b) => new Date(a).getTime() - new Date(b).getTime());
        const finalMonthlyData = sortedMonths.map(month => ({ month, total: monthlyData[month] }));

        // Category spending (current month)
        const now = new Date();
        const currentMonthStart = startOfMonth(now);
        const categoryData: { [key: string]: number } = {};
        let highestCategory = { name: 'N/A', value: 0 };

        expenses.filter(e => toDate(e.date) >= currentMonthStart).forEach(expense => {
            if (!categoryData[expense.category]) categoryData[expense.category] = 0;
            categoryData[expense.category] += expense.amount;
            if (categoryData[expense.category] > highestCategory.value) {
                highestCategory = { name: expense.category, value: categoryData[expense.category] };
            }
        });
        const finalCategoryData = Object.keys(categoryData).map(category => ({ name: category, value: categoryData[category] }));

        // Last month comparison
        const lastMonthStart = startOfMonth(subMonths(now, 1));
        const lastMonthEnd = endOfMonth(subMonths(now, 1));
        const currentMonthTotal = Object.values(categoryData).reduce((sum, val) => sum + val, 0);
        const lastMonthTotal = expenses
            .filter(e => { const d = toDate(e.date); return d >= lastMonthStart && d <= lastMonthEnd; })
            .reduce((sum, e) => sum + e.amount, 0);
            
        let comparison = { percentage: 0, type: 'decrease' as 'increase' | 'decrease' };
        if (lastMonthTotal > 0) {
            const diff = currentMonthTotal - lastMonthTotal;
            comparison.percentage = Math.abs((diff / lastMonthTotal) * 100);
            comparison.type = diff > 0 ? 'increase' : 'decrease';
        }

        return {
            monthlySpendingData: finalMonthlyData,
            categorySpendingData: finalCategoryData,
            highestSpendingCategory: highestCategory.name,
            monthlyComparison: comparison
        };
    }, [expenses]);


    if (loading) {
        return (
             <div className="space-y-6">
                 <div>
                    <h1 className="text-2xl font-bold tracking-tight">Reports & Insights</h1>
                    <p className="text-muted-foreground">Visualize your spending habits.</p>
                </div>
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
                     <Skeleton className="h-32 w-full" />
                     <Skeleton className="h-32 w-full" />
                     <Skeleton className="h-32 w-full" />
                     <Skeleton className="h-32 w-full" />
                </div>
                <div className="grid gap-6 md:grid-cols-1 lg:grid-cols-2">
                    <Card><CardHeader><Skeleton className="h-6 w-1/2"/></CardHeader><CardContent><Skeleton className="h-64 w-full" /></CardContent></Card>
                    <Card><CardHeader><Skeleton className="h-6 w-1/2"/></CardHeader><CardContent><Skeleton className="h-64 w-full" /></CardContent></Card>
                </div>
            </div>
        );
    }

    const noData = expenses.length === 0;

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold tracking-tight">Reports & Insights</h1>
                <p className="text-muted-foreground">Visualize your spending habits.</p>
            </div>
            
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2"><Info className="h-5 w-5"/> Key Insights</CardTitle>
                    <CardDescription>A quick look at your financial health this month.</CardDescription>
                </CardHeader>
                 <CardContent className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                    <InsightCard 
                        title="Highest Spending Category"
                        value={highestSpendingCategory}
                        icon={Wallet}
                    />
                    <InsightCard 
                        title="Monthly Spending vs Last Month"
                        value={`${monthlyComparison.percentage.toFixed(0)}% ${monthlyComparison.type}`}
                        icon={monthlyComparison.type === 'increase' ? TrendingUp : TrendingDown}
                        change={`${monthlyComparison.percentage.toFixed(0)}%`}
                        changeType={monthlyComparison.type}
                        description=" compared to last month"
                    />
                     <InsightCard 
                        title="Reward Points"
                        value={rewards?.points?.toString() || '0'}
                        icon={Star}
                        description="Keep up the good work!"
                    />
                     <InsightCard 
                        title="Current Badge"
                        value={rewards?.badge || 'Bronze'}
                        icon={Award}
                        description="Your financial discipline tier."
                    />
                </CardContent>
            </Card>

            <div className="grid gap-6 md:grid-cols-1 lg:grid-cols-2">
                <Card>
                    <CardHeader>
                        <CardTitle>Monthly Spending Summary</CardTitle>
                        <CardDescription>Total expenses over the past few months.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        {noData ? (
                            <p className="text-center text-muted-foreground py-16">No expense data available yet.</p>
                        ) : (
                            <ChartContainer config={chartConfig} className="min-h-[200px] w-full">
                                <BarChart data={monthlySpendingData} margin={{ top: 20, right: 20, left: -10, bottom: 0 }}>
                                    <CartesianGrid vertical={false} />
                                    <XAxis dataKey="month" tickLine={false} tickMargin={10} axisLine={false} />
                                    <YAxis tickFormatter={(value) => `₹${value / 1000}k`} />
                                    <ChartTooltip content={<ChartTooltipContent />} />
                                    <Bar dataKey="total" fill="var(--color-expenses)" radius={4} />
                                </BarChart>
                            </ChartContainer>
                        )}
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader>
                        <CardTitle>Category-wise Expenses</CardTitle>
                        <CardDescription>Spending breakdown for the current month.</CardDescription>
                    </CardHeader>
                    <CardContent>
                         {noData ? (
                            <p className="text-center text-muted-foreground py-16">No expense data for this month.</p>
                        ) : (
                            <ChartContainer config={chartConfig} className="min-h-[200px] w-full">
                                <BarChart data={categorySpendingData} layout="vertical" margin={{ top: 0, right: 30, left: 0, bottom: 0 }}>
                                    <CartesianGrid horizontal={false} />
                                    <YAxis dataKey="name" type="category" tickLine={false} axisLine={false} tickMargin={10} width={80} />
                                    <XAxis dataKey="value" type="number" hide />
                                    <ChartTooltip cursor={false} content={<ChartTooltipContent indicator="line" />} />
                                    <Bar dataKey="value" fill="var(--color-expenses)" radius={4} />
                                </BarChart>
                            </ChartContainer>
                        )}
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
