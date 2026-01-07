'use client';

import { useState, useEffect, useMemo } from 'react';
import { collection, onSnapshot, query, orderBy, deleteDoc, doc } from 'firebase/firestore';
import type { Expense } from '@/lib/types';
import { db } from '@/lib/firebase/client';
import { useAuthContext } from '@/hooks/use-auth-context';
import { useToast } from '@/hooks/use-toast';
import { format } from 'date-fns';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { MoreHorizontal, Pencil, Trash2 } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { DatePickerWithRange } from '@/components/ui/date-picker-with-range';
import type { DateRange } from 'react-day-picker';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import ExpenseDialog from '@/components/expenses/expense-dialog';


function toDate(timestamp: any): Date {
  if (timestamp instanceof Date) return timestamp;
  if (timestamp && typeof timestamp.toDate === 'function') return timestamp.toDate();
  return new Date();
}

export default function HistoryPage() {
    const { user } = useAuthContext();
    const { toast } = useToast();
    const [expenses, setExpenses] = useState<Expense[]>([]);
    const [loading, setLoading] = useState(true);
    const [dateRange, setDateRange] = useState<DateRange | undefined>();
    
    const [isExpenseDialogOpen, setExpenseDialogOpen] = useState(false);
    const [selectedExpense, setSelectedExpense] = useState<Expense | null>(null);
    const [isDeleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [expenseToDelete, setExpenseToDelete] = useState<Expense | null>(null);


    useEffect(() => {
        if (!user) return;

        const expensesQuery = query(collection(db, 'users', user.uid, 'expenses'), orderBy('date', 'desc'));
        const unsubscribe = onSnapshot(expensesQuery, (snapshot) => {
            setExpenses(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Expense)));
            setLoading(false);
        }, (error) => {
            console.error("Error fetching expenses:", error);
            setLoading(false);
        });

        return () => unsubscribe();
    }, [user]);
    
    const filteredExpenses = useMemo(() => {
        if (!dateRange || !dateRange.from) return expenses;
        const to = dateRange.to || dateRange.from;
        return expenses.filter(expense => {
            const expenseDate = toDate(expense.date);
            return expenseDate >= dateRange.from! && expenseDate <= to;
        });
    }, [expenses, dateRange]);

    const handleEdit = (expense: Expense) => {
        setSelectedExpense(expense);
        setExpenseDialogOpen(true);
    };

    const confirmDelete = (expense: Expense) => {
        setExpenseToDelete(expense);
        setDeleteDialogOpen(true);
    };

    const handleDelete = async () => {
        if (!user || !expenseToDelete) return;
        try {
            await deleteDoc(doc(db, 'users', user.uid, 'expenses', expenseToDelete.id));
            toast({ title: 'Success', description: 'Expense deleted.' });
        } catch (error) {
            toast({ variant: 'destructive', title: 'Error', description: 'Failed to delete expense.' });
        }
        setDeleteDialogOpen(false);
        setExpenseToDelete(null);
    };

    return (
        <>
            <div className="space-y-6">
                 <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight">Expense History</h1>
                        <p className="text-muted-foreground">View, filter, and manage all your past expenses.</p>
                    </div>
                    <DatePickerWithRange onDateChange={setDateRange} />
                </div>
                <Card>
                    <CardContent className="pt-6">
                        {loading ? (
                            <div className="space-y-2">
                                {[...Array(10)].map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}
                            </div>
                        ) : filteredExpenses.length === 0 ? (
                            <p className="text-center text-muted-foreground py-16">No expenses found for the selected period.</p>
                        ) : (
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Title</TableHead>
                                        <TableHead>Category</TableHead>
                                        <TableHead>Date</TableHead>
                                        <TableHead className="text-right">Amount</TableHead>
                                        <TableHead className="w-[50px]"></TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {filteredExpenses.map(expense => (
                                        <TableRow key={expense.id}>
                                            <TableCell className="font-medium">{expense.title}</TableCell>
                                            <TableCell>{expense.category}</TableCell>
                                            <TableCell>{format(toDate(expense.date), 'dd MMM, yyyy')}</TableCell>
                                            <TableCell className="text-right font-mono">₹{expense.amount.toFixed(2)}</TableCell>
                                            <TableCell>
                                                <DropdownMenu>
                                                    <DropdownMenuTrigger asChild>
                                                        <Button variant="ghost" className="h-8 w-8 p-0">
                                                            <span className="sr-only">Open menu</span>
                                                            <MoreHorizontal className="h-4 w-4" />
                                                        </Button>
                                                    </DropdownMenuTrigger>
                                                    <DropdownMenuContent align="end">
                                                        <DropdownMenuItem onClick={() => handleEdit(expense)}>
                                                            <Pencil className="mr-2 h-4 w-4" /> Edit
                                                        </DropdownMenuItem>
                                                        <DropdownMenuItem onClick={() => confirmDelete(expense)} className="text-destructive">
                                                            <Trash2 className="mr-2 h-4 w-4" /> Delete
                                                        </DropdownMenuItem>
                                                    </DropdownMenuContent>
                                                </DropdownMenu>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        )}
                    </CardContent>
                </Card>
            </div>
            
            <ExpenseDialog
                open={isExpenseDialogOpen}
                onOpenChange={setExpenseDialogOpen}
                expense={selectedExpense}
            />

            <AlertDialog open={isDeleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                        <AlertDialogDescription>
                            This action cannot be undone. This will permanently delete this expense record.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={handleDelete} className="bg-destructive hover:bg-destructive/90">
                            Delete
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </>
    );
}
