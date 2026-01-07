'use client';

import { useState, useEffect } from 'react';
import { collection, onSnapshot, query, orderBy } from 'firebase/firestore';
import type { Deadline } from '@/lib/types';
import { db } from '@/lib/firebase/client';
import { useAuthContext } from '@/hooks/use-auth-context';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { PlusCircle } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import AddDeadlineDialog from '@/components/deadlines/add-deadline-dialog';
import { format, isWithinInterval, addDays, isPast } from 'date-fns';
import { Timestamp } from 'firebase/firestore';
import { Badge } from '@/components/ui/badge';
import { DeadlineActions } from '@/components/deadlines/deadline-actions';

function toDate(timestamp: any): Date {
  if (timestamp instanceof Date) return timestamp;
  if (timestamp instanceof Timestamp) return timestamp.toDate();
  if (timestamp && typeof timestamp.toDate === 'function') return timestamp.toDate();
  return new Date();
}

function DeadlineItem({ deadline }: { deadline: Deadline }) {
    const dueDate = toDate(deadline.dueDate);
    const now = new Date();
    const isUpcoming = !deadline.isPaid && isWithinInterval(dueDate, { start: now, end: addDays(now, 7) });
    const isOverdue = !deadline.isPaid && isPast(dueDate) && !isToday(dueDate);
    
    function isToday(date: Date) {
        const today = new Date();
        return date.getDate() === today.getDate() &&
               date.getMonth() === today.getMonth() &&
               date.getFullYear() === today.getFullYear();
    }


    return (
        <div className="flex items-start gap-4 group border-b pb-4 last:border-b-0">
            <div className="flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                    <p className="font-medium">{deadline.title}</p>
                    {deadline.isPaid && <Badge className="bg-green-500 hover:bg-green-600">Paid</Badge>}
                    {isUpcoming && <Badge variant="secondary" className="bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200">Upcoming</Badge>}
                    {isOverdue && <Badge variant="destructive">Overdue</Badge>}
                </div>
                <p className="text-sm text-muted-foreground">Due: {format(dueDate, 'PPP')}</p>
                 {deadline.description && <p className="text-xs text-muted-foreground pt-1">{deadline.description}</p>}
            </div>
            <div className="text-right">
                {deadline.amount && <p className="font-semibold">₹{deadline.amount.toFixed(2)}</p>}
            </div>
            {!deadline.isPaid && <DeadlineActions deadline={deadline} />}
        </div>
    );
}

export default function DeadlinesPage() {
    const { user } = useAuthContext();
    const [isDialogOpen, setDialogOpen] = useState(false);
    const [deadlines, setDeadlines] = useState<Deadline[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!user) return;

        const deadlinesQuery = query(
            collection(db, 'users', user.uid, 'deadlines'),
            orderBy('dueDate', 'asc')
        );

        const unsubscribe = onSnapshot(deadlinesQuery, snapshot => {
            const fetchedDeadlines = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Deadline));
            setDeadlines(fetchedDeadlines);
            setLoading(false);
        }, error => {
            console.error("Error fetching deadlines:", error);
            setLoading(false);
        });

        return () => unsubscribe();
    }, [user]);

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight">Payment Deadlines</h1>
                    <p className="text-muted-foreground">Stay on top of your upcoming payments.</p>
                </div>
                <Button onClick={() => setDialogOpen(true)}>
                    <PlusCircle className="mr-2 h-4 w-4" />
                    Add Deadline
                </Button>
            </div>
            <Card>
                <CardHeader>
                    <CardTitle>All Deadlines</CardTitle>
                    <CardDescription>A list of all your upcoming and paid deadlines, sorted by due date.</CardDescription>
                </CardHeader>
                <CardContent>
                    {loading ? (
                        <div className="space-y-4">
                            {[...Array(5)].map((_, i) => <Skeleton key={i} className="h-16 w-full" />)}
                        </div>
                    ) : deadlines.length === 0 ? (
                        <p className="text-center text-muted-foreground py-8">No deadlines added yet.</p>
                    ) : (
                        <ScrollArea className="h-[60vh]">
                            <div className="space-y-6 pr-4">
                                {deadlines.map(d => <DeadlineItem key={d.id} deadline={d} />)}
                            </div>
                        </ScrollArea>
                    )}
                </CardContent>
            </Card>
            <AddDeadlineDialog open={isDialogOpen} onOpenChange={setDialogOpen} />
        </div>
    );
}
