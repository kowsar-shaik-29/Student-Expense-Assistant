'use client';

import { useState, useEffect } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { db } from '@/lib/firebase/client';
import { useAuthContext } from '@/hooks/use-auth-context';
import { useToast } from '@/hooks/use-toast';
import { collection, query, where, Timestamp, onSnapshot, setDoc, doc } from 'firebase/firestore';
import { startOfMonth } from 'date-fns';
import { EXPENSE_CATEGORIES } from '@/lib/constants';
import type { Budget } from '@/lib/types';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Loader2, Trash2 } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';


const budgetFormSchema = z.object({
  monthlyLimit: z.coerce.number().positive('Monthly limit must be positive.'),
  weeklyLimit: z.coerce.number().positive('Weekly limit must be positive.'),
  dailyLimit: z.coerce.number().positive('Daily limit must be positive.'),
  categoryBudgets: z.array(z.object({
    category: z.string(),
    limit: z.coerce.number().min(0, 'Limit cannot be negative.'),
  })),
});

type BudgetFormValues = z.infer<typeof budgetFormSchema>;

export default function BudgetsPage() {
    const { user } = useAuthContext();
    const { toast } = useToast();
    const [budget, setBudget] = useState<Budget | null>(null);
    const [loading, setLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const monthStart = startOfMonth(new Date());

    const form = useForm<BudgetFormValues>({
        resolver: zodResolver(budgetFormSchema),
    });

    const { fields, append, remove } = useFieldArray({
        control: form.control,
        name: 'categoryBudgets'
    });

    useEffect(() => {
        if (!user) return;
        setLoading(true);
        const budgetQuery = query(
            collection(db, 'users', user.uid, 'budgets'),
            where('month', '==', Timestamp.fromDate(monthStart))
        );

        const unsubscribe = onSnapshot(budgetQuery, (snapshot) => {
            if (!snapshot.empty) {
                const budgetDoc = snapshot.docs[0];
                const budgetData = { id: budgetDoc.id, ...budgetDoc.data() } as Budget;
                setBudget(budgetData);
                form.reset({
                    monthlyLimit: budgetData.monthlyLimit,
                    weeklyLimit: budgetData.weeklyLimit,
                    dailyLimit: budgetData.dailyLimit,
                    categoryBudgets: EXPENSE_CATEGORIES.map(cat => ({
                        category: cat.value,
                        limit: budgetData.categoryBudgets?.[cat.value] || 0
                    }))
                });
            } else {
                 form.reset({
                    monthlyLimit: 5000,
                    weeklyLimit: 1250,
                    dailyLimit: 180,
                    categoryBudgets: EXPENSE_CATEGORIES.map(cat => ({
                        category: cat.value,
                        limit: 0
                    }))
                });
            }
            setLoading(false);
        });

        return () => unsubscribe();
    }, [user, form, monthStart]);

    async function onSubmit(data: BudgetFormValues) {
        if (!user) return;
        setIsSaving(true);
        
        const categoryBudgetsMap = data.categoryBudgets.reduce((acc, item) => {
            acc[item.category] = item.limit;
            return acc;
        }, {} as { [key: string]: number });
        
        const budgetDataToSave = {
            ...data,
            categoryBudgets: categoryBudgetsMap,
            month: Timestamp.fromDate(monthStart),
        };
        
        const docId = budget?.id || doc(collection(db, 'users', user.uid, 'budgets')).id;
        const budgetRef = doc(db, 'users', user.uid, 'budgets', docId);

        try {
            await setDoc(budgetRef, budgetDataToSave, { merge: true });
            toast({ title: 'Success!', description: 'Your budget has been saved.' });
        } catch (error) {
            console.error(error);
            toast({ variant: 'destructive', title: 'Error', description: 'Could not save budget.' });
        } finally {
            setIsSaving(false);
        }
    }

    if (loading) {
        return (
            <div className="space-y-6">
                <Skeleton className="h-10 w-1/3" />
                <Skeleton className="h-8 w-2/3" />
                <Card>
                    <CardHeader>
                        <Skeleton className="h-6 w-1/4" />
                        <Skeleton className="h-4 w-1/2" />
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <Skeleton className="h-10 w-full" />
                        <Skeleton className="h-10 w-full" />
                        <Skeleton className="h-10 w-full" />
                    </CardContent>
                </Card>
            </div>
        );
    }
    
    return (
        <div className="space-y-6">
             <div>
                <h1 className="text-2xl font-bold tracking-tight">Set Your Budget</h1>
                <p className="text-muted-foreground">
                    Manage your spending limits for the current month.
                </p>
            </div>
            <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)}>
                    <Card>
                        <CardHeader>
                            <CardTitle>Overall Limits</CardTitle>
                            <CardDescription>Set your main spending limits.</CardDescription>
                        </CardHeader>
                        <CardContent className="grid md:grid-cols-3 gap-6">
                             <FormField
                                control={form.control}
                                name="monthlyLimit"
                                render={({ field }) => (
                                    <FormItem>
                                    <FormLabel>Monthly Budget</FormLabel>
                                    <FormControl>
                                        <Input type="number" placeholder="e.g., 5000" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <FormField
                                control={form.control}
                                name="weeklyLimit"
                                render={({ field }) => (
                                    <FormItem>
                                    <FormLabel>Weekly Budget</FormLabel>
                                    <FormControl>
                                        <Input type="number" placeholder="e.g., 1250" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                    </FormItem>
                                )}
                            />
                             <FormField
                                control={form.control}
                                name="dailyLimit"
                                render={({ field }) => (
                                    <FormItem>
                                    <FormLabel>Daily Budget</FormLabel>
                                    <FormControl>
                                        <Input type="number" placeholder="e.g., 180" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </CardContent>
                    </Card>

                    <Card className="mt-6">
                        <CardHeader>
                            <CardTitle>Category-wise Budgets</CardTitle>
                            <CardDescription>Set spending limits for each category.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {fields.map((field, index) => {
                                const categoryInfo = EXPENSE_CATEGORIES.find(c => c.value === field.category);
                                return (
                                    <FormField
                                        key={field.id}
                                        control={form.control}
                                        name={`categoryBudgets.${index}.limit`}
                                        render={({ field }) => (
                                            <FormItem className="flex items-center justify-between rounded-lg border p-4">
                                                <div className="space-y-0.5">
                                                    <FormLabel className="text-base">{categoryInfo?.label || field.category}</FormLabel>
                                                    <FormDescription>Limit for {categoryInfo?.label || field.category}</FormDescription>
                                                </div>
                                                <FormControl>
                                                    <Input type="number" className="w-32" placeholder="₹0" {...field} />
                                                </FormControl>
                                            </FormItem>
                                        )}
                                    />
                                );
                            })}
                        </CardContent>
                         <CardFooter>
                            <Button type="submit" disabled={isSaving}>
                                {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                Save Budget
                            </Button>
                        </CardFooter>
                    </Card>
                </form>
            </Form>
        </div>
    );
}
